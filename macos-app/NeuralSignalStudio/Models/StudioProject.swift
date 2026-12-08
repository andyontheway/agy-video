import SwiftUI
import Combine
import CryptoKit
import UniformTypeIdentifiers

// MARK: - Enums & Data Types

enum StudioMode: String, CaseIterable, Identifiable {
    case newScript = "Tạo Video Mới"
    case timeline = "Timeline"
    case studioEngine = "JSON Studio"
    case legacyEpisodes = "Episodes Cũ"
    var id: String { rawValue }
}

struct LogEntry: Identifiable {
    let id = UUID()
    let timestamp = Date()
    let message: String
    let isError: Bool
}

struct EpisodeInfo: Identifiable, Hashable {
    let id: String
    let title: String
    let template: String
    let fileName: String
    let sceneCount: Int
    let compositionId: String
}

struct SavedStudioEpisode: Identifiable, Hashable {
    let id: String
    let title: String
    let sceneCount: Int
    let fileURL: URL
    let bgPreset: String
    let surfaceEffect: String
    let mp4URL: URL?
    let modifiedAt: Date?

    var hasRenderedMp4: Bool { mp4URL != nil }
}

// MARK: - Studio Project

@MainActor
final class StudioProject: ObservableObject {
    @Published var mode: StudioMode = .newScript
    @Published var workspacePath: String = ""
    @Published var draft: NewVideoDraft = .starterSample()

    // ── Studio Engine state ─────────────────────────────────────
    @Published var studioJsonContent: String = ""
    @Published var studioJsonValid: Bool = true
    @Published var studioJsonError: String = ""
    @Published var studioJsonWarning: String = ""
    @Published var studioParsedId: String = "ep_custom"
    @Published var studioParsedTitle: String = "Untitled Video"
    @Published var studioSceneCount: Int = 0

    @Published var stagedAudioName: String?
    @Published var stagedAudioDurationSec: Double?
    @Published var stagedImagesCount: Int = 0
    @Published var subtitlesWordCount: Int = 0
    @Published var previewSubtitleWords: [EditableSubtitleWord] = []
    @Published var libraryAssets: [AssetLibraryItem] = []
    @Published var savedStudioEpisodes: [SavedStudioEpisode] = []

    @Published var subtitlesEnabled: Bool = false
    @Published var sakuraEnabled: Bool = false
    @Published var sakuraIntensity: Double = 0.4

    // ── Legacy Episodes state ───────────────────────────────────
    @Published var episodes: [EpisodeInfo] = []
    @Published var selectedEpisodeId: String?
    @Published var jsonContent: String = ""
    @Published var jsonIsValid: Bool = true
    @Published var jsonErrorMessage: String = ""

    // ── Shared Execution state ──────────────────────────────────
    @Published var logs: [LogEntry] = []
    @Published var isGeneratingAudio: Bool = false
    @Published var isPrewarmingAudio: Bool = false
    @Published var isPreviewingVoice: Bool = false
    @Published var isUpdatingVoiceOnline: Bool = false
    @Published var isGeneratingSubtitles: Bool = false
    @Published var isRendering: Bool = false
    @Published var renderProgress: Double = 0
    @Published var outputPath: String?
    @Published var cachedSceneCount: Int = 0
    @Published var totalVoiceoverSceneCount: Int = 0
    @Published var lastAudioEpisodeId: String? = UserDefaults.standard.string(forKey: "ns.lastAudioEpisodeId")

    // ── Persisted Studio Auto-Apply & Voice Lock Preferences ───
    @Published var lockVoiceProfile: Bool {
        didSet { UserDefaults.standard.set(lockVoiceProfile, forKey: "ns.lockVoiceProfile") }
    }
    @Published var lockedVoiceRaw: String {
        didSet { UserDefaults.standard.set(lockedVoiceRaw, forKey: "ns.lockedVoiceRaw") }
    }
    @Published var lockedToneRaw: String {
        didSet { UserDefaults.standard.set(lockedToneRaw, forKey: "ns.lockedToneRaw") }
    }
    @Published var lockedRatePercent: Double {
        didSet { UserDefaults.standard.set(lockedRatePercent, forKey: "ns.lockedRatePercent") }
    }
    @Published var autoApplyStyleOnJsonImport: Bool {
        didSet { UserDefaults.standard.set(autoApplyStyleOnJsonImport, forKey: "ns.autoApplyStyle") }
    }
    @Published var autoApplyPaletteOnJsonImport: Bool {
        didSet { UserDefaults.standard.set(autoApplyPaletteOnJsonImport, forKey: "ns.autoApplyPalette") }
    }
    @Published var autoAssignMediaOnJsonImport: Bool {
        didSet { UserDefaults.standard.set(autoAssignMediaOnJsonImport, forKey: "ns.autoAssignMedia") }
    }
    @Published var autoSaveOnRender: Bool {
        didSet { UserDefaults.standard.set(autoSaveOnRender, forKey: "ns.autoSaveOnRender") }
    }
    @Published var defaultBgPreset: BackgroundPreset {
        didSet { UserDefaults.standard.set(defaultBgPreset.rawValue, forKey: "ns.defaultBgPreset") }
    }
    @Published var defaultSurfaceEffect: SurfaceEffectPreset {
        didSet { UserDefaults.standard.set(defaultSurfaceEffect.rawValue, forKey: "ns.defaultSurfaceEffect") }
    }
    @Published var defaultVfxPreset: VfxPreset {
        didSet { UserDefaults.standard.set(defaultVfxPreset.rawValue, forKey: "ns.defaultVfxPreset") }
    }
    @Published var defaultThemePreset: ThemePreset {
        didSet { UserDefaults.standard.set(defaultThemePreset.rawValue, forKey: "ns.defaultThemePreset") }
    }

    var isBusy: Bool {
        isGeneratingAudio || isPrewarmingAudio || isUpdatingVoiceOnline || isGeneratingSubtitles || isRendering
    }

