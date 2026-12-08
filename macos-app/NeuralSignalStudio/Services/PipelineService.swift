import SwiftUI
import AVFoundation

/// Orchestrates CLI workflows for both Studio Engine (tts_engine.py + mlx-whisper + Remotion) and Legacy Episodes.
@MainActor
final class PipelineService: ObservableObject {
    weak var project: StudioProject?
    private var voicePreviewPlayer: AVAudioPlayer?

    // MARK: - New Video Builder: Hybrid TTS Engine (Piper + Edge + Persistent Disk Cache)

    private func buildTtsSceneSpecJSON(for project: StudioProject) -> String? {
        let ratePct = Int(project.draft.voiceRatePercent.rounded())
        let tone = project.draft.voiceTone.rawValue
        let scenePayload: [[String: Any]] = project.draft.scenes.enumerated().compactMap { idx, s in
            let text = s.voiceover.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !text.isEmpty else { return nil }
            let resolvedVoice = project.lockVoiceProfile
                ? project.draft.ttsVoice.rawValue
                : (s.voiceOverride ?? project.draft.ttsVoice).rawValue
            return [
                "index": idx,
                "text": text,
                "voice": resolvedVoice,
                "tone": tone,
                "rate_pct": ratePct,
            ]
        }
        guard !scenePayload.isEmpty,
              let jsonData = try? JSONSerialization.data(withJSONObject: scenePayload),
              let jsonString = String(data: jsonData, encoding: .utf8) else {
            return nil
        }
        return jsonString
    }

    func generateVoiceoverFromDraft() async {
        guard let project else { return }

        if project.lockVoiceProfile {
            project.applyStudioPreferencesToDraft(forceVoice: true, forceStyle: false, autoAssignMedia: false)
        }

        guard let jsonString = buildTtsSceneSpecJSON(for: project) else {
            project.addLog("❌ Kịch bản chưa có nội dung voiceover!", isError: true)
            return
        }

        project.isGeneratingAudio = true
        project.renderProgress = 0.08
        project.resetSubtitlesFile()
        project.addLog("🎙️ Đang tổng hợp voiceover (\(project.draft.ttsVoice.shortName) • \(project.draft.voiceTone.displayName) • \(project.draft.voiceRateString))...")
        defer { project.isGeneratingAudio = false }

        let destURL = project.studioAudioURL
        try? FileManager.default.createDirectory(at: destURL.deletingLastPathComponent(), withIntermediateDirectories: true)

        let tmpDir = FileManager.default.temporaryDirectory.appendingPathComponent("ns_vo_\(UUID().uuidString)")
        try? FileManager.default.createDirectory(at: tmpDir, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: tmpDir) }

        let specURL = tmpDir.appendingPathComponent("scenes.json")
        do {
            try jsonString.write(to: specURL, atomically: true, encoding: .utf8)
        } catch {
            project.addLog("❌ Không tạo được file tạm: \(error.localizedDescription)", isError: true)
            return
        }

        let pyBin = escapedPath(project.ttsPythonPath)
        let scriptEsc = escapedPath(project.ttsEngineScriptURL.path)
        let specEsc = escapedPath(specURL.path)
        let outEsc = escapedPath(destURL.path)
        let cacheEsc = escapedPath(project.ttsCacheDir.path)
        let modelsEsc = escapedPath(project.workspacePath + "/neuralsignal-studio/models/piper")

        let strictFlag = project.lockVoiceProfile ? " --strict-voice" : ""
        let cmd = "\(pyBin) \(scriptEsc) --input \(specEsc) --output \(outEsc) --cache-dir \(cacheEsc) --models-dir \(modelsEsc) --concurrency 1\(strictFlag)"

        final class ParseState: @unchecked Sendable {
            var sceneDurs: [Int: Double] = [:]
            var totalDur: Double?
            var cacheSummary: String?
        }
        let parsed = ParseState()

