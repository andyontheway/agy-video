import SwiftUI
import UniformTypeIdentifiers

// MARK: - Helper Models for Timeline Tracks

private struct SubtitlePhraseClip: Identifiable {
    let id: Int
    let wordRange: Range<Int>
    let text: String
    let start: Double
    let end: Double
}

private enum InspectorTab: String, CaseIterable, Identifiable {
    case content = "Clip & Ảnh"
    case layout = "Vị trí UI"
    case export = "Audio & Render"
    var id: String { rawValue }
}

// MARK: - Main NLE Timeline Editor Workspace

struct TimelineEditorView: View {
    @EnvironmentObject var project: StudioProject
    @EnvironmentObject var pipeline: PipelineService
    @StateObject private var audioPlayer = AudioPreviewPlayer()

    @State private var selectedSceneIndex: Int = 0
    @State private var playheadTime: Double = 0
    @State private var pixelsPerSecond: CGFloat = 34
    @State private var showSafeZones: Bool = true
    @State private var inspectorTab: InspectorTab = .content
    @State private var outputFileName: String = ""
    @State private var activeAssetPicker: AssetPickerBinding?

    // Drag states
    @State private var draggingSceneIndex: Int?
    @State private var trimBaseDuration: Double?
    @State private var draggingSubtitleStart: Double?
    @State private var playbackTimer: Timer?
    @State private var isPlayingTimeline: Bool = false

    private var sceneSpans: [(start: Double, end: Double)] {
        let trSec = Double(project.draft.transitionFrames) / Double(max(1, project.draft.fps))
        var cursor: Double = 0
        var spans: [(Double, Double)] = []
        for (i, s) in project.draft.scenes.enumerated() {
            let start = i == 0 ? 0 : max(0, cursor - trSec)
            let end = start + s.estimatedDurationSec
            spans.append((start, end))
            cursor = end
        }
        return spans
    }

    private var totalTimelineSeconds: Double {
        max(project.draft.totalEstimatedSeconds, sceneSpans.last?.end ?? 5.0)
    }

    private var activePlayheadSceneIndex: Int {
        for (i, span) in sceneSpans.enumerated() {
            if playheadTime >= span.start && playheadTime <= span.end {
                return i
            }
        }
        return min(max(0, selectedSceneIndex), max(0, project.draft.scenes.count - 1))
    }

    private var selectedSceneLocalTime: Double {
        let idx = min(max(0, selectedSceneIndex), max(0, sceneSpans.count - 1))
        guard !sceneSpans.isEmpty else { return 0 }
        return max(0, playheadTime - sceneSpans[idx].start)
    }

    private var subtitlePhrases: [SubtitlePhraseClip] {
        let words = project.previewSubtitleWords
        guard !words.isEmpty else { return [] }
        var phrases: [SubtitlePhraseClip] = []
        var i = 0
        while i < words.count {
            let endIdx = min(words.count, i + 4)
            let text = words[i..<endIdx].map(\.word).joined(separator: " ")
            phrases.append(SubtitlePhraseClip(
                id: i,
                wordRange: i..<endIdx,
                text: text,
                start: words[i].start,
                end: max(words[i].start + 0.35, words[endIdx - 1].end)
            ))
            i = endIdx
        }
        return phrases
    }

    var body: some View {
        VSplitView {
            // ── Top: Interactive Stage Canvas + Right Inspector ───
            HSplitView {
                stageSection
                    .frame(minWidth: 420)
                inspectorSection
                    .frame(minWidth: 340, idealWidth: 400, maxWidth: 480)
            }
            .frame(minHeight: 340)

            // ── Bottom: Multi-Track NLE Timeline ─────────────────
            timelineSection
                .frame(minHeight: 240, idealHeight: 290)
        }
        .onAppear {
            clampSelection()
            audioPlayer.load(url: project.studioAudioURL)
            project.reloadSubtitlesPreview()
        }
        .onChange(of: project.draft.scenes.count) { clampSelection() }
        .onDisappear { stopPlayback() }
        .sheet(item: $activeAssetPicker) { target in
            AssetLibrarySheet(title: target.title, onSelect: target.onSelect)
                .environmentObject(project)
        }
    }

    // MARK: - Top Left: Interactive Stage

    private var stageSection: some View {
        VStack(spacing: 0) {
            HStack(spacing: 10) {
                Label("Stage WYSIWYG (Kéo thả trực tiếp lên khung hình)", systemImage: "viewfinder")
                    .font(.caption.weight(.semibold))
                    .foregroundColor(.secondary)
                Spacer()
                Toggle("Safe Zone", isOn: $showSafeZones)
                    .toggleStyle(.switch)
                    .controlSize(.mini)
                    .font(.caption)

                Button("Reset vị trí") {
                    guard selectedSceneIndex < project.draft.scenes.count else { return }
                    project.draft.scenes[selectedSceneIndex].contentOffsetX = 0
                    project.draft.scenes[selectedSceneIndex].contentOffsetY = 0
                    project.draft.scenes[selectedSceneIndex].mediaOffsetX = 0
                    project.draft.scenes[selectedSceneIndex].mediaOffsetY = 0
                    project.draft.scenes[selectedSceneIndex].mediaScale = 1.0
                    project.draft.scenes[selectedSceneIndex].textScale = 1.0
                }
                .controlSize(.mini)
                .disabled(project.draft.scenes.isEmpty)
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 8)

            Divider()

            TimelineCanvasPreview(
                selectedSceneIndex: $selectedSceneIndex,
                currentTime: playheadTime,
                sceneLocalTime: selectedSceneLocalTime,
                showSafeZones: showSafeZones
            )
        }
    }