    var workspaceURL: URL { URL(fileURLWithPath: workspacePath) }
    var engineURL: URL { workspaceURL.appendingPathComponent("neuralsignal-studio/remotion-engine") }
    var savedStudioEpisodesDir: URL { workspaceURL.appendingPathComponent("neuralsignal-studio/episodes") }
    var ttsCacheDir: URL { workspaceURL.appendingPathComponent("neuralsignal-studio/cache/tts") }
    var ttsEngineScriptURL: URL { workspaceURL.appendingPathComponent("neuralsignal-studio/scripts/tts_engine.py") }
    var ttsPythonPath: String {
        let candidates = [
            workspacePath + "/neuralsignal-studio/.venv-tts/bin/python",
            workspacePath + "/.venv/bin/python",
        ]
        return candidates.first { FileManager.default.fileExists(atPath: $0) } ?? "python3"
    }
    var outputDirURL: URL { workspaceURL.appendingPathComponent("output") }

    private var episodesDir: URL { workspaceURL.appendingPathComponent("src/data/episodes") }
    private var studioInputURL: URL { engineURL.appendingPathComponent("src/input.json") }
    private var studioSampleURL: URL { workspaceURL.appendingPathComponent("neuralsignal-studio/sample_input.json") }
    private var studioSubtitlesURL: URL { engineURL.appendingPathComponent("src/subtitles.json") }
    var studioAudioURL: URL { engineURL.appendingPathComponent("public/audio/voiceover.mp3") }
    var studioImagesDir: URL { engineURL.appendingPathComponent("public/images") }

    private static let allowedTemplates: Set<String> = [
        "hook_title", "comparison_split", "bar_chart", "bullet_list", "outro_cta",
        "prompt_terminal", "step_flow", "stat_highlight", "code_diff", "diagram_flow",
        "pitch_deck"
    ]
    private static let allowedSfx: Set<String> = [
        "none", "whoosh", "swoosh_fast", "impact", "pop", "chime",
        "click", "rise", "glitch", "error", "success", "typing", "notification", "tick"
    ]

    init() {
        let defaults = UserDefaults.standard
        let lockVoice = defaults.object(forKey: "ns.lockVoiceProfile") as? Bool ?? true
        let lVoice = defaults.string(forKey: "ns.lockedVoiceRaw") ?? TtsVoice.namMinh.rawValue
        let lTone = defaults.string(forKey: "ns.lockedToneRaw") ?? VoiceTonePreset.natural.rawValue
        let lRate = defaults.object(forKey: "ns.lockedRatePercent") as? Double ?? 60.0
        let autoStyle = defaults.object(forKey: "ns.autoApplyStyle") as? Bool ?? true
        let autoPalette = defaults.object(forKey: "ns.autoApplyPalette") as? Bool ?? false
        let autoMedia = defaults.object(forKey: "ns.autoAssignMedia") as? Bool ?? true
        let autoSave = defaults.object(forKey: "ns.autoSaveOnRender") as? Bool ?? true
        let bgRaw = defaults.string(forKey: "ns.defaultBgPreset") ?? BackgroundPreset.auroraMesh.rawValue
        let effRaw = defaults.string(forKey: "ns.defaultSurfaceEffect") ?? SurfaceEffectPreset.glass.rawValue
        let vfxRaw = defaults.string(forKey: "ns.defaultVfxPreset") ?? VfxPreset.bokehGlow.rawValue
        let themeRaw = defaults.string(forKey: "ns.defaultThemePreset") ?? ThemePreset.designedToScale.rawValue

        self.lockVoiceProfile = lockVoice
        self.lockedVoiceRaw = lVoice
        self.lockedToneRaw = lTone
        self.lockedRatePercent = lRate
        self.autoApplyStyleOnJsonImport = autoStyle
        self.autoApplyPaletteOnJsonImport = autoPalette
        self.autoAssignMediaOnJsonImport = autoMedia
        self.autoSaveOnRender = autoSave
        self.defaultBgPreset = BackgroundPreset(rawValue: bgRaw) ?? .auroraMesh
        self.defaultSurfaceEffect = SurfaceEffectPreset(rawValue: effRaw) ?? .glass
        self.defaultVfxPreset = VfxPreset(rawValue: vfxRaw) ?? .bokehGlow
        self.defaultThemePreset = ThemePreset(rawValue: themeRaw) ?? .designedToScale

        let knownPath = "/Users/jr/Movies/VideoAntigravity"
        if FileManager.default.fileExists(atPath: knownPath + "/package.json") {
            workspacePath = knownPath
        } else {
            workspacePath = FileManager.default.currentDirectoryPath
        }
    }

    func bootstrap() {
        ensureStudioDirectories()
        loadStudioJSON()
        _ = loadStudioJSONIntoBuilder(switchMode: false, applyDefaults: false)
        snapshotActiveInputIfMissingInEpisodes()
        refreshStudioAssets()
        refreshTtsCacheStatus()
        scanSavedStudioEpisodes()
        scanEpisodes()
    }

    func chooseWorkspaceFolder() {
        let panel = NSOpenPanel()
        panel.canChooseDirectories = true
        panel.canChooseFiles = false
        panel.allowsMultipleSelection = false
        panel.prompt = "Select Workspace"
        if panel.runModal() == .OK, let url = panel.url {
            workspacePath = url.path
            addLog("📁 Workspace switched to: \(url.path)")
            bootstrap()
        }
    }

    // MARK: - Studio Engine Management

    private func ensureStudioDirectories() {
        let fm = FileManager.default
        for dir in [
            outputDirURL,
            savedStudioEpisodesDir,
            ttsCacheDir,
            engineURL.appendingPathComponent("public/audio"),
            engineURL.appendingPathComponent("public/images"),
            engineURL.appendingPathComponent("public/sfx"),
        ] {
            try? fm.createDirectory(at: dir, withIntermediateDirectories: true)
        }
    }

    func loadStudioJSON() {
        let fm = FileManager.default
        let target = fm.fileExists(atPath: studioInputURL.path) ? studioInputURL : studioSampleURL
        if let content = try? String(contentsOf: target, encoding: .utf8) {
            studioJsonContent = content
            validateStudioJSON()
            addLog("📄 Loaded \(target.lastPathComponent)")
        } else {
            addLog("⚠️ No input.json or sample_input.json found in workspace", isError: true)
        }
    }

    func loadSampleJSON() {
        if let content = try? String(contentsOf: studioSampleURL, encoding: .utf8) {
            studioJsonContent = autoApplyStyleOnJsonImport ? applyStudioPreferencesToJSONString(content) : content
            validateStudioJSON()
            addLog("📋 Loaded sample_input.json\(autoApplyStyleOnJsonImport ? " (đã tự áp Style & Giọng)" : "")")
        } else {
            addLog("❌ Could not read sample_input.json", isError: true)
        }
    }