        do {
            let exitCode = try await ProcessRunner.shell(
                cmd,
                onOutput: { [weak project] line in
                    if line.hasPrefix("SCENE_DUR:") {
                        let parts = line.split(separator: ":")
                        if parts.count == 3, let idx = Int(parts[1]), let sec = Double(parts[2]) {
                            parsed.sceneDurs[idx] = sec
                        }
                    } else if line.hasPrefix("TOTAL_DUR:") {
                        let val = line.replacingOccurrences(of: "TOTAL_DUR:", with: "")
                        parsed.totalDur = Double(val)
                    } else if line.hasPrefix("CACHE_SUMMARY:") {
                        parsed.cacheSummary = line.replacingOccurrences(of: "CACHE_SUMMARY:", with: "")
                    } else if line.hasPrefix("CACHE_STATUS:") {
                        let stat = line.replacingOccurrences(of: "CACHE_STATUS:", with: "")
                        Task { @MainActor in project?.addLog("⚡ Cache status: \(stat) scenes") }
                    } else if !line.hasPrefix("CACHE_HIT:") && !line.hasPrefix("SYNTH_OK:") {
                        Task { @MainActor in project?.addLog(line) }
                    }
                },
                onError: { [weak project] line in
                    Task { @MainActor in project?.addLog("⚠️ \(line)", isError: true) }
                }
            )

            guard exitCode == 0 else {
                project.addLog("❌ Tạo voiceover thất bại (exit \(exitCode))", isError: true)
                return
            }

            for (idx, sec) in parsed.sceneDurs where idx < project.draft.scenes.count {
                project.draft.scenes[idx].customDurationSec = sec
            }

            let finalDur: Double?
            if let t = parsed.totalDur {
                finalDur = t
            } else {
                finalDur = await measureAudioDuration(url: destURL)
            }

            if let dur = finalDur {
                project.stagedAudioDurationSec = dur
                project.draft.totalAudioDurationSec = dur
                let summarySuffix = parsed.cacheSummary.map { parts -> String in
                    let p = parts.split(separator: ":")
                    if p.count == 2 { return " — cache \(p[0]) trong \(p[1])s" }
                    return ""
                } ?? ""
                project.addLog(String(format: "✅ Đã ghép voiceover.mp3 (%.2fs%@)!", dur, summarySuffix))
            } else {
                project.addLog("✅ Đã tạo public/audio/voiceover.mp3")
            }

            project.recordSynthesizedAudioEpisode(project.draft.episodeId)
            project.refreshStudioAssets()
            project.applyDraftToStudio(switchMode: false)
            project.renderProgress = 1.0
        } catch {
            project.addLog("❌ Lỗi tạo voiceover: \(error.localizedDescription)", isError: true)
            return
        }

