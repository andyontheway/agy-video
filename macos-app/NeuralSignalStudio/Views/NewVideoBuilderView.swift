import SwiftUI

struct AssetPickerBinding: Identifiable {
    let id = UUID()
    let title: String
    let onSelect: (String) -> Void
}

struct NewVideoBuilderView: View {
    @EnvironmentObject var project: StudioProject
    @EnvironmentObject var pipeline: PipelineService
    @State private var infoExpanded = true
    @State private var styleExpanded = true
    @State private var audioVfxExpanded = true
    @State private var scenesExpanded = true
    @State private var activeAssetPicker: AssetPickerBinding?

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            // ── Top Quick Toolbar ───────────────────────────────
            HStack(spacing: 8) {
                Button(action: { project.newDraftWithDefaults(starter: true) }) {
                    Label("Mẫu chuẩn", systemImage: "wand.and.stars")
                }
                Button(action: { project.newDraftWithDefaults(starter: false) }) {
                    Label("Tạo trắng", systemImage: "doc.badge.plus")
                }
                Button(action: { project.applyStyleAndMediaNow() }) {
                    Label("Tự làm đẹp", systemImage: "sparkles")
                }
                .buttonStyle(.bordered)
                .tint(.purple)
                .help("Tự áp Style Pack (Background + Graphic Effect) & gán icon cho scenes trống")
                Button(action: {
                    activeAssetPicker = AssetPickerBinding(title: "Thư viện Hình ảnh & Icon (\(project.libraryAssets.count))") { _ in }
                }) {
                    Label("Thư viện Ảnh (\(project.libraryAssets.count))", systemImage: "photo.stack")
                }
                Button(action: { project.importJSONDirectlyToBuilder() }) {
                    Label("Nạp JSON...", systemImage: "square.and.arrow.up")
                }
                Spacer()
                Button(action: { project.saveActiveStudioEpisode() }) {
                    Label("Lưu Tập", systemImage: "square.and.arrow.down.fill")
                }
                .buttonStyle(.borderedProminent)
                .tint(.green)
                Button(action: { project.exportDraftJSON() }) {
                    Label("Xuất file...", systemImage: "doc.text")
                }
                Button(action: { project.applyDraftToStudio(switchMode: true) }) {
                    Label("Đẩy sang JSON", systemImage: "arrow.right.circle.fill")
                }
                .buttonStyle(.borderedProminent)
                .tint(.blue)
            }
            .controlSize(.small)
            .padding(.horizontal, 18)
            .padding(.vertical, 12)

