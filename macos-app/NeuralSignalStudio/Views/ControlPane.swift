import SwiftUI

struct ControlPane: View {
    @EnvironmentObject var project: StudioProject
    @EnvironmentObject var pipeline: PipelineService
    @State private var studioOutputName: String = ""
    @State private var legacyOutputName: String = ""
    @State private var compositionIdOverride: String = ""

    private var selectedEpisode: EpisodeInfo? {
        project.episodes.first { $0.id == project.selectedEpisodeId }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 10) {
                Image("StudioLogo")
                    .resizable()
                    .interpolation(.high)
                    .frame(width: 24, height: 24)
                    .cornerRadius(6)
                Text("NeuralSignal Studio — Điều khiển Render").font(.headline)
                Spacer()
                Text(project.workspacePath)
                    .font(.caption.monospaced())
                    .foregroundColor(.secondary)
                    .lineLimit(1).truncationMode(.middle)
                    .frame(maxWidth: 280)
            }
            .padding(.horizontal, 18).padding(.vertical, 12)

            Divider()

            ScrollView {
                if project.mode == .newScript {
                    newScriptControlBody
                } else if project.mode == .studioEngine {
                    studioControlBody
                } else {
                    legacyControlBody
                }
            }

            Divider()

            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Label("Log chạy ngầm (stdout / stderr)", systemImage: "terminal")
                        .font(.subheadline.weight(.semibold))
                    Spacer()
                    Text("\(project.logs.count) dòng")
                        .font(.caption).foregroundColor(.secondary)
                    Button("Clear") { project.clearLogs() }
                        .buttonStyle(.borderless).font(.caption)
                }
                .padding(.horizontal, 18).padding(.top, 10)

                LogView()
                    .frame(minHeight: 160, maxHeight: 230)
                    .padding(.horizontal, 14)
                    .padding(.bottom, 14)
            }
        }
    }

    // MARK: - New Script Builder Controls

    private var newScriptControlBody: some View {
        VStack(alignment: .leading, spacing: 16) {
            VStack(alignment: .leading, spacing: 8) {
                Text(project.draft.title.isEmpty ? "Video mới" : project.draft.title)
                    .font(.title3.weight(.semibold))
                    .lineLimit(2)

                HStack(spacing: 8) {
                    badge(project.draft.episodeId.uppercased(), color: .blue)
                    badge("\(project.draft.aspectPreset.width)×\(project.draft.aspectPreset.height)", color: .indigo)
                    badge("\(project.draft.scenes.count) scenes", color: .purple)
                    badge(String(format: "~%.1fs", project.draft.totalEstimatedSeconds), color: .teal)
                    badge(project.draft.bgPreset.rawValue, color: .cyan)
                    badge(project.draft.surfaceEffect.shortTitle, color: .pink)
                    badge(
                        project.stagedAudioName != nil ? "Audio OK" : "Chưa có Audio",
                        color: project.stagedAudioName != nil ? .green : .orange
                    )
                    badge(
                        "\(project.cachedSceneCount)/\(project.totalVoiceoverSceneCount) cache ⚡",
                        color: (project.cachedSceneCount == project.totalVoiceoverSceneCount && project.totalVoiceoverSceneCount > 0) ? .green : .yellow
                    )
                }
            }

            VStack(alignment: .leading, spacing: 10) {
                HStack(spacing: 12) {
                    HStack(spacing: 6) {
                        Text("Giọng:").font(.caption).foregroundColor(.secondary)
                        Picker("", selection: $project.draft.ttsVoice) {
                            ForEach(TtsVoice.allCases) { v in
                                Text(v.displayName).tag(v)
                            }
                        }
                        .labelsHidden()
                        .frame(maxWidth: 250)
                    }

                    HStack(spacing: 6) {
                        Text("Sắc thái:").font(.caption).foregroundColor(.secondary)
                        Picker("", selection: $project.draft.voiceTone) {
                            ForEach(VoiceTonePreset.allCases) { t in
                                Text(t.displayName).tag(t)
                            }
                        }
                        .labelsHidden()
                        .frame(maxWidth: 165)
                    }

                    Spacer()

                    Button(action: {
                        Task { await pipeline.previewVoiceSample() }
                    }) {
                        Label(project.isPreviewingVoice ? "Đang phát..." : "Nghe thử", systemImage: "speaker.wave.2.fill")
                    }
                    .controlSize(.small)
                    .disabled(project.isPreviewingVoice || project.isUpdatingVoiceOnline)

                    Button(action: {
                        Task { await pipeline.updateAndSyncVoiceOnline() }
                    }) {
                        Label(project.isUpdatingVoiceOnline ? "Đang tải..." : "Tải Internet", systemImage: "icloud.and.arrow.down.fill")
                    }
                    .controlSize(.small)
                    .buttonStyle(.borderedProminent)
                    .tint(.blue)
                    .disabled(project.isBusy)
                    .help("Cập nhật edge-tts & tải mới cache giọng qua Internet")

                    Button(action: {
                        Task { await pipeline.prewarmVoiceCache() }
                    }) {
                        Label("Pre-warm", systemImage: "bolt.fill")
                    }
                    .controlSize(.small)
                    .disabled(project.isBusy || project.draft.scenes.isEmpty)
                }

                HStack(spacing: 8) {
                    Text("Xuất ra output/:").font(.caption).foregroundColor(.secondary)
                    TextField("NeuralSignal_\(project.draft.episodeId).mp4", text: $studioOutputName)
                        .font(.caption.monospaced())
                        .textFieldStyle(.roundedBorder)
                }
            }

            // 1-Touch All-in-One Banner
            HStack {
                VStack(alignment: .leading, spacing: 3) {
                    Text("▶ Tạo Toàn Bộ Video (1-Chạm)").font(.subheadline.weight(.bold))
                    Text("Tổng hợp Voiceover (Piper/Edge + Cache) → Phụ đề (nếu bật) → Render MP4")
                        .font(.caption).foregroundColor(.secondary)
                }
                Spacer()
                Button(action: {
                    let name = studioOutputName.isEmpty
                        ? "NeuralSignal_\(project.draft.episodeId).mp4"
                        : studioOutputName
                    Task {
                        await pipeline.generateVoiceoverFromDraft()
                        if project.applyDraftToStudio(switchMode: false) {
                            await pipeline.renderStudioVideo(outputFileName: name)
                        }
                    }
                }) {
                    HStack {
                        if project.isBusy {
                            ProgressView().controlSize(.small)
                        }
                        Text("Tạo Audio + Render")
                    }
                    .frame(minWidth: 140)
                }
                .disabled(project.isBusy || project.draft.scenes.isEmpty)
                .buttonStyle(.borderedProminent).tint(.orange)
            }
            .padding(14)
            .background(Color.orange.opacity(0.08)).cornerRadius(10)

            // Individual Steps
            HStack(spacing: 12) {
                Button(action: {
                    Task { await pipeline.generateVoiceoverFromDraft() }
                }) {
                    HStack {
                        if project.isGeneratingAudio {
                            ProgressView().controlSize(.small)
                        } else {
                            Image(systemName: "waveform.badge.plus")
                        }
                        Text("1. Tạo Voiceover (AI)")
                    }
                    .frame(maxWidth: .infinity, minHeight: 36)
                }
                .disabled(project.isBusy || project.draft.scenes.isEmpty)
                .buttonStyle(.bordered)

                Button(action: {
                    Task { await pipeline.generateSubtitlesWithWhisper() }
                }) {
                    HStack {
                        if project.isGeneratingSubtitles {
                            ProgressView().controlSize(.small)
                        } else {
                            Image(systemName: "captions.bubble")
                        }
                        Text("2. Tạo Phụ đề")
                    }
                    .frame(maxWidth: .infinity, minHeight: 36)
                }
                .disabled(project.isBusy || project.stagedAudioName == nil)
                .buttonStyle(.bordered)

                Button(action: {
                    if project.applyDraftToStudio(switchMode: false) {
                        let name = studioOutputName.isEmpty
                            ? "NeuralSignal_\(project.draft.episodeId).mp4"
                            : studioOutputName
                        Task { await pipeline.renderStudioVideo(outputFileName: name) }
                    }
                }) {
                    HStack {
                        if project.isRendering {
                            ProgressView().controlSize(.small)
                        } else {
                            Image(systemName: "film.fill")
                        }
                        Text("3. Render Video")
                    }
                    .frame(maxWidth: .infinity, minHeight: 36)
                }
                .disabled(project.isBusy || project.draft.scenes.isEmpty)
                .buttonStyle(.bordered)
            }

            if project.isBusy {
                VStack(alignment: .leading, spacing: 4) {
                    ProgressView(value: project.renderProgress)
                        .progressViewStyle(.linear)
                    Text(newBuilderProgressLabel)
                        .font(.caption).foregroundColor(.secondary)
                }
            }

            AudioSubtitleCheckCard()

            outputSection
        }
        .padding(18)
    }

    private var newBuilderProgressLabel: String {
        if project.isUpdatingVoiceOnline { return "Đang cập nhật edge-tts & tải giọng qua Internet..." }
        if project.isPrewarmingAudio { return "Đang tải trước cache giọng đọc (Pre-warm)..." }
        if project.isGeneratingAudio { return "Đang tổng hợp voiceover AI (Piper/Edge + Disk Cache)..." }
        if project.isGeneratingSubtitles { return "Đang tạo phụ đề bằng mlx-whisper..." }
        return "Đang render: \(Int(project.renderProgress * 100))%"
    }

    // MARK: - Studio Engine Controls

    private var studioControlBody: some View {
        VStack(alignment: .leading, spacing: 14) {
            VStack(alignment: .leading, spacing: 6) {
                Text(project.studioParsedTitle)
                    .font(.title3.weight(.semibold))
                    .lineLimit(2)

                HStack(spacing: 10) {
                    badge(project.studioParsedId.uppercased(), color: .blue)
                    badge("\(project.studioSceneCount) scenes", color: .purple)
                    badge(
                        project.stagedAudioName == nil
                            ? "Thiếu Audio"
                            : (project.audioMatchesActiveStudioEpisode ? "Audio OK" : "Audio tập cũ ⚠️"),
                        color: project.stagedAudioName == nil
                            ? .red
                            : (project.audioMatchesActiveStudioEpisode ? .green : .orange)
                    )
                    badge(
                        project.subtitlesWordCount > 0 ? "Subs: \(project.subtitlesWordCount) từ" : "Chưa có Subs",
                        color: project.subtitlesWordCount > 0 ? .teal : .gray
                    )
                }
            }

            HStack(spacing: 20) {
                Toggle("Bật phụ đề", isOn: $project.subtitlesEnabled)
                    .toggleStyle(.switch)
                Toggle("Sakura VFX", isOn: $project.sakuraEnabled)
                    .toggleStyle(.switch)
                if project.sakuraEnabled {
                    HStack(spacing: 6) {
                        Text("Mật độ:").font(.caption).foregroundColor(.secondary)
                        Slider(value: $project.sakuraIntensity, in: 0.1...1.0, step: 0.1)
                            .frame(width: 100)
                        Text(String(format: "%.1f", project.sakuraIntensity))
                            .font(.caption.monospaced())
                    }
                }
            }
            .font(.subheadline)

            HStack(spacing: 8) {
                Text("Xuất ra output/:").font(.caption).foregroundColor(.secondary)
                TextField(defaultStudioOutputName, text: $studioOutputName)
                    .font(.caption.monospaced())
                    .textFieldStyle(.roundedBorder)
            }

            HStack {
                VStack(alignment: .leading, spacing: 3) {
                    Text("▶ Tạo Audio (1 Giọng) + Render từ JSON").font(.subheadline.weight(.bold))
                    Text("Tự làm đẹp JSON → Tạo giọng \(project.draft.ttsVoice.shortName) (không trộn giọng) → Đồng bộ frame → Render MP4")
                        .font(.caption).foregroundColor(.secondary)
                }
                Spacer()
                Button(action: {
                    let targetName = studioOutputName.isEmpty ? defaultStudioOutputName : studioOutputName
                    Task { await pipeline.generateVoiceAndRenderFromStudioJSON(outputFileName: targetName) }
                }) {
                    HStack {
                        if project.isBusy {
                            ProgressView().controlSize(.small)
                        }
                        Text("Tạo Audio + Render")
                    }
                    .frame(minWidth: 148)
                }
                .disabled(project.isBusy || !project.studioJsonValid)
                .buttonStyle(.borderedProminent)
                .tint(.orange)
            }
            .padding(12)
            .background(Color.orange.opacity(0.08))
            .cornerRadius(10)

            HStack(spacing: 12) {
                Button(action: {
                    Task { await pipeline.generateSubtitlesWithWhisper() }
                }) {
                    HStack {
                        if project.isGeneratingSubtitles {
                            ProgressView().controlSize(.small)
                        } else {
                            Image(systemName: "captions.bubble")
                        }
                        Text("1. Tạo phụ đề (mlx-whisper)")
                    }
                    .frame(maxWidth: .infinity, minHeight: 38)
                }
                .disabled(project.isBusy || project.stagedAudioName == nil)
                .buttonStyle(.bordered)

                Button(action: {
                    let targetName = studioOutputName.isEmpty ? defaultStudioOutputName : studioOutputName
                    Task { await pipeline.renderStudioVideo(outputFileName: targetName) }
                }) {
                    HStack {
                        if project.isRendering {
                            ProgressView().controlSize(.small)
                        } else {
                            Image(systemName: "film.fill")
                        }
                        Text("2. Render Video (Remotion)")
                    }
                    .frame(maxWidth: .infinity, minHeight: 38)
                }
                .disabled(project.isBusy || !project.studioJsonValid)
                .buttonStyle(.borderedProminent)
                .tint(.orange)
            }

            if project.isBusy {
                VStack(alignment: .leading, spacing: 4) {
                    ProgressView(value: project.renderProgress)
                        .progressViewStyle(.linear)
                    Text(studioProgressLabel)
                        .font(.caption).foregroundColor(.secondary)
                }
            }

            AudioSubtitleCheckCard()

            outputSection
        }
        .padding(16)
    }

    // MARK: - Legacy Controls

    private var legacyControlBody: some View {
        VStack(alignment: .leading, spacing: 14) {
            if let ep = selectedEpisode {
                HStack(spacing: 20) {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(ep.title).font(.title3.weight(.semibold))
                        HStack(spacing: 12) {
                            badge(ep.id.uppercased(), color: .blue)
                            badge(ep.template, color: .orange)
                            badge("\(ep.sceneCount) scenes", color: .purple)
                        }
                    }
                    Spacer()
                    VStack(alignment: .trailing, spacing: 2) {
                        Text("Composition ID").font(.caption2).foregroundColor(.secondary)
                        Text(ep.compositionId).font(.caption.monospaced())
                    }
                }
            } else {
                HStack {
                    Image(systemName: "arrow.left")
                    Text("Chọn 1 episode ở cột bên trái")
                }
                .foregroundColor(.secondary).font(.subheadline)
            }

            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text("▶ Full Pipeline").font(.subheadline.weight(.bold))
                    Text("Audio (edge-tts) → Render MP4").font(.caption).foregroundColor(.secondary)
                }
                Spacer()
                Button(action: { runFullLegacyPipeline() }) {
                    HStack {
                        if project.isGeneratingAudio || project.isRendering {
                            ProgressView().controlSize(.small)
                        }
                        Text(legacyPipelineLabel)
                    }
                    .frame(minWidth: 110)
                }
                .disabled(selectedEpisode == nil || project.isBusy)
                .buttonStyle(.borderedProminent).tint(.orange)
            }
            .padding(10)
            .background(Color.orange.opacity(0.08)).cornerRadius(8)

            HStack(spacing: 8) {
                Button(action: { runLegacyAudio() }) {
                    HStack {
                        Image(systemName: "waveform")
                        Text("1. Audio (edge-tts)")
                    }
                    .frame(maxWidth: .infinity, minHeight: 34)
                }
                .disabled(selectedEpisode == nil || project.isBusy)
                .buttonStyle(.bordered)

                Button(action: { runLegacyRender() }) {
                    HStack {
                        Image(systemName: "film")
                        Text("2. Render (Remotion)")
                    }
                    .frame(maxWidth: .infinity, minHeight: 34)
                }
                .disabled(selectedEpisode == nil || project.isBusy)
                .buttonStyle(.bordered)
            }
            .font(.caption)

            if selectedEpisode != nil {
                HStack(spacing: 12) {
                    HStack(spacing: 4) {
                        Text("Comp:").font(.caption).foregroundColor(.secondary)
                        TextField(selectedEpisode?.compositionId ?? "", text: $compositionIdOverride)
                            .font(.caption.monospaced()).textFieldStyle(.roundedBorder)
                            .frame(maxWidth: 210)
                    }
                    HStack(spacing: 4) {
                        Text("Output:").font(.caption).foregroundColor(.secondary)
                        TextField(defaultLegacyOutputName, text: $legacyOutputName)
                            .font(.caption.monospaced()).textFieldStyle(.roundedBorder)
                    }
                }
            }

            if project.isBusy {
                VStack(alignment: .leading, spacing: 4) {
                    ProgressView(value: project.renderProgress)
                        .progressViewStyle(.linear)
                    Text(project.isGeneratingAudio ? "Generating audio..." : "\(Int(project.renderProgress * 100))% rendered")
                        .font(.caption).foregroundColor(.secondary)
                }
            }

            outputSection
        }
        .padding(16)
    }

    // MARK: - Output Row & Helpers

    private var outputSection: some View {
        HStack(spacing: 12) {
            Button(action: { project.openOutputFolder() }) {
                Label("Mở thư mục output", systemImage: "folder")
            }
            if project.outputPath != nil {
                Button(action: { project.openOutput() }) {
                    Label("Mở file MP4", systemImage: "play.circle.fill")
                }
                .buttonStyle(.borderedProminent).tint(.blue)
            }
            Spacer()
            if let path = project.outputPath {
                Text(URL(fileURLWithPath: path).lastPathComponent)
                    .font(.caption.monospaced()).foregroundColor(.green)
            }
        }
    }

    private func badge(_ text: String, color: Color) -> some View {
        Text(text)
            .font(.caption2.weight(.medium))
            .padding(.horizontal, 6).padding(.vertical, 2)
            .background(color.opacity(0.2)).cornerRadius(4)
    }

    private var defaultStudioOutputName: String {
        "NeuralSignal_\(project.studioParsedId).mp4"
    }

    private var studioProgressLabel: String {
        if project.isGeneratingSubtitles { return "Đang tạo phụ đề bằng mlx-whisper..." }
        return "Đang render: \(Int(project.renderProgress * 100))%"
    }

    private var defaultLegacyOutputName: String {
        guard let ep = selectedEpisode else { return "output.mp4" }
        let sanitized = ep.title
            .components(separatedBy: CharacterSet.alphanumerics.inverted)
            .filter { !$0.isEmpty }.joined(separator: "_")
            .prefix(40)
        return "NeuralSignal_\(ep.id.uppercased())_\(sanitized).mp4"
    }

    private var resolvedCompositionId: String {
        compositionIdOverride.isEmpty ? (selectedEpisode?.compositionId ?? "") : compositionIdOverride
    }

    private var resolvedLegacyOutputName: String {
        legacyOutputName.isEmpty ? defaultLegacyOutputName : legacyOutputName
    }

    private var legacyPipelineLabel: String {
        if project.isGeneratingAudio { return "Generating Audio..." }
        if project.isRendering { return "Rendering..." }
        return "Run Full Pipeline"
    }

    private func runLegacyAudio() {
        guard let ep = selectedEpisode else { return }
        Task { await pipeline.generateAudio(episodeId: ep.id) }
    }

    private func runLegacyRender() {
        guard selectedEpisode != nil else { return }
        Task {
            await pipeline.renderVideo(
                compositionId: resolvedCompositionId,
                outputName: resolvedLegacyOutputName
            )
        }
    }

    private func runFullLegacyPipeline() {
        guard let ep = selectedEpisode else { return }
        Task {
            await pipeline.generateAudio(episodeId: ep.id)
            guard !project.logs.contains(where: { $0.isError && $0.message.contains("❌") }) else { return }
            await pipeline.renderVideo(
                compositionId: resolvedCompositionId,
                outputName: resolvedLegacyOutputName
            )
        }
    }
}