        // Auto-refresh subtitles immediately when mlx-whisper is available
        if project.draft.subtitlesEnabled || project.subtitlesEnabled {
            project.isGeneratingAudio = false
            await generateSubtitlesWithWhisper()
        }
    }

    /// 1-click workflow from JSON Studio tab: imports/enhances active JSON, synthesizes locked single voice with cumulative frame sync, and renders MP4.
    func generateVoiceAndRenderFromStudioJSON(outputFileName: String) async {
        guard let project else { return }
        project.validateStudioJSON()
        guard project.studioJsonValid else {
            project.addLog("❌ JSON chưa hợp lệ: \(project.studioJsonError)", isError: true)
            return
        }
        guard project.loadStudioJSONIntoBuilder(switchMode: false, applyDefaults: true) else {
            return
        }
        await generateVoiceoverFromDraft()
        guard project.lastAudioEpisodeId == project.draft.episodeId,
              FileManager.default.fileExists(atPath: project.studioAudioURL.path) else {
            project.addLog("❌ Dừng render vì tổng hợp giọng đọc chưa hoàn tất.", isError: true)
            return
        }
        if project.applyDraftToStudio(switchMode: false) {
            await renderStudioVideo(outputFileName: outputFileName)
        }
    }

    func prewarmVoiceCache() async {
        guard let project else { return }
        guard let jsonString = buildTtsSceneSpecJSON(for: project) else {
            project.addLog("❌ Kịch bản chưa có nội dung để pre-warm cache!", isError: true)
            return
        }

        project.isPrewarmingAudio = true
        project.renderProgress = 0.15
        project.addLog("⚡ Đang tải trước (Pre-warm) giọng đọc vào cache cục bộ...")
        defer { project.isPrewarmingAudio = false }

        let tmpDir = FileManager.default.temporaryDirectory.appendingPathComponent("ns_prewarm_\(UUID().uuidString)")
        try? FileManager.default.createDirectory(at: tmpDir, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: tmpDir) }

        let specURL = tmpDir.appendingPathComponent("scenes.json")
        do {
            try jsonString.write(to: specURL, atomically: true, encoding: .utf8)
        } catch {
            project.addLog("❌ Lỗi tạo file tạm: \(error.localizedDescription)", isError: true)
            return
        }

        let pyBin = escapedPath(project.ttsPythonPath)
        let scriptEsc = escapedPath(project.ttsEngineScriptURL.path)
        let specEsc = escapedPath(specURL.path)
        let cacheEsc = escapedPath(project.ttsCacheDir.path)
        let modelsEsc = escapedPath(project.workspacePath + "/neuralsignal-studio/models/piper")

        let cmd = "\(pyBin) \(scriptEsc) --input \(specEsc) --prewarm-only --cache-dir \(cacheEsc) --models-dir \(modelsEsc) --concurrency 1"

        do {
            let exitCode = try await ProcessRunner.shell(
                cmd,
                onOutput: { [weak project] line in
                    if line.hasPrefix("PREWARM_DONE:") {
                        let parts = line.split(separator: ":")
                        if parts.count >= 4 {
                            Task { @MainActor in
                                project?.addLog("⚡ Pre-warm xong: \(parts[1]) đã có sẵn, tải mới \(parts[2]) scenes (\(parts[3])s)")
                            }
                        }
                    } else if !line.hasPrefix("CACHE_HIT:") && !line.hasPrefix("SYNTH_OK:") && !line.hasPrefix("CACHE_STATUS:") {
                        Task { @MainActor in project?.addLog(line) }
                    }
                },
                onError: { [weak project] line in
                    Task { @MainActor in project?.addLog("⚠️ \(line)", isError: true) }
                }
            )
            if exitCode == 0 {
                project.refreshTtsCacheStatus()
                project.renderProgress = 1.0
            } else {
                project.addLog("❌ Pre-warm thất bại (exit \(exitCode))", isError: true)
            }
        } catch {
            project.addLog("❌ Lỗi pre-warm: \(error.localizedDescription)", isError: true)
        }
    }

    func previewVoiceSample(voice: TtsVoice? = nil, text: String? = nil) async {
        guard let project else { return }

        if voicePreviewPlayer?.isPlaying == true {
            voicePreviewPlayer?.stop()
        }

        let targetVoice = voice ?? project.draft.ttsVoice
        let firstSceneText = project.draft.scenes
            .map { $0.voiceover.trimmingCharacters(in: .whitespacesAndNewlines) }
            .first { !$0.isEmpty }
        let sampleText = (text?.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty == false ? text : nil)
            ?? firstSceneText
            ?? "Xin chào! Đây là giọng đọc thử nghiệm từ Neural Signal Studio."

        project.isPreviewingVoice = true
        defer { project.isPreviewingVoice = false }

        let previewOutURL = FileManager.default.temporaryDirectory
            .appendingPathComponent("ns_voice_preview_\(targetVoice.resolvedVoiceId).mp3")

        let pyBin = escapedPath(project.ttsPythonPath)
        let scriptEsc = escapedPath(project.ttsEngineScriptURL.path)
        let voiceEsc = escapedPath(targetVoice.rawValue)
        let toneEsc = escapedPath(project.draft.voiceTone.rawValue)
        let rateEsc = escapedPath(project.draft.voiceRateString)
        let textEsc = escapedPath(sampleText)
        let outEsc = escapedPath(previewOutURL.path)
        let cacheEsc = escapedPath(project.ttsCacheDir.path)
        let modelsEsc = escapedPath(project.workspacePath + "/neuralsignal-studio/models/piper")

        let cmd = "\(pyBin) \(scriptEsc) --preview --voice \(voiceEsc) --tone \(toneEsc) --rate \(rateEsc) --text \(textEsc) --output \(outEsc) --cache-dir \(cacheEsc) --models-dir \(modelsEsc)"

        project.addLog("🔊 Đang phát thử giọng \(targetVoice.shortName) (\(project.draft.voiceTone.displayName))...")
        do {
            let exitCode = try await ProcessRunner.shell(
                cmd,
                onOutput: { _ in },
                onError: { [weak project] line in
                    Task { @MainActor in project?.addLog("⚠️ \(line)", isError: true) }
                }
            )
            guard exitCode == 0, FileManager.default.fileExists(atPath: previewOutURL.path) else {
                project.addLog("❌ Không tạo được mẫu nghe thử (exit \(exitCode))", isError: true)
                return
            }
            let player = try AVAudioPlayer(contentsOf: previewOutURL)
            player.prepareToPlay()
            player.play()
            voicePreviewPlayer = player
            project.refreshTtsCacheStatus()
        } catch {
            project.addLog("❌ Lỗi nghe thử giọng: \(error.localizedDescription)", isError: true)
        }
    }

    /// Updates `edge-tts` over the internet inside `.venv-tts`, verifies live voice synthesis,
    /// and force-refreshes cached scene audio from the internet so the app stays self-sufficient.
    func updateAndSyncVoiceOnline() async {
        guard let project else { return }

        if project.lockVoiceProfile {
            project.applyStudioPreferencesToDraft(forceVoice: true, forceStyle: false, autoAssignMedia: false)
        }

        project.isUpdatingVoiceOnline = true
        project.renderProgress = 0.1
        project.addLog("🌐 Đang kiểm tra mạng & cập nhật edge-tts trong .venv-tts...")
        defer { project.isUpdatingVoiceOnline = false }

        let pyBin = escapedPath(project.ttsPythonPath)
        let venvPip = project.workspacePath + "/neuralsignal-studio/.venv-tts/bin/pip"
        let uvEsc = escapedPath("/opt/homebrew/bin/uv")
        let updateCmd: String
        if FileManager.default.isExecutableFile(atPath: "/opt/homebrew/bin/uv") {
            updateCmd = "\(uvEsc) pip install --python \(pyBin) -U edge-tts"
        } else if FileManager.default.isExecutableFile(atPath: venvPip) {
            updateCmd = "\(escapedPath(venvPip)) install -U edge-tts"
        } else {
            updateCmd = "\(pyBin) -m pip install -U edge-tts"
        }

        do {
            let upCode = try await ProcessRunner.shell(
                updateCmd,
                onOutput: { [weak project] line in
                    let trimmed = line.trimmingCharacters(in: .whitespacesAndNewlines)
                    if !trimmed.isEmpty {
                        Task { @MainActor in project?.addLog("📦 \(trimmed)") }
                    }
                },
                onError: { [weak project] line in
                    let trimmed = line.trimmingCharacters(in: .whitespacesAndNewlines)
                    if !trimmed.isEmpty {
                        Task { @MainActor in project?.addLog("📦 \(trimmed)") }
                    }
                }
            )
            if upCode == 0 {
                project.addLog("✅ Đã cập nhật edge-tts mới nhất từ Internet!")
            } else {
                project.addLog("⚠️ Không cập nhật được gói (exit \(upCode)) — thử tải giọng trực tiếp...", isError: true)
            }
        } catch {
            project.addLog("⚠️ Lỗi cập nhật edge-tts: \(error.localizedDescription)", isError: true)
        }

        project.renderProgress = 0.45

        // Live test + download current script scenes from internet
        if let jsonString = buildTtsSceneSpecJSON(for: project) {
            let tmpDir = FileManager.default.temporaryDirectory.appendingPathComponent("ns_online_\(UUID().uuidString)")
            try? FileManager.default.createDirectory(at: tmpDir, withIntermediateDirectories: true)
            defer { try? FileManager.default.removeItem(at: tmpDir) }

            let specURL = tmpDir.appendingPathComponent("scenes.json")
            if (try? jsonString.write(to: specURL, atomically: true, encoding: .utf8)) != nil {
                let scriptEsc = escapedPath(project.ttsEngineScriptURL.path)
                let specEsc = escapedPath(specURL.path)
                let cacheEsc = escapedPath(project.ttsCacheDir.path)
                let modelsEsc = escapedPath(project.workspacePath + "/neuralsignal-studio/models/piper")
                let cmd = "\(pyBin) \(scriptEsc) --input \(specEsc) --prewarm-only --force-refresh --cache-dir \(cacheEsc) --models-dir \(modelsEsc) --concurrency 1"

                project.addLog("☁️ Đang tải mới giọng \(project.draft.ttsVoice.shortName) từ Internet cho \(project.draft.scenes.count) scenes...")
                do {
                    let dlCode = try await ProcessRunner.shell(
                        cmd,
                        onOutput: { [weak project] line in
                            if line.hasPrefix("PREWARM_DONE:") || line.hasPrefix("SYNTH_OK:") {
                                Task { @MainActor in project?.addLog("☁️ \(line)") }
                            }
                        },
                        onError: { [weak project] line in
                            Task { @MainActor in project?.addLog("⚠️ \(line)", isError: true) }
                        }
                    )
                    if dlCode == 0 {
                        project.refreshTtsCacheStatus()
                        project.renderProgress = 1.0
                        project.addLog("✅ Đã tải & lưu cache giọng từ Internet thành công!")
                        return
                    }
                } catch {
                    project.addLog("❌ Lỗi tải giọng từ Internet: \(error.localizedDescription)", isError: true)
                }
            }
        } else {
            await previewVoiceSample()
        }
    }

    // MARK: - Studio Engine: Audio Staging

    func stageAudio(from sourceURL: URL) async {
        guard let project else { return }

        let destURL = project.studioAudioURL
        let fm = FileManager.default
        try? fm.createDirectory(at: destURL.deletingLastPathComponent(), withIntermediateDirectories: true)

        let ext = sourceURL.pathExtension.lowercased()
        project.resetSubtitlesFile()
        project.addLog("🎵 Staging audio: \(sourceURL.lastPathComponent)...")

        if ext == "mp3" {
            do {
                try? fm.removeItem(at: destURL)
                try fm.copyItem(at: sourceURL, to: destURL)
                project.addLog("✅ Copied to public/audio/voiceover.mp3")
            } catch {
                project.addLog("❌ Copy audio failed: \(error.localizedDescription)", isError: true)
                return
            }
        } else {
            let srcEsc = escapedPath(sourceURL.path)
            let dstEsc = escapedPath(destURL.path)
            let cmd = "ffmpeg -y -i \(srcEsc) -codec:a libmp3lame -q:a 2 \(dstEsc)"
            do {
                let code = try await ProcessRunner.shell(
                    cmd,
                    onOutput: { [weak project] line in
                        Task { @MainActor in project?.addLog(line) }
                    },
                    onError: { [weak project] line in
                        Task { @MainActor in project?.addLog(line) }
                    }
                )
                if code == 0 {
                    project.addLog("✅ Converted & saved to public/audio/voiceover.mp3")
                } else {
                    project.addLog("❌ ffmpeg conversion failed (exit \(code))", isError: true)
                    return
                }
            } catch {
                project.addLog("❌ ffmpeg error: \(error.localizedDescription)", isError: true)
                return
            }
        }

        let dur = await measureAudioDuration(url: destURL)
        project.stagedAudioDurationSec = dur
        if let dur {
            project.addLog(String(format: "⏱️ Audio duration: %.2fs", dur))
        }
        project.refreshStudioAssets()
    }

    // MARK: - Studio Engine: Step 1 — mlx-whisper Subtitles

    func generateSubtitlesWithWhisper() async {
        guard let project else { return }

        let audioURL = project.studioAudioURL
        guard FileManager.default.fileExists(atPath: audioURL.path) else {
            project.addLog("❌ Chưa có file audio! Kéo thả hoặc chọn file (.mp3/.wav/.m4a) trước.", isError: true)
            return
        }

        project.isGeneratingSubtitles = true
        project.renderProgress = 0
        project.addLog("🗣️ Running mlx-whisper on public/audio/voiceover.mp3...")
        defer { project.isGeneratingSubtitles = false }

        let tempDir = FileManager.default.temporaryDirectory
            .appendingPathComponent("ns_whisper_\(UUID().uuidString)")
        try? FileManager.default.createDirectory(at: tempDir, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: tempDir) }

        let wsEsc = escapedPath(project.workspacePath)
        let audioEsc = escapedPath(audioURL.path)
        let outDirEsc = escapedPath(tempDir.path)

        let cmd = """
        WHISPER_BIN=""
        if [ -x "\(project.workspacePath)/.venv-whisper/bin/mlx_whisper" ]; then
          WHISPER_BIN="\(project.workspacePath)/.venv-whisper/bin/mlx_whisper"
        elif command -v mlx_whisper >/dev/null 2>&1; then
          WHISPER_BIN="mlx_whisper"
        elif [ -x "\(project.workspacePath)/.venv/bin/mlx_whisper" ]; then
          WHISPER_BIN="\(project.workspacePath)/.venv/bin/mlx_whisper"
        elif \(wsEsc)/.venv/bin/python -c "import mlx_whisper" >/dev/null 2>&1; then
          WHISPER_BIN="\(project.workspacePath)/.venv/bin/python -m mlx_whisper"
        elif python3 -c "import mlx_whisper" >/dev/null 2>&1; then
          WHISPER_BIN="python3 -m mlx_whisper"
        fi
        if [ -z "$WHISPER_BIN" ]; then
          echo "MLX_WHISPER_NOT_FOUND" >&2
          exit 127
        fi
        eval "$WHISPER_BIN" \(audioEsc) --model mlx-community/whisper-small-mlx --language vi --word-timestamps True --output-format json --output-dir \(outDirEsc)
        """

        do {
            let exitCode = try await ProcessRunner.shell(
                cmd,
                onOutput: { [weak project] line in
                    Task { @MainActor in project?.addLog(line) }
                },
                onError: { [weak project] line in
                    Task { @MainActor in
                        if !line.contains("MLX_WHISPER_NOT_FOUND") {
                            project?.addLog(line)
                        }
                    }
                }
            )

            if exitCode == 127 {
                project.addLog("❌ Không tìm thấy `mlx-whisper` trong PATH hoặc .venv.", isError: true)
                project.addLog("💡 Cài nhanh bằng: `.venv/bin/pip install mlx-whisper` hoặc `pipx install mlx-whisper`", isError: false)
                return
            }

            guard exitCode == 0 else {
                project.addLog("❌ mlx-whisper failed (exit \(exitCode))", isError: true)
                return
            }

            let rawJsonURL = tempDir.appendingPathComponent("voiceover.json")
            let destSubURL = project.engineURL.appendingPathComponent("src/subtitles.json")
            if let converted = convertWhisperJSON(from: rawJsonURL) {
                try converted.write(to: destSubURL)
                project.refreshStudioAssets()
                project.addLog("✅ Saved word timestamps (\(project.subtitlesWordCount) words) → src/subtitles.json")
            } else {
                project.addLog("⚠️ mlx-whisper ran but output JSON was not found at \(rawJsonURL.lastPathComponent)", isError: true)
            }
        } catch {
            project.addLog("❌ Error: \(error.localizedDescription)", isError: true)
        }
    }

    // MARK: - Studio Engine: Step 2 — Remotion Render

    func renderStudioVideo(outputFileName: String) async {
        guard let project else { return }

        if FileManager.default.fileExists(atPath: project.studioAudioURL.path),
           project.stagedAudioDurationSec == nil {
            project.stagedAudioDurationSec = await measureAudioDuration(url: project.studioAudioURL)
        }

        project.validateStudioJSON()
        guard project.studioJsonValid, let finalJSON = project.preparedStudioJSONString() else {
            project.addLog("❌ JSON không hợp lệ: \(project.studioJsonError)", isError: true)
            return
        }

        let inputURL = project.engineURL.appendingPathComponent("src/input.json")
        do {
            try finalJSON.write(to: inputURL, atomically: true, encoding: .utf8)
            project.addLog("📝 Wrote src/input.json")
        } catch {
            project.addLog("❌ Cannot write input.json: \(error.localizedDescription)", isError: true)
            return
        }

        let safeName = outputFileName.hasSuffix(".mp4") ? outputFileName : "\(outputFileName).mp4"
        let outURL = project.outputDirURL.appendingPathComponent(safeName)
        try? FileManager.default.createDirectory(at: project.outputDirURL, withIntermediateDirectories: true)

        project.isRendering = true
        project.renderProgress = 0
        project.addLog("🎬 Rendering NeuralSignal-Studio → output/\(safeName)...")
        defer { project.isRendering = false }

        let engEsc = escapedPath(project.engineURL.path)
        let outEsc = escapedPath(outURL.path)
        let cmd = "cd \(engEsc) && npx remotion render src/index.ts NeuralSignal-Studio \(outEsc) --log=verbose"

        do {
            let exitCode = try await ProcessRunner.shell(
                cmd,
                onOutput: { [weak project] line in
                    Task { @MainActor in
                        project?.addLog(line)
                        if let p = Self.parseProgress(line) {
                            project?.renderProgress = p
                        }
                    }
                },
                onError: { [weak project] line in
                    Task { @MainActor in
                        project?.addLog(line, isError: line.lowercased().contains("error"))
                        if let p = Self.parseProgress(line) {
                            project?.renderProgress = p
                        }
                    }
                }
            )

            if exitCode == 0 {
                project.outputPath = outURL.path
                project.renderProgress = 1.0
                project.addLog("✅ Render thành công: output/\(safeName)")
                if project.autoSaveOnRender {
                    project.saveActiveStudioEpisode(silentLog: true)
                    project.addLog("💾 Tự động lưu kịch bản vào neuralsignal-studio/episodes/")
                }
            } else {
                project.addLog("❌ Render thất bại (exit \(exitCode))", isError: true)
            }
        } catch {
            project.addLog("❌ Error: \(error.localizedDescription)", isError: true)
        }
    }

    // MARK: - Legacy Pipeline (Existing Ep01-Ep03)

    func generateAudio(episodeId: String) async {
        guard let project else { return }

        project.isGeneratingAudio = true
        project.renderProgress = 0
        project.addLog("🎙️ Starting audio generation for \(episodeId)...")
        defer { project.isGeneratingAudio = false }

        let ws = escapedPath(project.workspacePath)
        let command = "cd \(ws) && .venv/bin/python scripts/generate_assets.py --episode \(episodeId) --skip-sfx"

        do {
            let exitCode = try await ProcessRunner.shell(
                command,
                onOutput: { [weak project] line in
                    Task { @MainActor in project?.addLog(line) }
                },
                onError: { [weak project] line in
                    Task { @MainActor in project?.addLog("⚠️ \(line)", isError: true) }
                }
            )

            if exitCode == 0 {
                project.addLog("✅ Audio generation complete!")
                project.scanEpisodes()
                if let ep = project.episodes.first(where: { $0.id == episodeId }) {
                    project.selectEpisode(ep)
                }
            } else {
                project.addLog("❌ Audio generation failed (exit \(exitCode))", isError: true)
            }
        } catch {
            project.addLog("❌ Error: \(error.localizedDescription)", isError: true)
        }
    }

    func renderVideo(compositionId: String, outputName: String) async {
        guard let project else { return }

        project.isRendering = true
        project.renderProgress = 0
        project.addLog("🎬 Rendering \(compositionId) → output/\(outputName)...")
        defer { project.isRendering = false }

        let ws = escapedPath(project.workspacePath)
        let comp = compositionId.replacingOccurrences(of: "'", with: "'\\''")
        let out = outputName.replacingOccurrences(of: "'", with: "'\\''")
        let command = "cd \(ws) && npx remotion render src/index.ts '\(comp)' 'output/\(out)' --log=verbose"

        do {
            let exitCode = try await ProcessRunner.shell(
                command,
                onOutput: { [weak project] line in
                    Task { @MainActor in
                        project?.addLog(line)
                        if let p = Self.parseProgress(line) {
                            project?.renderProgress = p
                        }
                    }
                },
                onError: { [weak project] line in
                    Task { @MainActor in
                        project?.addLog(line, isError: line.lowercased().contains("error"))
                        if let p = Self.parseProgress(line) {
                            project?.renderProgress = p
                        }
                    }
                }
            )

            if exitCode == 0 {
                project.outputPath = project.workspacePath + "/output/" + outputName
                project.renderProgress = 1.0
                project.addLog("✅ Render complete: output/\(outputName)")
            } else {
                project.addLog("❌ Render failed (exit \(exitCode))", isError: true)
            }
        } catch {
            project.addLog("❌ Error: \(error.localizedDescription)", isError: true)
        }
    }

    // MARK: - Helpers

    private func measureAudioDuration(url: URL) async -> Double? {
        final class Box: @unchecked Sendable { var sec: Double? }
        let box = Box()
        let pathEsc = escapedPath(url.path)
        _ = try? await ProcessRunner.shell(
            "ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 \(pathEsc) 2>/dev/null || /usr/bin/afinfo \(pathEsc) | grep 'estimated duration'",
            onOutput: { line in
                if let range = line.range(of: #"[0-9]+(\.[0-9]+)?"#, options: .regularExpression) {
                    box.sec = Double(line[range])
                }
            },
            onError: { _ in }
        )
        return box.sec
    }

    private func convertWhisperJSON(from url: URL) -> Data? {
        guard let raw = try? Data(contentsOf: url),
              let json = try? JSONSerialization.jsonObject(with: raw) as? [String: Any] else {
            return nil
        }

        var wordsOut: [[String: Any]] = []
        var maxEnd: Double = 0

        if let segments = json["segments"] as? [[String: Any]] {
            for seg in segments {
                if let words = seg["words"] as? [[String: Any]], !words.isEmpty {
                    for w in words {
                        let text = ((w["word"] as? String) ?? "").trimmingCharacters(in: .whitespaces)
                        let start = (w["start"] as? Double) ?? 0
                        let end = (w["end"] as? Double) ?? start
                        if !text.isEmpty {
                            wordsOut.append(["word": text, "start": start, "end": end])
                            maxEnd = max(maxEnd, end)
                        }
                    }
                } else if let text = seg["text"] as? String {
                    let start = (seg["start"] as? Double) ?? 0
                    let end = (seg["end"] as? Double) ?? start
                    let trimmed = text.trimmingCharacters(in: .whitespaces)
                    if !trimmed.isEmpty {
                        wordsOut.append(["word": trimmed, "start": start, "end": end])
                        maxEnd = max(maxEnd, end)
                    }
                }
            }
        }

        let payload: [String: Any] = [
            "words": wordsOut,
            "total_duration_sec": maxEnd,
        ]
        return try? JSONSerialization.data(withJSONObject: payload, options: [.prettyPrinted])
    }

    static func parseProgress(_ line: String) -> Double? {
        guard let range = line.range(of: #"(\d+)%"#, options: .regularExpression) else { return nil }
        let numStr = String(line[range].dropLast())
        guard let num = Double(numStr), num >= 0, num <= 100 else { return nil }
        return num / 100.0
    }

    private func escapedPath(_ path: String) -> String {
        "'" + path.replacingOccurrences(of: "'", with: "'\\''") + "'"
    }
}