    // MARK: - Top Right: Clip Inspector & Quick Render

    private var inspectorSection: some View {
        VStack(spacing: 0) {
            HStack {
                Picker("", selection: $inspectorTab) {
                    ForEach(InspectorTab.allCases) { t in
                        Text(t.rawValue).tag(t)
                    }
                }
                .pickerStyle(.segmented)
                .labelsHidden()
            }
            .padding(10)

            Divider()

            ScrollView {
                VStack(alignment: .leading, spacing: 14) {
                    if selectedSceneIndex < project.draft.scenes.count {
                        switch inspectorTab {
                        case .content:
                            clipContentInspector
                        case .layout:
                            clipLayoutInspector
                        case .export:
                            renderAndAudioInspector
                        }
                    } else {
                        Text("Chọn một clip trên Timeline để chỉnh sửa.")
                            .font(.caption).foregroundColor(.secondary)
                    }
                }
                .padding(16)
            }
        }
    }

    private var clipContentInspector: some View {
        let binding = $project.draft.scenes[selectedSceneIndex]
        let scene = project.draft.scenes[selectedSceneIndex]

        return VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("CLIP #\(selectedSceneIndex + 1)")
                    .font(.caption.monospaced().bold())
                    .padding(.horizontal, 6).padding(.vertical, 2)
                    .background(Color.orange.opacity(0.2)).cornerRadius(4)
                Picker("", selection: binding.template) {
                    ForEach(DraftTemplateType.allCases) { t in
                        Text(t.displayName).tag(t)
                    }
                }
                .labelsHidden()
            }