    /// Synchronizes locked voice & default animated background/card effect onto `draft`.
    func applyStudioPreferencesToDraft(forceVoice: Bool, forceStyle: Bool, autoAssignMedia: Bool) {
        if forceVoice && lockVoiceProfile {
            draft.ttsVoice = TtsVoice(rawValue: lockedVoiceRaw) ?? .namMinh
            draft.voiceTone = VoiceTonePreset(rawValue: lockedToneRaw) ?? .natural
            draft.voiceRatePercent = lockedRatePercent
        }
        if forceStyle {
            draft.bgPreset = defaultBgPreset
            draft.surfaceEffect = defaultSurfaceEffect
            draft.vfxPreset = defaultVfxPreset
            draft.sakuraEnabled = (defaultVfxPreset == .sakura)
            if autoApplyPaletteOnJsonImport {
                draft.applyThemePreset(defaultThemePreset)
            }
        }
        if autoAssignMedia {
            _ = draft.autoAssignMediaIfMissing()
        }
    }

    /// Applies currently configured Style Pack + Locked Voice + Auto Media directly to raw JSON text.
    func applyStudioPreferencesToJSONString(_ raw: String, overwriteMedia: Bool = false) -> String {
        let parsed = NewVideoDraft.fromJSONString(raw)
        guard var d = parsed.draft else { return raw }
        if lockVoiceProfile {
            d.ttsVoice = TtsVoice(rawValue: lockedVoiceRaw) ?? .namMinh
            d.voiceTone = VoiceTonePreset(rawValue: lockedToneRaw) ?? .natural
            d.voiceRatePercent = lockedRatePercent
        }
        if autoApplyStyleOnJsonImport {
            d.bgPreset = defaultBgPreset
            d.surfaceEffect = defaultSurfaceEffect
            d.vfxPreset = defaultVfxPreset
            d.sakuraEnabled = (defaultVfxPreset == .sakura)
            if autoApplyPaletteOnJsonImport {
                d.applyThemePreset(defaultThemePreset)
            }
        }
        if autoAssignMediaOnJsonImport || overwriteMedia {
            _ = d.autoAssignMediaIfMissing(overwriteExisting: overwriteMedia)
        }
        let hasAudio = FileManager.default.fileExists(atPath: studioAudioURL.path)
        return d.toStudioJSONString(includeVoiceoverSrc: hasAudio) ?? raw
    }

    func applyStyleAndMediaNow() {
        if mode == .studioEngine {
            let updated = applyStudioPreferencesToJSONString(studioJsonContent, overwriteMedia: false)
            studioJsonContent = updated
            validateStudioJSON()
            _ = loadStudioJSONIntoBuilder(switchMode: false, applyDefaults: false)
            addLog("✨ Đã áp Style (\(defaultBgPreset.rawValue) + \(defaultSurfaceEffect.shortTitle)) & tự gán icon vào JSON!")
        } else {
            applyStudioPreferencesToDraft(forceVoice: lockVoiceProfile, forceStyle: true, autoAssignMedia: true)
            _ = applyDraftToStudio(switchMode: false)
            refreshTtsCacheStatus()
            addLog("✨ Đã làm đẹp toàn bộ scenes (\(defaultBgPreset.rawValue) + \(defaultSurfaceEffect.shortTitle)) & gán icon!")
        }
    }

    func syncLockedVoiceFromDraft() {
        lockedVoiceRaw = draft.ttsVoice.rawValue
        lockedToneRaw = draft.voiceTone.rawValue
        lockedRatePercent = draft.voiceRatePercent
    }

    func selectStylePack(_ pack: StudioStylePack) {
        defaultBgPreset = pack.bgPreset
        defaultSurfaceEffect = pack.surfaceEffect
        defaultVfxPreset = pack.vfxPreset
        defaultThemePreset = pack.themePreset
        draft.applyStylePack(pack, includeColors: true)
        draft.sakuraColorHex = pack.vfxColorHex
        _ = applyDraftToStudio(switchMode: false)
        addLog("🎨 Đã chọn Style Pack: \(pack.displayName)")
    }

    func newDraftWithDefaults(starter: Bool) {
        draft = starter ? .starterSample() : .empty()
        applyStudioPreferencesToDraft(forceVoice: true, forceStyle: true, autoAssignMedia: true)
        refreshTtsCacheStatus()
    }

    @discardableResult
    func applyDraftToStudio(switchMode: Bool = false) -> Bool {
        // Clear stale subtitles if episode ID changed from current input.json
        if let prevData = try? Data(contentsOf: studioInputURL),
           let prevJson = try? JSONSerialization.jsonObject(with: prevData) as? [String: Any],
           let prevId = prevJson["id"] as? String,
           prevId != draft.episodeId {
            resetSubtitlesFile()
        }

        let hasAudio = FileManager.default.fileExists(atPath: studioAudioURL.path)
        guard let generated = draft.toStudioJSONString(includeVoiceoverSrc: hasAudio) else {
            addLog("❌ Không thể tạo JSON từ kịch bản", isError: true)
            return false
        }
        studioJsonContent = generated
        subtitlesEnabled = draft.subtitlesEnabled
        sakuraEnabled = draft.sakuraEnabled
        sakuraIntensity = draft.sakuraIntensity
        validateStudioJSON()

        do {
            try generated.write(to: studioInputURL, atomically: true, encoding: .utf8)
            addLog("✨ Đã áp dụng kịch bản '\(draft.episodeId)' → src/input.json")
        } catch {
            addLog("⚠️ Áp dụng vào editor OK nhưng lưu src/input.json lỗi: \(error.localizedDescription)", isError: true)
        }

        if switchMode {
            mode = .studioEngine
        }
        return studioJsonValid
    }