            Divider()

            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    basicInfoSection
                    themeSection
                    audioAndVfxSection
                    scenesSection
                }
                .padding(18)
            }
        }
        .onChange(of: project.draft.ttsVoice) {
            if project.lockVoiceProfile { project.syncLockedVoiceFromDraft() }
            project.refreshTtsCacheStatus()
        }
        .onChange(of: project.draft.voiceTone) {
            if project.lockVoiceProfile { project.syncLockedVoiceFromDraft() }
            project.refreshTtsCacheStatus()
        }
        .onChange(of: project.draft.voiceRatePercent) {
            if project.lockVoiceProfile { project.syncLockedVoiceFromDraft() }
            project.refreshTtsCacheStatus()
        }
        .sheet(item: $activeAssetPicker) { target in
            AssetLibrarySheet(title: target.title, onSelect: target.onSelect)
                .environmentObject(project)
        }
    }

    // MARK: - 1. Basic Info & Video Specs

    private var basicInfoSection: some View {
        GroupBox {
            DisclosureGroup(isExpanded: $infoExpanded) {
                VStack(alignment: .leading, spacing: 10) {
                    HStack(spacing: 10) {
                        labeledField("ID tập (slug)", text: $project.draft.episodeId)
                        VStack(alignment: .leading, spacing: 3) {
                            Text("Số tập").font(.caption2).foregroundColor(.secondary)
                            Stepper("\(project.draft.episodeNumber)", value: $project.draft.episodeNumber, in: 1...999)
                                .font(.caption.monospaced())
                        }
                        .frame(width: 110)
                    }

                    labeledField("Tiêu đề video", text: $project.draft.title)

                    HStack(spacing: 10) {
                        labeledField("Kênh", text: $project.draft.channel)
                        labeledField("Chủ đề / Tagline", text: $project.draft.subtitle)
                    }

                    Divider()

                    HStack(spacing: 12) {
                        VStack(alignment: .leading, spacing: 3) {
                            Text("Khung hình").font(.caption2).foregroundColor(.secondary)
                            Picker("", selection: $project.draft.aspectPreset) {
                                ForEach(AspectPreset.allCases) { p in
                                    Text(p.rawValue).tag(p)
                                }
                            }
                            .labelsHidden()
                        }

                        VStack(alignment: .leading, spacing: 3) {
                            Text("FPS").font(.caption2).foregroundColor(.secondary)
                            Picker("", selection: $project.draft.fps) {
                                Text("30 fps").tag(30)
                                Text("60 fps").tag(60)
                            }
                            .labelsHidden()
                            .frame(width: 85)
                        }

                        VStack(alignment: .leading, spacing: 3) {
                            Text("Chuyển cảnh: \(project.draft.transitionFrames)f").font(.caption2).foregroundColor(.secondary)
                            Stepper("", value: $project.draft.transitionFrames, in: 0...30, step: 2)
                                .labelsHidden()
                        }
                    }
                }
                .padding(.top, 8)
            } label: {
                Label("1. Thông tin & Định dạng Video", systemImage: "slider.horizontal.3")
                    .font(.subheadline.weight(.semibold))
            }
        }
    }

    // MARK: - 2. Theme, Animated Background & 10 Graphic Effects

    private var themeSection: some View {
        GroupBox {
            DisclosureGroup(isExpanded: $styleExpanded) {
                VStack(alignment: .leading, spacing: 12) {
                    // Ready-made 1-Click Style Packs
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Style Pack dựng sẵn (1-Chạm)")
                            .font(.caption2).foregroundColor(.secondary)
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 8) {
                                ForEach(StudioStylePack.allCases) { pack in
                                    let isActive = project.draft.bgPreset == pack.bgPreset
                                        && project.draft.surfaceEffect == pack.surfaceEffect
                                    Button(pack.displayName) {
                                        project.selectStylePack(pack)
                                    }
                                    .buttonStyle(.bordered)
                                    .tint(isActive ? .accentColor : .secondary)
                                    .controlSize(.small)
                                }
                            }
                        }
                    }

                    // Animated Background + Color Preset
                    HStack(spacing: 12) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Background Động (Remotion)")
                                .font(.caption2).foregroundColor(.secondary)
                            Picker("", selection: Binding(
                                get: { project.draft.bgPreset },
                                set: {
                                    project.draft.bgPreset = $0
                                    project.defaultBgPreset = $0
                                }
                            )) {
                                ForEach(BackgroundPreset.allCases) { bg in
                                    Text(bg.displayName).tag(bg)
                                }
                            }
                            .labelsHidden()
                        }

                        VStack(alignment: .leading, spacing: 4) {
                            Text("Preset màu")
                                .font(.caption2).foregroundColor(.secondary)
                            Picker("", selection: Binding(
                                get: { project.draft.themePreset },
                                set: {
                                    project.draft.applyThemePreset($0)
                                    project.defaultThemePreset = $0
                                }
                            )) {
                                ForEach(ThemePreset.allCases) { p in
                                    Text(p.rawValue).tag(p)
                                }
                            }
                            .labelsHidden()
                        }
                    }

                    // 10 Graphic Card Effects Grid
                    VStack(alignment: .leading, spacing: 6) {
                        Text("Hiệu ứng Thẻ / Card (10 Graphic Effects)")
                            .font(.caption2).foregroundColor(.secondary)
                        LazyVGrid(columns: [GridItem(.adaptive(minimum: 112), spacing: 6)], spacing: 6) {
                            ForEach(SurfaceEffectPreset.allCases) { eff in
                                let selected = project.draft.surfaceEffect == eff
                                Button(action: {
                                    project.draft.surfaceEffect = eff
                                    project.defaultSurfaceEffect = eff
                                }) {
                                    HStack(spacing: 4) {
                                        Text(eff.badge)
                                            .font(.system(size: 9, weight: .bold, design: .monospaced))
                                            .padding(.horizontal, 4)
                                            .padding(.vertical, 1)
                                            .background(selected ? Color.white.opacity(0.25) : Color.secondary.opacity(0.2))
                                            .cornerRadius(3)
                                        Text(eff.shortTitle)
                                            .font(.caption2.weight(selected ? .bold : .regular))
                                            .lineLimit(1)
                                        Spacer(minLength: 0)
                                    }
                                    .padding(.horizontal, 7)
                                    .padding(.vertical, 5)
                                    .frame(maxWidth: .infinity)
                                    .background(selected ? Color.accentColor.opacity(0.25) : Color.white.opacity(0.05))
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 6)
                                            .stroke(selected ? Color.accentColor : Color.white.opacity(0.12), lineWidth: selected ? 1.5 : 1)
                                    )
                                    .cornerRadius(6)
                                }
                                .buttonStyle(.plain)
                                .help(eff.displayName)
                            }
                        }
                    }

                    HStack(spacing: 14) {
                        colorSwatch("Nền", hex: $project.draft.backgroundHex)
                        colorSwatch("Card", hex: $project.draft.surfaceHex)
                        colorSwatch("Nhấn", hex: $project.draft.accentHex)
                        colorSwatch("Chữ", hex: $project.draft.inkHex)
                        Spacer()
                        Toggle("Nền sáng", isOn: $project.draft.modeIsLight)
                            .font(.caption)
                    }

                    Divider()

                    // Auto-Apply Toggles
                    HStack(spacing: 14) {
                        Toggle("Tự áp Style vào JSON khi nạp/dán", isOn: $project.autoApplyStyleOnJsonImport)
                            .font(.caption)
                        Toggle("Áp luôn bảng màu", isOn: $project.autoApplyPaletteOnJsonImport)
                            .font(.caption)
                        Toggle("Tự gán icon cho scene trống", isOn: $project.autoAssignMediaOnJsonImport)
                            .font(.caption)
                    }
                }
                .padding(.top, 8)
            } label: {
                HStack {
                    Label("2. Background Động & 10 Graphic Effects", systemImage: "sparkles.rectangle.stack")
                        .font(.subheadline.weight(.semibold))
                    Spacer()
                    Text("\(project.draft.bgPreset.rawValue) • \(project.draft.surfaceEffect.shortTitle)")
                        .font(.caption2.monospaced())
                        .foregroundColor(.secondary)
                    HStack(spacing: 4) {
                        Circle().fill(Color(hex: project.draft.backgroundHex)).frame(width: 10, height: 10)
                        Circle().fill(Color(hex: project.draft.accentHex)).frame(width: 10, height: 10)
                        Circle().fill(Color(hex: project.draft.inkHex)).frame(width: 10, height: 10)
                    }
                }
            }
        }
    }

    // MARK: - 3. Audio, Voice & VFX

    private var audioAndVfxSection: some View {
        GroupBox {
            DisclosureGroup(isExpanded: $audioVfxExpanded) {
                VStack(alignment: .leading, spacing: 14) {
                    // Row 1: Voice Picker + Preview Button + Internet Update/Download Button
                    HStack(alignment: .bottom, spacing: 10) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Giọng đọc AI (15 giọng Offline Piper + Cloud Edge)")
                                .font(.caption2).foregroundColor(.secondary)
                            Picker("", selection: $project.draft.ttsVoice) {
                                ForEach(TtsVoice.allCases) { v in
                                    Text(v.displayName).tag(v)
                                }
                            }
                            .labelsHidden()
                        }

                        Button(action: {
                            Task { await pipeline.previewVoiceSample() }
                        }) {
                            HStack(spacing: 5) {
                                if project.isPreviewingVoice {
                                    ProgressView().controlSize(.small)
                                } else {
                                    Image(systemName: "speaker.wave.2.fill")
                                }
                                Text("Nghe thử giọng")
                            }
                        }
                        .controlSize(.small)
                        .disabled(project.isPreviewingVoice || project.isUpdatingVoiceOnline)

                        Button(action: {
                            Task { await pipeline.updateAndSyncVoiceOnline() }
                        }) {
                            HStack(spacing: 5) {
                                if project.isUpdatingVoiceOnline {
                                    ProgressView().controlSize(.small)
                                } else {
                                    Image(systemName: "icloud.and.arrow.down.fill")
                                }
                                Text("Cập nhật / Tải Internet")
                            }
                        }
                        .controlSize(.small)
                        .buttonStyle(.borderedProminent)
                        .tint(.blue)
                        .disabled(project.isBusy)
                        .help("Cập nhật edge-tts qua Internet và tải mới cache giọng cho toàn bộ scenes")
                    }

                    Toggle("🔒 Giữ giọng này cho mọi tập & mọi kịch bản JSON", isOn: Binding(
                        get: { project.lockVoiceProfile },
                        set: { newVal in
                            project.lockVoiceProfile = newVal
                            if newVal { project.syncLockedVoiceFromDraft() }
                        }
                    ))
                    .font(.caption.weight(.medium))

                    // Row 2: Tone Preset + Speed Slider
                    HStack(alignment: .bottom, spacing: 14) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Sắc thái giọng (Tone Preset)")
                                .font(.caption2).foregroundColor(.secondary)
                            Picker("", selection: $project.draft.voiceTone) {
                                ForEach(VoiceTonePreset.allCases) { t in
                                    Text(t.displayName).tag(t)
                                }
                            }
                            .labelsHidden()
                            .frame(width: 190)
                        }

                        VStack(alignment: .leading, spacing: 4) {
                            Text("Tốc độ đọc: \(project.draft.voiceRateString)")
                                .font(.caption2).foregroundColor(.secondary)
                            Slider(value: $project.draft.voiceRatePercent, in: -20...80, step: 5)
                        }
                    }

                    // Row 3: Disk Cache Status + Pre-warm Button
                    HStack(spacing: 10) {
                        HStack(spacing: 5) {
                            Image(systemName: "bolt.fill")
                                .foregroundColor(project.cachedSceneCount == project.totalVoiceoverSceneCount && project.totalVoiceoverSceneCount > 0 ? .green : .orange)
                            Text("\(project.cachedSceneCount)/\(project.totalVoiceoverSceneCount) scenes đã cache ⚡")
                                .font(.caption.monospaced().weight(.medium))
                        }
                        .padding(.horizontal, 10)
                        .padding(.vertical, 5)
                        .background(Color.white.opacity(0.06))
                        .cornerRadius(6)

                        Spacer()

                        Button(action: {
                            Task { await pipeline.prewarmVoiceCache() }
                        }) {
                            HStack(spacing: 5) {
                                if project.isPrewarmingAudio {
                                    ProgressView().controlSize(.small)
                                } else {
                                    Image(systemName: "arrow.down.circle.fill")
                                }
                                Text("Tải trước giọng (Pre-warm)")
                            }
                        }
                        .controlSize(.small)
                        .buttonStyle(.bordered)
                        .disabled(project.isBusy || project.draft.scenes.isEmpty)
                    }

                    Divider()

                    HStack(spacing: 16) {
                        Toggle("Nhạc nền (BGM)", isOn: $project.draft.bgmEnabled)
                            .font(.caption)
                        if project.draft.bgmEnabled {
                            HStack(spacing: 6) {
                                Text("Vol:").font(.caption2).foregroundColor(.secondary)
                                Slider(value: $project.draft.bgmVolume, in: 0.02...0.4, step: 0.02)
                                    .frame(width: 120)
                                Text(String(format: "%.0f%%", project.draft.bgmVolume * 100))
                                    .font(.caption.monospaced())
                            }
                        }
                    }

                    Divider()

                    HStack(spacing: 16) {
                        Toggle("Phụ đề", isOn: $project.draft.subtitlesEnabled)
                            .font(.caption)
                        if project.draft.subtitlesEnabled {
                            Picker("", selection: $project.draft.subtitleStyle) {
                                Text("Word Highlight").tag("word_highlight")
                                Text("Karaoke").tag("karaoke")
                                Text("Line").tag("line")
                            }
                            .labelsHidden()
                            .frame(width: 140)
                        }
                    }

                    HStack(spacing: 12) {
                        Text("Hiệu ứng VFX:").font(.caption).foregroundColor(.secondary)
                        Picker("", selection: Binding(
                            get: { project.draft.vfxPreset },
                            set: {
                                project.draft.vfxPreset = $0
                                project.draft.sakuraEnabled = ($0 == .sakura)
                                project.defaultVfxPreset = $0
                            }
                        )) {
                            ForEach(VfxPreset.allCases) { v in
                                Text(v.displayName).tag(v)
                            }
                        }
                        .labelsHidden()
                        .frame(width: 210)

                        if project.draft.vfxPreset != .none {
                            Slider(value: $project.draft.sakuraIntensity, in: 0.1...1.0, step: 0.1)
                                .frame(width: 100)
                            Text(String(format: "%.1f", project.draft.sakuraIntensity))
                                .font(.caption.monospaced())
                            colorSwatch("", hex: $project.draft.sakuraColorHex)
                        }
                    }
                }
                .padding(.top, 10)
            } label: {
                Label("3. Giọng đọc, Cache, Nhạc nền & Hiệu ứng", systemImage: "waveform.and.magnifyingglass")
                    .font(.subheadline.weight(.semibold))
            }
        }
    }

    // MARK: - 4. Visual Scenes Builder

    private var scenesSection: some View {
        GroupBox {
            DisclosureGroup(isExpanded: $scenesExpanded) {
                VStack(alignment: .leading, spacing: 12) {
                    ForEach(Array(project.draft.scenes.enumerated()), id: \.element.id) { index, _ in
                        sceneEditorCard(index: index)
                    }

                    // Add Scene Menu
                    HStack {
                        Menu {
                            ForEach(DraftTemplateType.allCases) { tpl in
                                Button(tpl.displayName) {
                                    let newIdx = project.draft.scenes.count + 1
                                    project.draft.scenes.append(NewVideoDraft.newScene(template: tpl, index: newIdx))
                                }
                            }
                        } label: {
                            Label("Thêm Scene mới", systemImage: "plus.circle.fill")
                        }
                        .menuStyle(.borderedButton)

                        Spacer()
                        Text(String(format: "Tổng ước tính: ~%.1fs", project.draft.totalEstimatedSeconds))
                            .font(.caption.monospaced())
                            .foregroundColor(.secondary)
                    }
                    .padding(.top, 4)
                }
                .padding(.top, 8)
            } label: {
                Label("4. Danh sách Scenes (\(project.draft.scenes.count))", systemImage: "film.stack")
                    .font(.subheadline.weight(.semibold))
            }
        }
    }

    @ViewBuilder
    private func sceneEditorCard(index: Int) -> some View {
        let binding = $project.draft.scenes[index]
        let scene = project.draft.scenes[index]

        VStack(alignment: .leading, spacing: 12) {
            // Card Header
            HStack(spacing: 10) {
                Text("#\(index + 1)")
                    .font(.caption.monospaced().bold())
                    .padding(.horizontal, 8).padding(.vertical, 3)
                    .background(Color.orange.opacity(0.2)).cornerRadius(5)

                Picker("", selection: binding.template) {
                    ForEach(DraftTemplateType.allCases) { t in
                        Text(t.displayName).tag(t)
                    }
                }
                .labelsHidden()

                Spacer()

                Button(action: { moveScene(from: index, offset: -1) }) {
                    Image(systemName: "chevron.up")
                }
                .buttonStyle(.borderless)
                .disabled(index == 0)

                Button(action: { moveScene(from: index, offset: 1) }) {
                    Image(systemName: "chevron.down")
                }
                .buttonStyle(.borderless)
                .disabled(index == project.draft.scenes.count - 1)

                Button(action: {
                    if project.draft.scenes.count > 1 {
                        project.draft.scenes.remove(at: index)
                    }
                }) {
                    Image(systemName: "trash").foregroundColor(.red.opacity(0.8))
                }
                .buttonStyle(.borderless)
                .disabled(project.draft.scenes.count <= 1)
            }

            // Metadata Row 1: ID + Kicker
            HStack(spacing: 12) {
                labeledField("ID Scene", text: binding.sceneId)
                    .frame(width: 120)
                labeledField("Kicker (nhãn nhỏ trên)", text: binding.kicker)
            }

            // Metadata Row 2: Voice + SFX + Duration
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 3) {
                    Text("Giọng đọc scene").font(.caption2).foregroundColor(.secondary)
                    Picker("", selection: binding.voiceOverride) {
                        Text("Mặc định").tag(TtsVoice?.none)
                        ForEach(TtsVoice.allCases) { v in
                            Text(v.shortName).tag(TtsVoice?.some(v))
                        }
                    }
                    .labelsHidden()
                }
                VStack(alignment: .leading, spacing: 3) {
                    Text("SFX").font(.caption2).foregroundColor(.secondary)
                    Picker("", selection: binding.sfx) {
                        ForEach(SfxOption.allCases) { s in
                            Text(s.rawValue).tag(s)
                        }
                    }
                    .labelsHidden()
                    .frame(width: 112)
                }
                VStack(alignment: .leading, spacing: 3) {
                    Text("Thời lượng (s)").font(.caption2).foregroundColor(.secondary)
                    TextField("0", value: binding.customDurationSec, format: .number)
                        .textFieldStyle(.roundedBorder)
                        .font(.caption.monospaced())
                        .frame(width: 82)
                }
            }

            // Voiceover text
            VStack(alignment: .leading, spacing: 4) {
                HStack {
                    Text("Lời đọc (Voiceover)").font(.caption2).foregroundColor(.secondary)
                    Spacer()
                    Text(String(format: "~%.1fs", scene.estimatedDurationSec))
                        .font(.caption2.monospaced()).foregroundColor(.secondary)
                }
                TextEditor(text: binding.voiceover)
                    .font(.system(size: 12))
                    .frame(minHeight: 54, maxHeight: 86)
                    .padding(6)
                    .background(Color(nsColor: .textBackgroundColor).opacity(0.45))
                    .cornerRadius(6)
                    .onChange(of: scene.voiceover) {
                        project.refreshTtsCacheStatus()
                    }
            }

            // Scene Illustration Image / Icon
            imagePickerRow(
                title: "Hình ảnh / Icon minh hoạ cho Scene",
                text: binding.mediaSrc,
                pickerTitle: "Chọn hình cho Scene #\(index + 1)"
            )

            // Template-specific fields
            templateSpecificEditor(sceneBinding: binding, template: scene.template)
        }
        .padding(14)
        .background(Color.white.opacity(0.045))
        .overlay(
            RoundedRectangle(cornerRadius: 10)
                .stroke(Color.white.opacity(0.10), lineWidth: 1)
        )
        .cornerRadius(10)
    }

    @ViewBuilder
    private func templateSpecificEditor(sceneBinding: Binding<DraftScene>, template: DraftTemplateType) -> some View {
        switch template {
        case .hookTitle:
            VStack(alignment: .leading, spacing: 6) {
                labeledField("Tiêu đề lớn (dùng \\n để xuống dòng)", text: sceneBinding.hookTitle)
                labeledField("Từ highlight (phân cách dấu phẩy)", text: sceneBinding.highlightWordsText)
            }

        case .barChart:
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 8) {
                    labeledField("Tiêu đề biểu đồ", text: sceneBinding.chartTitle)
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Max (0=auto)").font(.caption2).foregroundColor(.secondary)
                        TextField("0", value: sceneBinding.chartMaxValue, format: .number)
                            .textFieldStyle(.roundedBorder)
                            .font(.caption.monospaced())
                            .frame(width: 70)
                    }
                }
                ForEach(sceneBinding.bars) { $bar in
                    HStack(spacing: 6) {
                        TextField("Nhãn", text: $bar.label).textFieldStyle(.roundedBorder).font(.caption)
                        TextField("Giá trị", value: $bar.value, format: .number)
                            .textFieldStyle(.roundedBorder).font(.caption.monospaced()).frame(width: 55)
                        TextField("Đơn vị", text: $bar.unit).textFieldStyle(.roundedBorder).font(.caption).frame(width: 45)
                        colorSwatch("", hex: $bar.colorHex)
                        Button(action: {
                            sceneBinding.bars.wrappedValue.removeAll { $0.id == bar.id }
                        }) {
                            Image(systemName: "minus.circle").foregroundColor(.red.opacity(0.8))
                        }.buttonStyle(.borderless)
                    }
                }
                Button("+ Thêm cột") {
                    sceneBinding.bars.wrappedValue.append(
                        DraftBarItem(label: "Mục mới", value: 10, unit: "", colorHex: project.draft.accentHex)
                    )
                }
                .controlSize(.mini)
            }

        case .bulletList:
            VStack(alignment: .leading, spacing: 6) {
                labeledField("Tiêu đề danh sách", text: sceneBinding.listTitle)
                ForEach(sceneBinding.bullets) { $item in
                    HStack(spacing: 6) {
                        TextField("01", text: $item.indexLabel).textFieldStyle(.roundedBorder).font(.caption.monospaced()).frame(width: 34)
                        TextField("Icon", text: $item.icon).textFieldStyle(.roundedBorder).font(.caption).frame(width: 30)
                        Button(action: {
                            activeAssetPicker = AssetPickerBinding(title: "Chọn icon cho ý '\(item.text)'") { chosen in
                                item.imageSrc = chosen
                            }
                        }) {
                            if !item.imageSrc.isEmpty,
                               let asset = project.libraryAssets.first(where: { $0.id == item.imageSrc }) {
                                AssetThumbnailView(fileURL: asset.fileURL, size: 22)
                            } else {
                                Image(systemName: "photo.badge.plus").font(.caption)
                            }
                        }
                        .buttonStyle(.borderless)
                        .help("Chọn hình từ Thư viện")
                        TextField("Tiêu đề ý", text: $item.text).textFieldStyle(.roundedBorder).font(.caption)
                        TextField("Mô tả", text: $item.subtext).textFieldStyle(.roundedBorder).font(.caption)
                        colorSwatch("", hex: $item.colorHex)
                        Button(action: {
                            sceneBinding.bullets.wrappedValue.removeAll { $0.id == item.id }
                        }) {
                            Image(systemName: "minus.circle").foregroundColor(.red.opacity(0.8))
                        }.buttonStyle(.borderless)
                    }
                }
                Button("+ Thêm ý") {
                    let idx = String(format: "%02d", sceneBinding.bullets.wrappedValue.count + 1)
                    sceneBinding.bullets.wrappedValue.append(
                        DraftBulletItem(indexLabel: idx, text: "Ý mới", subtext: "Chi tiết...", icon: "✦", colorHex: project.draft.surfaceHex)
                    )
                }
                .controlSize(.mini)
            }

        case .comparisonSplit:
            VStack(alignment: .leading, spacing: 10) {
                labeledField("Tiêu đề lớn (hiển thị trên 2 cột)", text: sceneBinding.onScreenText)
                HStack(spacing: 10) {
                    labeledField("Tên cột Trái", text: sceneBinding.leftLabel)
                    labeledField("Tên cột Phải", text: sceneBinding.rightLabel)
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Winner").font(.caption2).foregroundColor(.secondary)
                        Picker("", selection: sceneBinding.winner) {
                            Text("Không").tag("none")
                            Text("Trái").tag("left")
                            Text("Phải").tag("right")
                        }
                        .labelsHidden().frame(width: 82)
                    }
                }
                HStack(spacing: 8) {
                    imageFieldWithIconMenu(title: "Ảnh / Icon Trái", text: sceneBinding.leftImageSrc)
                    imageFieldWithIconMenu(title: "Ảnh / Icon Phải", text: sceneBinding.rightImageSrc)
                }
                HStack(alignment: .top, spacing: 10) {
                    specsEditor(title: "Thông số Trái", specs: sceneBinding.leftSpecs)
                    specsEditor(title: "Thông số Phải", specs: sceneBinding.rightSpecs)
                }
            }

        case .outroCta:
            VStack(alignment: .leading, spacing: 6) {
                labeledField("Câu CTA chính", text: sceneBinding.ctaText)
                HStack(spacing: 8) {
                    labeledField("Dòng phụ", text: sceneBinding.ctaSubtext)
                    labeledField("Nhãn tập", text: sceneBinding.episodeLabel)
                }
                Toggle("Hiển thị logo kênh", isOn: sceneBinding.showLogo)
                    .font(.caption)
            }

        case .promptTerminal:
            VStack(alignment: .leading, spacing: 6) {
                labeledField("Tiêu đề cửa sổ Terminal", text: sceneBinding.windowTitle)
                ForEach(sceneBinding.promptBlocks) { $blk in
                    HStack(spacing: 6) {
                        TextField("TAG", text: $blk.tag).textFieldStyle(.roundedBorder).font(.caption.monospaced()).frame(width: 90)
                        TextField("Nội dung block", text: $blk.text).textFieldStyle(.roundedBorder).font(.caption)
                        colorSwatch("", hex: $blk.colorHex)
                        Button(action: {
                            sceneBinding.promptBlocks.wrappedValue.removeAll { $0.id == blk.id }
                        }) {
                            Image(systemName: "minus.circle").foregroundColor(.red.opacity(0.8))
                        }.buttonStyle(.borderless)
                    }
                }
                Button("+ Thêm Block") {
                    sceneBinding.promptBlocks.wrappedValue.append(
                        DraftPromptBlock(tag: "MỚI", colorHex: "#CFE3B2", text: "Nội dung...")
                    )
                }
                .controlSize(.mini)
            }

        case .stepFlow:
            VStack(alignment: .leading, spacing: 6) {
                labeledField("Tiêu đề quy trình", text: sceneBinding.stepFlowTitle)
                ForEach(sceneBinding.steps) { $st in
                    HStack(spacing: 6) {
                        TextField("01", text: $st.step).textFieldStyle(.roundedBorder).font(.caption.monospaced()).frame(width: 34)
                        TextField("Tên bước", text: $st.title).textFieldStyle(.roundedBorder).font(.caption)
                        TextField("Mô tả", text: $st.desc).textFieldStyle(.roundedBorder).font(.caption)
                        Button(action: {
                            sceneBinding.steps.wrappedValue.removeAll { $0.id == st.id }
                        }) {
                            Image(systemName: "minus.circle").foregroundColor(.red.opacity(0.8))
                        }.buttonStyle(.borderless)
                    }
                }
                Button("+ Thêm Bước") {
                    let next = String(format: "%02d", sceneBinding.steps.wrappedValue.count + 1)
                    sceneBinding.steps.wrappedValue.append(
                        DraftStepItem(step: next, title: "Bước \(next)", desc: "Chi tiết...")
                    )
                }
                .controlSize(.mini)
            }

        case .statHighlight:
            VStack(alignment: .leading, spacing: 6) {
                HStack(spacing: 8) {
                    labeledField("Tiền tố", text: sceneBinding.statPrefix).frame(width: 60)
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Số chính").font(.caption2).foregroundColor(.secondary)
                        TextField("80", value: sceneBinding.statNumber, format: .number)
                            .textFieldStyle(.roundedBorder).font(.caption.monospaced()).frame(width: 70)
                    }
                    labeledField("Đơn vị", text: sceneBinding.statSuffix).frame(width: 60)
                    labeledField("Badge", text: sceneBinding.statBadge)
                }
                labeledField("Nhãn chính", text: sceneBinding.statLabel)
                labeledField("Mô tả phụ", text: sceneBinding.statSubtext)
            }

        case .codeDiff:
            VStack(alignment: .leading, spacing: 6) {
                labeledField("Tiêu đề so sánh", text: sceneBinding.diffTitle)
                HStack(spacing: 8) {
                    VStack(alignment: .leading, spacing: 3) {
                        labeledField("Nhãn Trước", text: sceneBinding.diffBeforeLabel)
                        TextEditor(text: sceneBinding.diffBeforeText)
                            .font(.system(size: 10, design: .monospaced))
                            .frame(height: 48)
                            .padding(4)
                            .background(Color.black.opacity(0.25))
                            .cornerRadius(4)
                    }
                    VStack(alignment: .leading, spacing: 3) {
                        labeledField("Nhãn Sau", text: sceneBinding.diffAfterLabel)
                        TextEditor(text: sceneBinding.diffAfterText)
                            .font(.system(size: 10, design: .monospaced))
                            .frame(height: 48)
                            .padding(4)
                            .background(Color.black.opacity(0.25))
                            .cornerRadius(4)
                    }
                }
            }

        case .diagramFlow, .pitchDeck:
            VStack(alignment: .leading, spacing: 6) {
                labeledField("Tiêu đề đồ họa / sơ đồ", text: sceneBinding.diagramTitle)
                Text("Kiểu hiển thị: \(sceneBinding.diagramLayout.wrappedValue) — chỉnh chi tiết node qua JSON Studio nếu cần")
                    .font(.caption2)
                    .foregroundColor(.secondary)
            }
        }
    }

    private func specsEditor(title: String, specs: Binding<[DraftSpecItem]>) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title).font(.caption2).foregroundColor(.secondary)
            ForEach(specs) { $spec in
                HStack(spacing: 4) {
                    TextField("Mục", text: $spec.key).textFieldStyle(.roundedBorder).font(.caption2)
                    TextField("Giá trị", text: $spec.value).textFieldStyle(.roundedBorder).font(.caption2)
                    Button(action: {
                        specs.wrappedValue.removeAll { $0.id == spec.id }
                    }) {
                        Image(systemName: "minus.circle").font(.caption2).foregroundColor(.red.opacity(0.8))
                    }.buttonStyle(.borderless)
                }
            }
            Button("+ Dòng") {
                specs.wrappedValue.append(DraftSpecItem(key: "Tiêu chí", value: "Giá trị"))
            }
            .controlSize(.mini)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    // MARK: - Small UI Helpers

    private func labeledField(_ title: String, text: Binding<String>) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            if !title.isEmpty {
                Text(title).font(.caption2).foregroundColor(.secondary)
            }
            TextField(title, text: text)
                .textFieldStyle(.roundedBorder)
                .font(.caption)
        }
    }

    private func imagePickerRow(title: String, text: Binding<String>, pickerTitle: String) -> some View {
        HStack(spacing: 8) {
            if !text.wrappedValue.isEmpty,
               let asset = project.libraryAssets.first(where: { $0.id == text.wrappedValue }) {
                AssetThumbnailView(fileURL: asset.fileURL, size: 30)
            }
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.caption2).foregroundColor(.secondary)
                TextField("images/icon_ai.svg (hoặc để trống)", text: text)
                    .textFieldStyle(.roundedBorder)
                    .font(.caption.monospaced())
            }
            Button("Thư viện...") {
                activeAssetPicker = AssetPickerBinding(title: pickerTitle) { chosen in
                    text.wrappedValue = chosen
                }
            }
            .controlSize(.small)
            if !text.wrappedValue.isEmpty {
                Button(action: { text.wrappedValue = "" }) {
                    Image(systemName: "xmark.circle.fill").foregroundColor(.secondary)
                }
                .buttonStyle(.borderless)
            }
        }
    }

    private func imageFieldWithIconMenu(title: String, text: Binding<String>) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.caption2).foregroundColor(.secondary)
            HStack(spacing: 4) {
                if !text.wrappedValue.isEmpty,
                   let asset = project.libraryAssets.first(where: { $0.id == text.wrappedValue }) {
                    AssetThumbnailView(fileURL: asset.fileURL, size: 22)
                }
                TextField("images/icon_ai.svg", text: text)
                    .textFieldStyle(.roundedBorder)
                    .font(.caption)
                Button(action: {
                    activeAssetPicker = AssetPickerBinding(title: title) { chosen in
                        text.wrappedValue = chosen
                    }
                }) {
                    Image(systemName: "photo.stack")
                }
                .buttonStyle(.borderless)
                .help("Mở Thư viện Hình ảnh")
            }
        }
    }

    private func colorSwatch(_ label: String, hex: Binding<String>) -> some View {
        HStack(spacing: 4) {
            if !label.isEmpty {
                Text(label).font(.caption2).foregroundColor(.secondary)
            }
            ColorPicker("", selection: Binding(
                get: { Color(hex: hex.wrappedValue) },
                set: { hex.wrappedValue = $0.toHexString() }
            ), supportsOpacity: false)
            .labelsHidden()
        }
    }

    private func moveScene(from index: Int, offset: Int) {
        let target = index + offset
        guard target >= 0 && target < project.draft.scenes.count else { return }
        project.draft.scenes.swapAt(index, target)
    }
}