            HStack(spacing: 8) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Kicker").font(.caption2).foregroundColor(.secondary)
                    TextField("Kicker", text: binding.kicker).textFieldStyle(.roundedBorder).font(.caption)
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text("Thời lượng (s)").font(.caption2).foregroundColor(.secondary)
                    TextField("0", value: binding.customDurationSec, format: .number)
                        .textFieldStyle(.roundedBorder).font(.caption.monospaced()).frame(width: 68)
                }
            }

            HStack(spacing: 8) {
                VStack(alignment: .leading, spacing: 3) {
                    Text("Giọng đọc").font(.caption2).foregroundColor(.secondary)
                    Picker("", selection: binding.voiceOverride) {
                        Text("Mặc định").tag(TtsVoice?.none)
                        ForEach(TtsVoice.allCases) { v in
                            Text(v.displayName).tag(TtsVoice?.some(v))
                        }
                    }
                    .labelsHidden()
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text("SFX").font(.caption2).foregroundColor(.secondary)
                    Picker("", selection: binding.sfx) {
                        ForEach(SfxOption.allCases) { s in
                            Text(s.rawValue).tag(s)
                        }
                    }
                    .labelsHidden()
                }
            }

            VStack(alignment: .leading, spacing: 3) {
                Text("Lời đọc (Voiceover)").font(.caption2).foregroundColor(.secondary)
                TextEditor(text: binding.voiceover)
                    .font(.system(size: 11))
                    .frame(minHeight: 54, maxHeight: 84)
                    .padding(4)
                    .background(Color(nsColor: .textBackgroundColor).opacity(0.45))
                    .cornerRadius(6)
            }

            // Scene Media Picker
            HStack(spacing: 8) {
                if !scene.mediaSrc.isEmpty,
                   let asset = project.libraryAssets.first(where: { $0.id == scene.mediaSrc }) {
                    AssetThumbnailView(fileURL: asset.fileURL, size: 32)
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text("Hình minh hoạ").font(.caption2).foregroundColor(.secondary)
                    TextField("images/icon_ai.svg", text: binding.mediaSrc)
                        .textFieldStyle(.roundedBorder).font(.caption.monospaced())
                }
                Button("Thư viện...") {
                    activeAssetPicker = AssetPickerBinding(title: "Chọn hình cho Clip #\(selectedSceneIndex + 1)") { chosen in
                        project.draft.scenes[selectedSceneIndex].mediaSrc = chosen
                    }
                }
                .controlSize(.small)
            }

            // Quick primary text edit depending on template
            switch scene.template {
            case .hookTitle:
                VStack(alignment: .leading, spacing: 4) {
                    Text("Tiêu đề Hook").font(.caption2).foregroundColor(.secondary)
                    TextField("Tiêu đề", text: binding.hookTitle).textFieldStyle(.roundedBorder).font(.caption)
                    Text("Từ highlight (dấu phẩy)").font(.caption2).foregroundColor(.secondary)
                    TextField("Highlight", text: binding.highlightWordsText).textFieldStyle(.roundedBorder).font(.caption)
                }
            case .barChart:
                VStack(alignment: .leading, spacing: 4) {
                    Text("Tiêu đề biểu đồ").font(.caption2).foregroundColor(.secondary)
                    TextField("Chart title", text: binding.chartTitle).textFieldStyle(.roundedBorder).font(.caption)
                }
            case .bulletList:
                VStack(alignment: .leading, spacing: 4) {
                    Text("Tiêu đề danh sách").font(.caption2).foregroundColor(.secondary)
                    TextField("List title", text: binding.listTitle).textFieldStyle(.roundedBorder).font(.caption)
                }
            case .comparisonSplit:
                HStack(spacing: 8) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Cột Trái").font(.caption2).foregroundColor(.secondary)
                        TextField("Trái", text: binding.leftLabel).textFieldStyle(.roundedBorder).font(.caption)
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Cột Phải").font(.caption2).foregroundColor(.secondary)
                        TextField("Phải", text: binding.rightLabel).textFieldStyle(.roundedBorder).font(.caption)
                    }
                }
            case .outroCta:
                VStack(alignment: .leading, spacing: 4) {
                    Text("Câu CTA").font(.caption2).foregroundColor(.secondary)
                    TextField("CTA", text: binding.ctaText).textFieldStyle(.roundedBorder).font(.caption)
                }
            case .promptTerminal:
                VStack(alignment: .leading, spacing: 4) {
                    Text("Tiêu đề Terminal").font(.caption2).foregroundColor(.secondary)
                    TextField("Window Title", text: binding.windowTitle).textFieldStyle(.roundedBorder).font(.caption)
                }
            case .stepFlow:
                VStack(alignment: .leading, spacing: 4) {
                    Text("Tiêu đề Quy trình").font(.caption2).foregroundColor(.secondary)
                    TextField("Step Flow Title", text: binding.stepFlowTitle).textFieldStyle(.roundedBorder).font(.caption)
                }
            case .statHighlight:
                VStack(alignment: .leading, spacing: 4) {
                    Text("Nhãn KPI").font(.caption2).foregroundColor(.secondary)
                    TextField("Label", text: binding.statLabel).textFieldStyle(.roundedBorder).font(.caption)
                }
            case .codeDiff:
                VStack(alignment: .leading, spacing: 4) {
                    Text("Tiêu đề So sánh").font(.caption2).foregroundColor(.secondary)
                    TextField("Diff Title", text: binding.diffTitle).textFieldStyle(.roundedBorder).font(.caption)
                }
            case .diagramFlow:
                VStack(alignment: .leading, spacing: 4) {
                    Text("Tiêu đề Sơ đồ").font(.caption2).foregroundColor(.secondary)
                    TextField("Diagram Title", text: binding.diagramTitle).textFieldStyle(.roundedBorder).font(.caption)
                }
            case .pitchDeck:
                VStack(alignment: .leading, spacing: 4) {
                    Text("Tiêu đề Pitch Deck").font(.caption2).foregroundColor(.secondary)
                    TextField("Pitch Title", text: binding.diagramTitle).textFieldStyle(.roundedBorder).font(.caption)
                }
            }
        }
    }

    private var clipLayoutInspector: some View {
        let binding = $project.draft.scenes[selectedSceneIndex]
        let s = project.draft.scenes[selectedSceneIndex]

        return VStack(alignment: .leading, spacing: 12) {
            Text("Chỉnh trực tiếp bằng kéo thả trên khung hình bên trái hoặc tinh chỉnh số bên dưới:")
                .font(.caption2)
                .foregroundColor(.secondary)

            GroupBox("Khối Nội Dung (Text / Card)") {
                VStack(spacing: 8) {
                    sliderRow("Vị trí X", value: binding.contentOffsetX, range: -300...300, unit: "px", display: "\(Int(s.contentOffsetX))")
                    sliderRow("Vị trí Y", value: binding.contentOffsetY, range: -450...450, unit: "px", display: "\(Int(s.contentOffsetY))")
                    sliderRow("Thu phóng", value: binding.textScale, range: 0.6...1.5, unit: "x", display: String(format: "%.2fx", s.textScale))
                }
                .padding(6)
            }

            GroupBox("Hình ảnh / Icon Card") {
                VStack(spacing: 8) {
                    sliderRow("Ảnh X", value: binding.mediaOffsetX, range: -300...300, unit: "px", display: "\(Int(s.mediaOffsetX))")
                    sliderRow("Ảnh Y", value: binding.mediaOffsetY, range: -450...450, unit: "px", display: "\(Int(s.mediaOffsetY))")
                    sliderRow("Cỡ Ảnh", value: binding.mediaScale, range: 0.5...2.0, unit: "x", display: String(format: "%.2fx", s.mediaScale))
                }
                .padding(6)
            }

            GroupBox("Phụ đề & Hiệu ứng") {
                VStack(alignment: .leading, spacing: 8) {
                    Toggle("Hiện phụ đề trên Stage & Video", isOn: $project.draft.subtitlesEnabled)
                        .font(.caption)
                    HStack {
                        Text("Vị trí đáy phụ đề: \(project.draft.safeBottomPx)px")
                            .font(.caption2)
                            .foregroundColor(.secondary)
                        Slider(
                            value: Binding(
                                get: { Double(project.draft.safeBottomPx) },
                                set: { project.draft.safeBottomPx = Int($0) }
                            ),
                            in: 60...850,
                            step: 10
                        )
                    }
                    Toggle("Sakura VFX", isOn: $project.draft.sakuraEnabled)
                        .font(.caption)
                }
                .padding(6)
            }
        }
    }

    private var renderAndAudioInspector: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 6) {
                Text("File xuất:").font(.caption).foregroundColor(.secondary)
                TextField("NeuralSignal_\(project.draft.episodeId).mp4", text: $outputFileName)
                    .font(.caption.monospaced())
                    .textFieldStyle(.roundedBorder)
            }

            Button(action: {
                let name = outputFileName.isEmpty ? "NeuralSignal_\(project.draft.episodeId).mp4" : outputFileName
                Task {
                    await pipeline.generateVoiceoverFromDraft()
                    audioPlayer.load(url: project.studioAudioURL)
                    if project.applyDraftToStudio(switchMode: false) {
                        await pipeline.renderStudioVideo(outputFileName: name)
                    }
                }
            }) {
                HStack {
                    if project.isBusy { ProgressView().controlSize(.small) }
                    Text("▶ Tạo Audio + Phụ đề + Render MP4")
                }
                .frame(maxWidth: .infinity, minHeight: 34)
            }
            .buttonStyle(.borderedProminent).tint(.orange)
            .disabled(project.isBusy || project.draft.scenes.isEmpty)

            HStack(spacing: 8) {
                Button("1. Voiceover") {
                    Task {
                        await pipeline.generateVoiceoverFromDraft()
                        audioPlayer.load(url: project.studioAudioURL)
                    }
                }
                .disabled(project.isBusy)
                Button("2. Phụ đề") {
                    Task { await pipeline.generateSubtitlesWithWhisper() }
                }
                .disabled(project.isBusy || project.stagedAudioName == nil)
                Button("3. Render") {
                    let name = outputFileName.isEmpty ? "NeuralSignal_\(project.draft.episodeId).mp4" : outputFileName
                    if project.applyDraftToStudio(switchMode: false) {
                        Task { await pipeline.renderStudioVideo(outputFileName: name) }
                    }
                }
                .disabled(project.isBusy)
            }
            .controlSize(.small)

            if project.isBusy {
                ProgressView(value: project.renderProgress).progressViewStyle(.linear)
            }

            HStack(spacing: 10) {
                Button("Mở thư mục") { project.openOutputFolder() }
                if project.outputPath != nil {
                    Button("Mở file MP4") { project.openOutput() }
                        .buttonStyle(.borderedProminent).tint(.blue)
                }
            }
            .controlSize(.small)

            if !project.logs.isEmpty {
                Divider()
                Text("Log gần nhất:")
                    .font(.caption2).foregroundColor(.secondary)
                ForEach(project.logs.suffix(6)) { log in
                    Text(log.message)
                        .font(.system(size: 10, design: .monospaced))
                        .foregroundColor(log.isError ? .red : .secondary)
                        .lineLimit(2)
                }
            }
        }
    }

    // MARK: - Bottom: Multi-Track Drag-and-Drop Timeline

    private var timelineSection: some View {
        VStack(spacing: 0) {
            // Transport & Clip Tools Toolbar
            HStack(spacing: 12) {
                HStack(spacing: 6) {
                    Button(action: { seekPlayhead(to: 0) }) {
                        Image(systemName: "backward.end.fill")
                    }
                    .buttonStyle(.borderless)

                    Button(action: togglePlayback) {
                        Image(systemName: isPlayingTimeline ? "pause.circle.fill" : "play.circle.fill")
                            .font(.title2)
                            .foregroundColor(.orange)
                    }
                    .buttonStyle(.borderless)
                    .keyboardShortcut(.space, modifiers: [])

                    Button(action: stopPlayback) {
                        Image(systemName: "stop.fill")
                    }
                    .buttonStyle(.borderless)
                }

                Text(String(format: "%@ / %@", formatClock(playheadTime), formatClock(totalTimelineSeconds)))
                    .font(.system(size: 12, weight: .semibold, design: .monospaced))
                    .padding(.horizontal, 8)
                    .padding(.vertical, 3)
                    .background(Color.black.opacity(0.35))
                    .cornerRadius(4)

                Text("Frame \(Int(playheadTime * Double(project.draft.fps))) @ \(project.draft.fps)fps")
                    .font(.caption.monospaced())
                    .foregroundColor(.secondary)

                Divider().frame(height: 16)

                Button(action: splitAtPlayhead) {
                    Label("Cắt Clip", systemImage: "scissors")
                }
                .controlSize(.small)
                .disabled(project.draft.scenes.isEmpty)

                Menu {
                    ForEach(DraftTemplateType.allCases) { tpl in
                        Button(tpl.displayName) {
                            let newScene = NewVideoDraft.newScene(template: tpl, index: project.draft.scenes.count + 1)
                            project.draft.scenes.append(newScene)
                            selectedSceneIndex = project.draft.scenes.count - 1
                        }
                    }
                } label: {
                    Label("Thêm Clip", systemImage: "plus.rectangle.on.rectangle")
                }
                .menuStyle(.borderedButton)
                .controlSize(.small)

                Button(action: duplicateSelectedScene) {
                    Label("Nhân đôi", systemImage: "plus.square.on.square")
                }
                .controlSize(.small)
                .disabled(project.draft.scenes.isEmpty)

                Button(action: deleteSelectedScene) {
                    Image(systemName: "trash").foregroundColor(.red.opacity(0.85))
                }
                .buttonStyle(.borderless)
                .disabled(project.draft.scenes.count <= 1)

                Spacer()

                HStack(spacing: 6) {
                    Image(systemName: "minus.magnifyingglass").font(.caption2).foregroundColor(.secondary)
                    Slider(value: $pixelsPerSecond, in: 18...72)
                        .frame(width: 90)
                    Image(systemName: "plus.magnifyingglass").font(.caption2).foregroundColor(.secondary)
                }
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 7)
            .background(Color.black.opacity(0.25))

            Divider()

            // Tracks Container (Pinned Track Headers + Horizontal Scrollable Lanes)
            HStack(spacing: 0) {
                trackHeadersColumn
                Divider()
                timelineLanesScrollArea
            }
        }
    }

    private var trackHeadersColumn: some View {
        VStack(spacing: 0) {
            Text("TIMECODE")
                .font(.system(size: 9, weight: .bold, design: .monospaced))
                .foregroundColor(.secondary)
                .frame(width: 112, height: 24)
                .background(Color.black.opacity(0.2))
            Divider()
            trackHeaderCell(tag: "V1", title: "SCENES", icon: "film", color: .orange, height: 64)
            Divider()
            trackHeaderCell(tag: "A1", title: "VOICEOVER", icon: "waveform", color: .green, height: 46)
            Divider()
            trackHeaderCell(tag: "T1", title: "SUBTITLES", icon: "captions.bubble", color: .teal, height: 40)
            Divider()
            trackHeaderCell(tag: "FX", title: "SFX CUES", icon: "speaker.wave.2", color: .purple, height: 32)
            Spacer(minLength: 0)
        }
        .frame(width: 112)
        .background(Color(nsColor: .controlBackgroundColor).opacity(0.45))
    }

    private func trackHeaderCell(tag: String, title: String, icon: String, color: Color, height: CGFloat) -> some View {
        HStack(spacing: 6) {
            Text(tag)
                .font(.system(size: 10, weight: .bold, design: .monospaced))
                .foregroundColor(.black)
                .padding(.horizontal, 4)
                .padding(.vertical, 2)
                .background(color)
                .cornerRadius(3)
            VStack(alignment: .leading, spacing: 1) {
                Text(title).font(.system(size: 10, weight: .semibold))
                Image(systemName: icon).font(.system(size: 9)).foregroundColor(.secondary)
            }
            Spacer()
        }
        .padding(.horizontal, 8)
        .frame(height: height)
    }

    private var timelineLanesScrollArea: some View {
        let totalW = max(680, CGFloat(totalTimelineSeconds + 2.0) * pixelsPerSecond)

        return ScrollView(.horizontal) {
            ZStack(alignment: .topLeading) {
                VStack(alignment: .leading, spacing: 0) {
                    // Time Ruler (click/drag to scrub playhead)
                    timeRulerView(width: totalW)
                    Divider()
                    // Track V1: Scene Clips (reorder + trim edge!)
                    scenesTrackView(width: totalW)
                    Divider()
                    // Track A1: Voiceover Waveform
                    audioTrackView(width: totalW)
                    Divider()
                    // Track T1: Draggable Subtitle Phrase Clips
                    subtitlesTrackView(width: totalW)
                    Divider()
                    // Track FX: SFX Markers
                    sfxTrackView(width: totalW)
                    Spacer(minLength: 0)
                }
                .frame(width: totalW, alignment: .leading)

                // Playhead Needle
                let px = CGFloat(playheadTime) * pixelsPerSecond
                ZStack(alignment: .top) {
                    Rectangle()
                        .fill(Color.orange)
                        .frame(width: 1.5, height: 220)
                    Image(systemName: "arrowtriangle.down.fill")
                        .font(.system(size: 10))
                        .foregroundColor(.orange)
                        .offset(y: -2)
                }
                .offset(x: px - 5)
                .allowsHitTesting(false)
            }
        }
    }

    private func timeRulerView(width: CGFloat) -> some View {
        let maxSec = Int(ceil(totalTimelineSeconds)) + 2
        let step = pixelsPerSecond < 26 ? 5 : 2

        return ZStack(alignment: .leading) {
            Color.black.opacity(0.22)
            ForEach(Array(stride(from: 0, through: maxSec, by: step)), id: \.self) { sec in
                VStack(alignment: .leading, spacing: 1) {
                    Text(String(format: "%ds", sec))
                        .font(.system(size: 9, design: .monospaced))
                        .foregroundColor(.secondary)
                    Rectangle()
                        .fill(Color.white.opacity(0.25))
                        .frame(width: 1, height: 6)
                }
                .offset(x: CGFloat(sec) * pixelsPerSecond)
            }
        }
        .frame(width: width, height: 24)
        .contentShape(Rectangle())
        .gesture(
            DragGesture(minimumDistance: 0)
                .onChanged { val in
                    let t = max(0, min(totalTimelineSeconds, Double(val.location.x / pixelsPerSecond)))
                    seekPlayhead(to: t)
                }
        )
    }

    private func scenesTrackView(width: CGFloat) -> some View {
        HStack(spacing: 2) {
            ForEach(Array(project.draft.scenes.enumerated()), id: \.element.id) { idx, scene in
                let dur = scene.estimatedDurationSec
                let clipW = max(48, CGFloat(dur) * pixelsPerSecond - 2)
                let isSelected = idx == selectedSceneIndex

                ZStack(alignment: .trailing) {
                    // Main Clip Body
                    HStack(spacing: 6) {
                        VStack(alignment: .leading, spacing: 2) {
                            HStack(spacing: 4) {
                                Text("#\(idx + 1) \(scene.template.rawValue)")
                                    .font(.system(size: 10, weight: .bold, design: .monospaced))
                                    .lineLimit(1)
                                Spacer(minLength: 0)
                                Text(String(format: "%.1fs", dur))
                                    .font(.system(size: 9, design: .monospaced))
                                    .foregroundColor(.white.opacity(0.8))
                            }
                            Text(scene.voiceover)
                                .font(.system(size: 10))
                                .foregroundColor(.white.opacity(0.85))
                                .lineLimit(2)
                        }
                        Spacer(minLength: 4)
                    }
                    .padding(.horizontal, 8)
                    .padding(.vertical, 6)
                    .frame(width: clipW, height: 56, alignment: .leading)
                    .background(clipColor(for: scene.template).opacity(isSelected ? 0.55 : 0.32))
                    .overlay(
                        RoundedRectangle(cornerRadius: 6)
                            .stroke(isSelected ? Color.orange : Color.white.opacity(0.22), lineWidth: isSelected ? 2 : 1)
                    )
                    .cornerRadius(6)
                    .onTapGesture {
                        selectedSceneIndex = idx
                        if idx < sceneSpans.count {
                            seekPlayhead(to: sceneSpans[idx].start + 0.05)
                        }
                    }
                    .onDrag {
                        draggingSceneIndex = idx
                        return NSItemProvider(object: String(idx) as NSString)
                    }
                    .onDrop(of: [.text], delegate: SceneReorderDropDelegate(
                        targetIndex: idx,
                        draggingIndex: $draggingSceneIndex,
                        selectedIndex: $selectedSceneIndex,
                        scenes: $project.draft.scenes
                    ))

                    // Right-Edge Trim / Resize Handle
                    Rectangle()
                        .fill(Color.white.opacity(isSelected ? 0.8 : 0.35))
                        .frame(width: 6, height: 34)
                        .cornerRadius(2)
                        .padding(.trailing, 3)
                        .onHover { inside in
                            if inside { NSCursor.resizeLeftRight.push() } else { NSCursor.pop() }
                        }
                        .gesture(
                            DragGesture()
                                .onChanged { val in
                                    if trimBaseDuration == nil {
                                        trimBaseDuration = scene.estimatedDurationSec
                                        selectedSceneIndex = idx
                                    }
                                    guard let base = trimBaseDuration else { return }
                                    let deltaSec = Double(val.translation.width / pixelsPerSecond)
                                    let nextDur = max(1.5, ((base + deltaSec) * 10).rounded() / 10.0)
                                    project.draft.scenes[idx].customDurationSec = nextDur
                                }
                                .onEnded { _ in trimBaseDuration = nil }
                        )
                }
            }
            Spacer(minLength: 0)
        }
        .padding(.vertical, 4)
        .frame(width: width, height: 64, alignment: .leading)
    }

    private func audioTrackView(width: CGFloat) -> some View {
        let hasAudio = FileManager.default.fileExists(atPath: project.studioAudioURL.path)
        let audioDur = max(0, project.stagedAudioDurationSec ?? audioPlayer.duration)
        let audioW = audioDur > 0 ? CGFloat(audioDur) * pixelsPerSecond : width * 0.6

        return ZStack(alignment: .leading) {
            Color.black.opacity(0.15)
            if hasAudio {
                HStack(spacing: 2) {
                    ForEach(0..<max(8, Int(audioW / 5)), id: \.self) { i in
                        let barH = CGFloat(8 + ((i * 19 + 7) % 24))
                        RoundedRectangle(cornerRadius: 1)
                            .fill(Color.green.opacity(0.65))
                            .frame(width: 2.5, height: barH)
                    }
                }
                .padding(.horizontal, 6)
                .frame(width: audioW, height: 36, alignment: .leading)
                .background(Color.green.opacity(0.16))
                .overlay(
                    RoundedRectangle(cornerRadius: 5).stroke(Color.green.opacity(0.55), lineWidth: 1)
                )
                .cornerRadius(5)
                .overlay(
                    Text("voiceover.mp3 (\(String(format: "%.1fs", audioDur)))")
                        .font(.system(size: 10, weight: .semibold, design: .monospaced))
                        .foregroundColor(.white)
                        .padding(.horizontal, 8),
                    alignment: .topLeading
                )
            } else {
                Text("Chưa có voiceover.mp3 — Bấm '1. Voiceover' ở tab Audio & Render")
                    .font(.caption2)
                    .foregroundColor(.secondary)
                    .padding(.leading, 10)
            }
        }
        .frame(width: width, height: 46, alignment: .leading)
    }

    private func subtitlesTrackView(width: CGFloat) -> some View {
        ZStack(alignment: .leading) {
            Color.black.opacity(0.1)
            if subtitlePhrases.isEmpty {
                Text("Chưa có phụ đề — Bấm '2. Phụ đề' để sinh phụ đề kéo thả theo timeline")
                    .font(.caption2)
                    .foregroundColor(.secondary)
                    .padding(.leading, 10)
            } else {
                ForEach(subtitlePhrases) { phrase in
                    let w = max(24, CGFloat(phrase.end - phrase.start) * pixelsPerSecond - 2)
                    let x = CGFloat(phrase.start) * pixelsPerSecond
                    Text(phrase.text)
                        .font(.system(size: 10, weight: .medium))
                        .lineLimit(1)
                        .padding(.horizontal, 5)
                        .frame(width: w, height: 28, alignment: .leading)
                        .background(Color.teal.opacity(0.32))
                        .overlay(
                            RoundedRectangle(cornerRadius: 4).stroke(Color.teal.opacity(0.75), lineWidth: 1)
                        )
                        .cornerRadius(4)
                        .offset(x: x)
                        .help("Kéo trái/phải để dịch thời gian phụ đề")
                        .gesture(
                            DragGesture()
                                .onChanged { _ in
                                    if draggingSubtitleStart == nil {
                                        draggingSubtitleStart = phrase.start
                                    }
                                }
                                .onEnded { val in
                                    let deltaSec = Double(val.translation.width / pixelsPerSecond)
                                    if abs(deltaSec) >= 0.08 {
                                        project.shiftSubtitleWords(range: phrase.wordRange, deltaSec: deltaSec)
                                    }
                                    draggingSubtitleStart = nil
                                }
                        )
                }
            }
        }
        .frame(width: width, height: 40, alignment: .leading)
    }

    private func sfxTrackView(width: CGFloat) -> some View {
        ZStack(alignment: .leading) {
            Color.black.opacity(0.12)
            ForEach(Array(project.draft.scenes.enumerated()), id: \.element.id) { idx, scene in
                if idx < sceneSpans.count {
                    let x = CGFloat(sceneSpans[idx].start) * pixelsPerSecond
                    Menu {
                        ForEach(SfxOption.allCases) { opt in
                            Button(opt.rawValue) {
                                project.draft.scenes[idx].sfx = opt
                            }
                        }
                    } label: {
                        Text(scene.sfx == .none ? "no sfx" : "♪ \(scene.sfx.rawValue)")
                            .font(.system(size: 9, weight: .semibold, design: .monospaced))
                            .padding(.horizontal, 6)
                            .padding(.vertical, 3)
                            .background(Color.purple.opacity(scene.sfx == .none ? 0.15 : 0.45))
                            .cornerRadius(4)
                    }
                    .menuStyle(.borderlessButton)
                    .offset(x: x + 2)
                }
            }
        }
        .frame(width: width, height: 32, alignment: .leading)
    }

    // MARK: - Transport & Editing Actions

    private func togglePlayback() {
        if isPlayingTimeline {
            pausePlayback()
        } else {
            startPlayback()
        }
    }

    private func startPlayback() {
        if playheadTime >= totalTimelineSeconds - 0.05 {
            playheadTime = 0
        }
        isPlayingTimeline = true
        if FileManager.default.fileExists(atPath: project.studioAudioURL.path) {
            audioPlayer.play(from: playheadTime, url: project.studioAudioURL)
        }
        playbackTimer?.invalidate()
        playbackTimer = Timer.scheduledTimer(withTimeInterval: 1.0 / 30.0, repeats: true) { _ in
            Task { @MainActor in
                if audioPlayer.isPlaying {
                    playheadTime = audioPlayer.currentTime
                } else {
                    playheadTime += 1.0 / 30.0
                }
                selectedSceneIndex = activePlayheadSceneIndex
                if playheadTime >= totalTimelineSeconds {
                    stopPlayback()
                }
            }
        }
    }

    private func pausePlayback() {
        isPlayingTimeline = false
        playbackTimer?.invalidate()
        playbackTimer = nil
        if audioPlayer.isPlaying {
            audioPlayer.togglePlayPause(url: project.studioAudioURL)
        }
    }

    private func stopPlayback() {
        pausePlayback()
        audioPlayer.stop()
        playheadTime = 0
        selectedSceneIndex = 0
    }

    private func seekPlayhead(to sec: Double) {
        playheadTime = max(0, min(totalTimelineSeconds, sec))
        if audioPlayer.loadedURL != nil {
            audioPlayer.seek(to: playheadTime)
        }
        selectedSceneIndex = activePlayheadSceneIndex
    }

    private func splitAtPlayhead() {
        let idx = activePlayheadSceneIndex
        guard idx < sceneSpans.count else { return }
        let local = playheadTime - sceneSpans[idx].start
        project.splitDraftScene(at: idx, localSec: local)
    }

    private func duplicateSelectedScene() {
        guard selectedSceneIndex < project.draft.scenes.count else { return }
        var copy = project.draft.scenes[selectedSceneIndex]
        copy = DraftScene(
            sceneId: "\(copy.sceneId)_copy",
            template: copy.template,
            sectionLabel: copy.sectionLabel,
            kicker: copy.kicker,
            voiceover: copy.voiceover,
            onScreenText: copy.onScreenText,
            mediaSrc: copy.mediaSrc,
            sfx: copy.sfx,
            voiceOverride: copy.voiceOverride,
            customDurationSec: copy.customDurationSec,
            contentOffsetX: copy.contentOffsetX,
            contentOffsetY: copy.contentOffsetY,
            mediaOffsetX: copy.mediaOffsetX,
            mediaOffsetY: copy.mediaOffsetY,
            mediaScale: copy.mediaScale,
            textScale: copy.textScale,
            hookTitle: copy.hookTitle,
            highlightWordsText: copy.highlightWordsText,
            chartTitle: copy.chartTitle,
            chartMaxValue: copy.chartMaxValue,
            bars: copy.bars,
            listTitle: copy.listTitle,
            bullets: copy.bullets,
            leftLabel: copy.leftLabel,
            leftImageSrc: copy.leftImageSrc,
            leftSpecs: copy.leftSpecs,
            rightLabel: copy.rightLabel,
            rightImageSrc: copy.rightImageSrc,
            rightSpecs: copy.rightSpecs,
            winner: copy.winner,
            ctaText: copy.ctaText,
            ctaSubtext: copy.ctaSubtext,
            showLogo: copy.showLogo,
            episodeLabel: copy.episodeLabel
        )
        project.draft.scenes.insert(copy, at: selectedSceneIndex + 1)
        selectedSceneIndex += 1
    }

    private func deleteSelectedScene() {
        guard project.draft.scenes.count > 1,
              selectedSceneIndex < project.draft.scenes.count else { return }
        project.draft.scenes.remove(at: selectedSceneIndex)
        clampSelection()
    }

    private func clampSelection() {
        if project.draft.scenes.isEmpty {
            selectedSceneIndex = 0
        } else if selectedSceneIndex >= project.draft.scenes.count {
            selectedSceneIndex = project.draft.scenes.count - 1
        }
    }

    // MARK: - Formatting & Styles

    private func clipColor(for template: DraftTemplateType) -> Color {
        switch template {
        case .hookTitle: return .orange
        case .barChart: return .blue
        case .bulletList: return .green
        case .comparisonSplit: return .purple
        case .outroCta: return .pink
        case .promptTerminal: return .mint
        case .stepFlow: return .cyan
        case .statHighlight: return .yellow
        case .codeDiff: return .indigo
        case .diagramFlow: return .teal
        case .pitchDeck: return .yellow
        }
    }

    private func sliderRow(_ title: String, value: Binding<Double>, range: ClosedRange<Double>, unit: String, display: String) -> some View {
        HStack(spacing: 8) {
            Text(title).font(.caption2).foregroundColor(.secondary).frame(width: 60, alignment: .leading)
            Slider(value: value, in: range)
            Text(display).font(.caption2.monospaced()).frame(width: 46, alignment: .trailing)
        }
    }

    private func formatClock(_ sec: Double) -> String {
        let mins = Int(sec) / 60
        let rem = sec - Double(mins * 60)
        return String(format: "%02d:%04.1f", mins, rem)
    }
}

// MARK: - Drag & Drop Reorder Delegate for V1 Scenes

private struct SceneReorderDropDelegate: DropDelegate {
    let targetIndex: Int
    @Binding var draggingIndex: Int?
    @Binding var selectedIndex: Int
    @Binding var scenes: [DraftScene]

    func dropEntered(info: DropInfo) {
        guard let from = draggingIndex, from != targetIndex,
              from >= 0, from < scenes.count,
              targetIndex >= 0, targetIndex < scenes.count else { return }
        withAnimation(.easeInOut(duration: 0.15)) {
            scenes.move(fromOffsets: IndexSet(integer: from), toOffset: targetIndex > from ? targetIndex + 1 : targetIndex)
            draggingIndex = targetIndex
            selectedIndex = targetIndex
        }
    }

    func performDrop(info: DropInfo) -> Bool {
        draggingIndex = nil
        return true
    }
}