    /// Reverse-pushes `studioJsonContent` into the visual `NewVideoDraft` builder so the user can check/pick images & scenes visually.
    @discardableResult
    func loadStudioJSONIntoBuilder(switchMode: Bool = true, applyDefaults: Bool = true) -> Bool {
        let result = NewVideoDraft.fromJSONString(studioJsonContent)
        guard var parsed = result.draft else {
            addLog("❌ Không thể đẩy JSON về Builder: \(result.error ?? "Lỗi không xác định")", isError: true)
            return false
        }
        if parsed.episodeId != draft.episodeId {
            resetSubtitlesFile()
        }
        if applyDefaults {
            if lockVoiceProfile {
                parsed.ttsVoice = TtsVoice(rawValue: lockedVoiceRaw) ?? .namMinh
                parsed.voiceTone = VoiceTonePreset(rawValue: lockedToneRaw) ?? .natural
                parsed.voiceRatePercent = lockedRatePercent
            }
            if autoApplyStyleOnJsonImport {
                parsed.bgPreset = defaultBgPreset
                parsed.surfaceEffect = defaultSurfaceEffect
                parsed.vfxPreset = defaultVfxPreset
                parsed.sakuraEnabled = (defaultVfxPreset == .sakura)
                if autoApplyPaletteOnJsonImport {
                    parsed.applyThemePreset(defaultThemePreset)
                }
            }
            if autoAssignMediaOnJsonImport {
                _ = parsed.autoAssignMediaIfMissing()
            }
        }
        draft = parsed
        subtitlesEnabled = parsed.subtitlesEnabled
        sakuraEnabled = parsed.sakuraEnabled
        sakuraIntensity = parsed.sakuraIntensity
        if applyDefaults && (autoApplyStyleOnJsonImport || lockVoiceProfile || autoAssignMediaOnJsonImport),
           let updated = parsed.toStudioJSONString(includeVoiceoverSrc: FileManager.default.fileExists(atPath: studioAudioURL.path)) {
            studioJsonContent = updated
            validateStudioJSON()
        }
        refreshTtsCacheStatus()
        if switchMode {
            mode = .newScript
        }
        addLog("🔄 Đã nạp '\(parsed.episodeId)' (\(parsed.scenes.count) scenes) — Style: \(parsed.bgPreset.rawValue) + \(parsed.surfaceEffect.shortTitle)")
        return true
    }

    func importJSONDirectlyToBuilder() {
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.json]
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        if panel.runModal() == .OK, let url = panel.url,
           let content = try? String(contentsOf: url, encoding: .utf8) {
            studioJsonContent = content
            validateStudioJSON()
            loadStudioJSONIntoBuilder(switchMode: true, applyDefaults: true)
        }
    }

    func reloadSubtitlesPreview() {
        guard let data = try? Data(contentsOf: studioSubtitlesURL),
              let root = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let wordsRaw = root["words"] as? [[String: Any]] else {
            previewSubtitleWords = []
            subtitlesWordCount = 0
            return
        }
        let mapped = wordsRaw.compactMap { w -> EditableSubtitleWord? in
            guard let text = w["word"] as? String else { return nil }
            let start = (w["start"] as? Double) ?? 0
            let end = (w["end"] as? Double) ?? start
            return EditableSubtitleWord(word: text, start: start, end: end)
        }
        previewSubtitleWords = mapped
        subtitlesWordCount = mapped.count
    }

    func saveEditedSubtitles(_ words: [EditableSubtitleWord]) {
        let maxEnd = words.map(\.end).max() ?? 0
        let dicts: [[String: Any]] = words.map {
            ["word": $0.word, "start": $0.start, "end": $0.end]
        }
        let payload: [String: Any] = [
            "words": dicts,
            "total_duration_sec": maxEnd
        ]
        if let data = try? JSONSerialization.data(withJSONObject: payload, options: [.prettyPrinted]) {
            do {
                try data.write(to: studioSubtitlesURL)
                reloadSubtitlesPreview()
                addLog("💾 Đã lưu chỉnh sửa phụ đề (\(words.count) từ) → src/subtitles.json")
            } catch {
                addLog("❌ Lưu phụ đề lỗi: \(error.localizedDescription)", isError: true)
            }
        }
    }

    /// Shifts a contiguous range of subtitle words by `deltaSec` and persists to subtitles.json.
    func shiftSubtitleWords(range: Range<Int>, deltaSec: Double) {
        guard !previewSubtitleWords.isEmpty,
              range.lowerBound >= 0,
              range.upperBound <= previewSubtitleWords.count else { return }
        var updated = previewSubtitleWords
        for i in range {
            let len = max(0.05, updated[i].end - updated[i].start)
            let newStart = max(0, updated[i].start + deltaSec)
            updated[i].start = newStart
            updated[i].end = newStart + len
        }
        saveEditedSubtitles(updated)
    }

    /// Splits a draft scene into two consecutive scenes at `splitAfterSec`.
    func splitDraftScene(at index: Int, localSec: Double) {
        guard index >= 0 && index < draft.scenes.count else { return }
        let original = draft.scenes[index]
        let total = original.estimatedDurationSec
        let cut = max(1.0, min(total - 1.0, localSec))
        guard total > 2.2 else { return }

        var first = original
        first.customDurationSec = (cut * 10).rounded() / 10.0

        var second = original
        second = DraftScene(
            sceneId: "\(original.sceneId)_part2",
            template: original.template,
            sectionLabel: original.sectionLabel.isEmpty ? "Part 2" : "\(original.sectionLabel) (2)",
            kicker: original.kicker,
            voiceover: original.voiceover,
            onScreenText: original.onScreenText,
            mediaSrc: original.mediaSrc,
            sfx: .swooshFast,
            voiceOverride: original.voiceOverride,
            customDurationSec: ((total - cut) * 10).rounded() / 10.0,
            contentOffsetX: original.contentOffsetX,
            contentOffsetY: original.contentOffsetY,
            mediaOffsetX: original.mediaOffsetX,
            mediaOffsetY: original.mediaOffsetY,
            mediaScale: original.mediaScale,
            textScale: original.textScale,
            hookTitle: original.hookTitle,
            highlightWordsText: original.highlightWordsText,
            chartTitle: original.chartTitle,
            chartMaxValue: original.chartMaxValue,
            bars: original.bars,
            listTitle: original.listTitle,
            bullets: original.bullets,
            leftLabel: original.leftLabel,
            leftImageSrc: original.leftImageSrc,
            leftSpecs: original.leftSpecs,
            rightLabel: original.rightLabel,
            rightImageSrc: original.rightImageSrc,
            rightSpecs: original.rightSpecs,
            winner: original.winner,
            ctaText: original.ctaText,
            ctaSubtext: original.ctaSubtext,
            showLogo: original.showLogo,
            episodeLabel: original.episodeLabel
        )

        draft.scenes[index] = first
        draft.scenes.insert(second, at: index + 1)
        addLog("✂️ Đã cắt Scene #\(index + 1) thành 2 clip (\(first.customDurationSec)s + \(second.customDurationSec)s)")
    }

    func exportDraftJSON() {
        guard let jsonStr = draft.toStudioJSONString(includeVoiceoverSrc: true) else { return }
        let panel = NSSavePanel()
        panel.allowedContentTypes = [.json]
        panel.nameFieldStringValue = "\(draft.episodeId).json"
        if panel.runModal() == .OK, let url = panel.url {
            do {
                try jsonStr.write(to: url, atomically: true, encoding: .utf8)
                addLog("💾 Đã lưu kịch bản ra: \(url.lastPathComponent)")
            } catch {
                addLog("❌ Lưu file thất bại: \(error.localizedDescription)", isError: true)
            }
        }
    }

    // MARK: - Save & Load Studio Episodes (1-Click Lưu Tập)

    func scanSavedStudioEpisodes() {
        let fm = FileManager.default
        try? fm.createDirectory(at: savedStudioEpisodesDir, withIntermediateDirectories: true)
        guard let files = try? fm.contentsOfDirectory(at: savedStudioEpisodesDir, includingPropertiesForKeys: [.contentModificationDateKey]) else {
            savedStudioEpisodes = []
            return
        }
        let mp4Files = (try? fm.contentsOfDirectory(at: outputDirURL, includingPropertiesForKeys: nil))?
            .filter { $0.pathExtension.lowercased() == "mp4" } ?? []

        var items: [SavedStudioEpisode] = []
        for f in files.sorted(by: { $0.lastPathComponent < $1.lastPathComponent }) where f.pathExtension == "json" {
            guard let data = try? Data(contentsOf: f),
                  let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { continue }
            let id = (obj["id"] as? String) ?? f.deletingPathExtension().lastPathComponent
            let title = (obj["title"] as? String) ?? id
            let scenes = (obj["scenes"] as? [[String: Any]]) ?? []
            let style = (obj["style"] as? [String: Any]) ?? [:]
            let bgPreset = (style["bg_preset"] as? String) ?? "minimal_grid"
            let surfaceEffect = (style["surface_effect"] as? String) ?? "none"
            let modDate = (try? f.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate)
            let matchedMp4 = mp4Files.first { url in
                let name = url.deletingPathExtension().lastPathComponent.lowercased()
                return name == "neuralsignal_\(id.lowercased())" || name == id.lowercased() || name.contains(id.lowercased())
            }
            items.append(SavedStudioEpisode(
                id: id,
                title: title,
                sceneCount: scenes.count,
                fileURL: f,
                bgPreset: bgPreset,
                surfaceEffect: surfaceEffect,
                mp4URL: matchedMp4,
                modifiedAt: modDate
            ))
        }
        savedStudioEpisodes = items
    }

    private func snapshotActiveInputIfMissingInEpisodes() {
        let fm = FileManager.default
        guard fm.fileExists(atPath: studioInputURL.path),
              let data = try? Data(contentsOf: studioInputURL),
              let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
              let id = obj["id"] as? String, !id.isEmpty else { return }
        let safeId = id.lowercased().replacingOccurrences(of: "[^a-z0-9_]", with: "_", options: .regularExpression)
        let dest = savedStudioEpisodesDir.appendingPathComponent("\(safeId).json")
        if !fm.fileExists(atPath: dest.path) {
            try? fm.createDirectory(at: savedStudioEpisodesDir, withIntermediateDirectories: true)
            try? data.write(to: dest)
        }
    }

    /// Saves the currently active Studio script (from JSON Studio or Builder/Timeline) to `neuralsignal-studio/episodes/<id>.json` and `src/input.json`.
    func saveActiveStudioEpisode(silentLog: Bool = false) {
        let jsonString: String?
        let epId: String

        if mode == .studioEngine {
            validateStudioJSON()
            guard studioJsonValid, let prepared = preparedStudioJSONString() else {
                addLog("❌ JSON chưa hợp lệ nên chưa thể lưu: \(studioJsonError)", isError: true)
                return
            }
            jsonString = prepared
            epId = studioParsedId
        } else {
            guard applyDraftToStudio(switchMode: false),
                  let prepared = preparedStudioJSONString() else {
                return
            }
            jsonString = prepared
            epId = draft.episodeId
        }

        guard let content = jsonString else { return }
        let safeId = epId.lowercased().replacingOccurrences(of: "[^a-z0-9_]", with: "_", options: .regularExpression)
        let fileName = (safeId.isEmpty ? "episode" : safeId) + ".json"
        let dest = savedStudioEpisodesDir.appendingPathComponent(fileName)
        do {
            try FileManager.default.createDirectory(at: savedStudioEpisodesDir, withIntermediateDirectories: true)
            try content.write(to: dest, atomically: true, encoding: .utf8)
            try content.write(to: studioInputURL, atomically: true, encoding: .utf8)
            scanSavedStudioEpisodes()
            if !silentLog {
                addLog("💾 Đã lưu tập '\(fileName)' vào neuralsignal-studio/episodes/")
            }
        } catch {
            addLog("❌ Lưu tập lỗi: \(error.localizedDescription)", isError: true)
        }
    }

    func duplicateSavedEpisode(_ ep: SavedStudioEpisode) {
        guard let data = try? Data(contentsOf: ep.fileURL),
              var obj = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { return }
        let copyId = "\(ep.id)_copy"
        obj["id"] = copyId
        obj["title"] = "\(ep.title) (Copy)"
        if let num = obj["episode_number"] as? Int {
            obj["episode_number"] = num + 1
        }
        guard let outData = try? JSONSerialization.data(withJSONObject: obj, options: [.prettyPrinted, .sortedKeys]) else { return }
        let dest = savedStudioEpisodesDir.appendingPathComponent("\(copyId).json")
        do {
            try outData.write(to: dest)
            scanSavedStudioEpisodes()
            addLog("📄 Đã nhân bản '\(ep.id)' → '\(copyId).json'")
        } catch {
            addLog("❌ Nhân bản lỗi: \(error.localizedDescription)", isError: true)
        }
    }

    func deleteSavedEpisode(_ ep: SavedStudioEpisode) {
        do {
            try FileManager.default.removeItem(at: ep.fileURL)
            scanSavedStudioEpisodes()
            addLog("🗑️ Đã xoá tập '\(ep.fileURL.lastPathComponent)'")
        } catch {
            addLog("❌ Xoá tập lỗi: \(error.localizedDescription)", isError: true)
        }
    }

    func openSavedEpisodeMp4(_ ep: SavedStudioEpisode) {
        guard let mp4 = ep.mp4URL else { return }
        NSWorkspace.shared.open(mp4)
    }

    func revealSavedEpisodeInFinder(_ ep: SavedStudioEpisode) {
        NSWorkspace.shared.activateFileViewerSelecting([ep.mp4URL ?? ep.fileURL])
    }

    func loadSavedStudioEpisode(_ ep: SavedStudioEpisode) {
        guard let content = try? String(contentsOf: ep.fileURL, encoding: .utf8) else {
            addLog("❌ Không đọc được \(ep.fileURL.lastPathComponent)", isError: true)
            return
        }
        studioJsonContent = content
        validateStudioJSON()
        _ = loadStudioJSONIntoBuilder(switchMode: false, applyDefaults: false)
        if lockVoiceProfile {
            applyStudioPreferencesToDraft(forceVoice: true, forceStyle: false, autoAssignMedia: false)
        }
        try? content.write(to: studioInputURL, atomically: true, encoding: .utf8)
        addLog("📂 Đã mở tập '\(ep.id)' (\(ep.sceneCount) scenes)")
    }

    func importStudioJSONFile() {
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.json]
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        if panel.runModal() == .OK, let url = panel.url,
           let content = try? String(contentsOf: url, encoding: .utf8) {
            studioJsonContent = autoApplyStyleOnJsonImport || lockVoiceProfile || autoAssignMediaOnJsonImport
                ? applyStudioPreferencesToJSONString(content)
                : content
            validateStudioJSON()
            _ = loadStudioJSONIntoBuilder(switchMode: false, applyDefaults: false)
            addLog("📥 Imported JSON from \(url.lastPathComponent)\(autoApplyStyleOnJsonImport ? " (đã tự áp Style & Giọng)" : "")")
        }
    }

    var audioMatchesActiveStudioEpisode: Bool {
        guard stagedAudioName != nil else { return false }
        guard let last = lastAudioEpisodeId, !last.isEmpty else { return true }
        return last == studioParsedId
    }

    func recordSynthesizedAudioEpisode(_ id: String) {
        lastAudioEpisodeId = id
        UserDefaults.standard.set(id, forKey: "ns.lastAudioEpisodeId")
    }

    func validateStudioJSON() {
        studioJsonWarning = ""
        let trimmed = NewVideoDraft.cleanRawJSONString(studioJsonContent)
            .trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else {
            studioJsonValid = false
            studioJsonError = "JSON đang trống"
            return
        }

        guard let data = trimmed.data(using: .utf8) else {
            studioJsonValid = false
            studioJsonError = "Không thể đọc UTF-8"
            return
        }

        do {
            guard let root = try JSONSerialization.jsonObject(with: data) as? [String: Any] else {
                studioJsonValid = false
                studioJsonError = "Root JSON phải là object { ... }"
                return
            }

            let requiredTop = ["id", "title", "template_version", "video", "audio", "scenes"]
            for key in requiredTop where root[key] == nil {
                studioJsonValid = false
                studioJsonError = "Thiếu trường bắt buộc: '\(key)'"
                return
            }

            guard let scenes = root["scenes"] as? [[String: Any]], !scenes.isEmpty else {
                studioJsonValid = false
                studioJsonError = "'scenes' phải là mảng có ít nhất 1 scene"
                return
            }

            var unknownSfx: [String] = []
            for (idx, scene) in scenes.enumerated() {
                guard let sceneId = scene["scene_id"] as? String, !sceneId.isEmpty else {
                    studioJsonValid = false
                    studioJsonError = "Scene #\(idx + 1) thiếu 'scene_id'"
                    return
                }
                guard let tpl = scene["template"] as? String, Self.allowedTemplates.contains(tpl) else {
                    studioJsonValid = false
                    studioJsonError = "Scene '\(sceneId)' có template không hợp lệ"
                    return
                }
                guard let vo = scene["voiceover"] as? String, !vo.isEmpty else {
                    studioJsonValid = false
                    studioJsonError = "Scene '\(sceneId)' thiếu 'voiceover'"
                    return
                }
                if let sfxRaw = scene["sfx"] as? String {
                    let norm = sfxRaw.trimmingCharacters(in: .whitespacesAndNewlines)
                        .lowercased()
                        .replacingOccurrences(of: ".wav", with: "")
                    if !norm.isEmpty && !Self.allowedSfx.contains(norm) {
                        unknownSfx.append(sfxRaw)
                    }
                }
            }

            studioParsedId = (root["id"] as? String) ?? "episode"
            studioParsedTitle = (root["title"] as? String) ?? studioParsedId
            studioSceneCount = scenes.count

            if let subs = root["subtitles"] as? [String: Any], let en = subs["enabled"] as? Bool {
                subtitlesEnabled = en
            }
            if let vfx = root["vfx"] as? [String: Any],
               let sakura = vfx["sakura"] as? [String: Any] {
                if let en = sakura["enabled"] as? Bool { sakuraEnabled = en }
                if let inten = sakura["intensity"] as? Double { sakuraIntensity = inten }
            }

            if !unknownSfx.isEmpty {
                let unique = Array(Set(unknownSfx)).sorted().joined(separator: ", ")
                studioJsonWarning = "⚠️ SFX không có trong manifest (\(unique)) — sẽ tự fallback sang 'whoosh'."
            }

            studioJsonValid = true
            studioJsonError = ""
        } catch {
            studioJsonValid = false
            studioJsonError = "Lỗi cú pháp JSON: \(error.localizedDescription)"
        }
    }

    func preparedStudioJSONString() -> String? {
        let cleaned = NewVideoDraft.cleanRawJSONString(studioJsonContent)
        guard let data = cleaned.data(using: .utf8),
              var root = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else {
            return nil
        }

        // Auto-apply style presets if enabled or missing
        var styleObj = (root["style"] as? [String: Any]) ?? [:]
        if autoApplyStyleOnJsonImport || styleObj["bg_preset"] == nil {
            styleObj["bg_preset"] = mode == .studioEngine ? defaultBgPreset.rawValue : draft.bgPreset.rawValue
        }
        if autoApplyStyleOnJsonImport || styleObj["surface_effect"] == nil {
            styleObj["surface_effect"] = mode == .studioEngine ? defaultSurfaceEffect.rawValue : draft.surfaceEffect.rawValue
        }
        root["style"] = styleObj

        var subs = (root["subtitles"] as? [String: Any]) ?? [:]
        subs["enabled"] = subtitlesEnabled
        if subs["style"] == nil { subs["style"] = "word_highlight" }
        if subs["safe_bottom_px"] == nil { subs["safe_bottom_px"] = 400 }
        root["subtitles"] = subs

        var vfx = (root["vfx"] as? [String: Any]) ?? [:]
        let chosenVfx = mode == .studioEngine ? defaultVfxPreset : draft.vfxPreset
        if autoApplyStyleOnJsonImport || vfx["preset"] == nil {
            vfx["preset"] = (chosenVfx == .none && sakuraEnabled) ? VfxPreset.sakura.rawValue : chosenVfx.rawValue
        }
        vfx["intensity"] = sakuraIntensity
        if vfx["color"] == nil { vfx["color"] = draft.sakuraColorHex }
        var sakura = (vfx["sakura"] as? [String: Any]) ?? [:]
        sakura["enabled"] = sakuraEnabled || chosenVfx == .sakura
        sakura["intensity"] = sakuraIntensity
        if sakura["color"] == nil { sakura["color"] = draft.sakuraColorHex }
        vfx["sakura"] = sakura
        root["vfx"] = vfx

        var audio = (root["audio"] as? [String: Any]) ?? [:]
        if lockVoiceProfile {
            audio["voice_id"] = lockedVoiceRaw
            audio["voice_tone"] = lockedToneRaw
            let rounded = Int(lockedRatePercent.rounded())
            audio["voice_rate"] = rounded >= 0 ? "+\(rounded)%" : "\(rounded)%"
        }
        if FileManager.default.fileExists(atPath: studioAudioURL.path) {
            audio["voiceover_src"] = "audio/voiceover.mp3"
            if let dur = stagedAudioDurationSec, dur > 0 {
                audio["total_duration_sec"] = dur
                if audio["tail_padding_sec"] == nil {
                    audio["tail_padding_sec"] = 1.0
                }
            }
        }
        root["audio"] = audio

        guard let outData = try? JSONSerialization.data(withJSONObject: root, options: [.prettyPrinted, .sortedKeys]),
              let outStr = String(data: outData, encoding: .utf8) else {
            return nil
        }
        return outStr + "\n"
    }

    func resetSubtitlesFile() {
        let empty = "{\"words\":[],\"total_duration_sec\":0}\n"
        try? empty.write(to: studioSubtitlesURL, atomically: true, encoding: .utf8)
        subtitlesWordCount = 0
        previewSubtitleWords = []
    }

    func refreshStudioAssets() {
        let fm = FileManager.default

        if fm.fileExists(atPath: studioAudioURL.path) {
            stagedAudioName = studioAudioURL.lastPathComponent
        } else {
            stagedAudioName = nil
            stagedAudioDurationSec = nil
        }
        refreshTtsCacheStatus()

        let imageExts: Set<String> = ["jpg", "jpeg", "png", "webp", "svg", "mp4", "mov"]
        let iconTitles: [String: (String, AssetCategory)] = [
            "icon_ai.svg": ("AI & Trí tuệ", .tech),
            "icon_chip.svg": ("Chip / Phần cứng", .tech),
            "icon_code.svg": ("Code / Lập trình", .tech),
            "icon_cloud.svg": ("Cloud / Server", .tech),
            "icon_security.svg": ("Bảo mật", .tech),
            "icon_money.svg": ("Chi phí / Tiền", .tech),
            "icon_workflow.svg": ("Quy trình", .tech),
            "icon_mac.svg": ("Mac / Laptop", .tech),
            "icon_pc.svg": ("PC Tower", .tech),
            "icon_video.svg": ("Video / Media", .tech),
            "icon_vector.svg": ("Embeddings / Vector", .tech),
            "icon_agent.svg": ("AI Agent", .tech),
            "icon_database.svg": ("Database / RAG", .tech),
            "badge_check.svg": ("Đạt chuẩn", .status),
            "badge_cross.svg": ("Không đạt", .status),
            "badge_warning.svg": ("Cảnh báo", .status),
            "badge_trophy.svg": ("Tốt nhất / Cúp", .status),
        ]

        if let items = try? fm.contentsOfDirectory(at: studioImagesDir, includingPropertiesForKeys: nil) {
            let valid = items.filter { imageExts.contains($0.pathExtension.lowercased()) }
                .sorted { $0.lastPathComponent < $1.lastPathComponent }
            stagedImagesCount = valid.count
            libraryAssets = valid.map { url in
                let name = url.lastPathComponent
                let meta = iconTitles[name] ?? (url.deletingPathExtension().lastPathComponent, .custom)
                return AssetLibraryItem(
                    id: "images/\(name)",
                    fileName: name,
                    title: meta.0,
                    category: meta.1,
                    fileURL: url
                )
            }
        } else {
            stagedImagesCount = 0
            libraryAssets = []
        }

        if let data = try? Data(contentsOf: studioSubtitlesURL),
           let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
           let words = obj["words"] as? [[String: Any]] {
            subtitlesWordCount = words.count
        } else {
            subtitlesWordCount = 0
        }
        reloadSubtitlesPreview()
    }

    func importImageFiles(_ urls: [URL]) {
        let fm = FileManager.default
        let allowed: Set<String> = ["jpg", "jpeg", "png", "webp", "svg", "mp4", "mov"]
        var copied = 0
        for item in urls where allowed.contains(item.pathExtension.lowercased()) {
            let dest = studioImagesDir.appendingPathComponent(item.lastPathComponent)
            try? fm.removeItem(at: dest)
            do {
                try fm.copyItem(at: item, to: dest)
                copied += 1
            } catch {
                addLog("⚠️ Copy lỗi \(item.lastPathComponent): \(error.localizedDescription)", isError: true)
            }
        }
        refreshStudioAssets()
        syncCustomImagesManifest()
        if copied > 0 {
            addLog("🖼️ Đã thêm \(copied) file vào Thư viện (public/images/)")
        }
    }

    func stageImagesFolder(from folderURL: URL) {
        let fm = FileManager.default
        guard let items = try? fm.contentsOfDirectory(at: folderURL, includingPropertiesForKeys: nil) else {
            addLog("❌ Không thể đọc thư mục ảnh: \(folderURL.path)", isError: true)
            return
        }
        importImageFiles(items)
    }

    private func syncCustomImagesManifest() {
        let fm = FileManager.default
        let allowed: Set<String> = ["jpg", "jpeg", "png", "webp", "svg"]
        guard let items = try? fm.contentsOfDirectory(at: studioImagesDir, includingPropertiesForKeys: nil) else { return }
        let names = items
            .filter { allowed.contains($0.pathExtension.lowercased()) }
            .map(\.lastPathComponent)
            .sorted()
        let listBody = names.map { "  '\($0.replacingOccurrences(of: "'", with: "\\'"))'," }.joined(separator: "\n")
        let ts = """
        // Auto-updated by NeuralSignal Studio when custom media is imported into public/images/.
        export const CUSTOM_PUBLIC_IMAGES: readonly string[] = [
        \(listBody)
        ];
        """
        let manifestURL = engineURL.appendingPathComponent("src/lib/localImages.ts")
        try? ts.write(to: manifestURL, atomically: true, encoding: .utf8)
    }

    // MARK: - Legacy Episode Management

    func scanEpisodes() {
        let fm = FileManager.default
        guard let files = try? fm.contentsOfDirectory(at: episodesDir, includingPropertiesForKeys: nil) else {
            return
        }

        let compositionMap = parseCompositionMap()
        var found: [EpisodeInfo] = []

        for file in files.sorted(by: { $0.lastPathComponent < $1.lastPathComponent }) {
            guard file.pathExtension == "json" else { continue }
            guard let data = try? Data(contentsOf: file),
                  let json = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { continue }

            let id = json["id"] as? String ?? file.deletingPathExtension().lastPathComponent
            let title = json["title"] as? String ?? id
            let template = json["template"] as? String ?? "unknown"
            let scenes = json["scenes"] as? [[String: Any]] ?? []
            let compositionId = compositionMap[id] ?? "Unknown-\(id)"

            found.append(EpisodeInfo(
                id: id,
                title: title,
                template: template,
                fileName: file.lastPathComponent,
                sceneCount: scenes.count,
                compositionId: compositionId
            ))
        }

        episodes = found
        if selectedEpisodeId == nil, let first = found.first {
            selectEpisode(first)
        }
    }

    func selectEpisode(_ episode: EpisodeInfo) {
        selectedEpisodeId = episode.id
        let filePath = episodesDir.appendingPathComponent(episode.fileName)
        if let data = try? Data(contentsOf: filePath),
           let content = String(data: data, encoding: .utf8) {
            jsonContent = content
            validateJSON()
        }
    }

    func validateJSON() {
        guard !jsonContent.isEmpty else {
            jsonIsValid = false
            jsonErrorMessage = "JSON is empty"
            return
        }
        do {
            _ = try JSONSerialization.jsonObject(with: Data(jsonContent.utf8))
            jsonIsValid = true
            jsonErrorMessage = ""
        } catch {
            jsonIsValid = false
            jsonErrorMessage = error.localizedDescription
        }
    }

    func saveJSON() {
        guard let selectedId = selectedEpisodeId,
              let episode = episodes.first(where: { $0.id == selectedId }) else { return }
        let filePath = episodesDir.appendingPathComponent(episode.fileName)
        do {
            try jsonContent.write(to: filePath, atomically: true, encoding: .utf8)
            addLog("💾 Saved \(episode.fileName)")
        } catch {
            addLog("❌ Save failed: \(error.localizedDescription)", isError: true)
        }
    }

    // MARK: - TTS Cache Status

    func refreshTtsCacheStatus() {
        let fm = FileManager.default
        let ratePct = Int(draft.voiceRatePercent.rounded())
        let tone = draft.voiceTone.rawValue
        var total = 0
        var hits = 0

        for scene in draft.scenes {
            let normalized = scene.voiceover
                .split(whereSeparator: \.isWhitespace)
                .joined(separator: " ")
            guard !normalized.isEmpty else { continue }
            total += 1

            let voice = scene.voiceOverride ?? draft.ttsVoice
            let payload = "\(voice.engine)|\(voice.resolvedVoiceId)|\(tone)|\(ratePct)|\(normalized)"
            let digest = SHA256.hash(data: Data(payload.utf8))
            let key = digest.map { String(format: "%02x", $0) }.joined()
            let mp3Path = ttsCacheDir.appendingPathComponent("\(key).mp3").path
            if fm.fileExists(atPath: mp3Path) {
                hits += 1
            }
        }

        totalVoiceoverSceneCount = total
        cachedSceneCount = hits
    }

    // MARK: - Logging & Output

    func addLog(_ message: String, isError: Bool = false) {
        logs.append(LogEntry(message: message, isError: isError))
    }

    func clearLogs() {
        logs.removeAll()
    }

    func openOutput() {
        guard let path = outputPath else { return }
        NSWorkspace.shared.open(URL(fileURLWithPath: path))
    }

    func openOutputFolder() {
        NSWorkspace.shared.open(outputDirURL)
    }

    private func parseCompositionMap() -> [String: String] {
        let rootPath = workspaceURL.appendingPathComponent("src/Root.tsx")
        guard let content = try? String(contentsOf: rootPath, encoding: .utf8) else { return [:] }

        var result: [String: String] = [:]
        let pattern = #"id="(Ep(\d+)-[^"]+)""#
        guard let regex = try? NSRegularExpression(pattern: pattern) else { return [:] }
        let nsContent = content as NSString

        regex.enumerateMatches(in: content, range: NSRange(location: 0, length: nsContent.length)) { match, _, _ in
            guard let match else { return }
            let compositionId = nsContent.substring(with: match.range(at: 1))
            let numStr = nsContent.substring(with: match.range(at: 2))
            result["ep\(numStr)"] = compositionId
        }
        return result
    }
}
