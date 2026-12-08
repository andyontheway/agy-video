import SwiftUI
import UniformTypeIdentifiers

struct ScriptEditorPane: View {
    @EnvironmentObject var project: StudioProject
    @EnvironmentObject var pipeline: PipelineService
    @State private var isDropTargeted = false

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            if project.mode == .newScript {
                NewVideoBuilderView()
            } else if project.mode == .studioEngine {
                studioEngineLeftPane
            } else {
                legacyEpisodesLeftPane
            }
        }
    }

    // MARK: - Studio Engine Left Pane

    private var studioEngineLeftPane: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Image(systemName: "curlybraces")
                Text("Kịch bản JSON").font(.headline)
                Spacer()
                if project.studioJsonValid {
                    Label("Hợp lệ", systemImage: "checkmark.circle.fill")
                        .foregroundColor(.green).font(.caption)
                } else {
                    Label("Lỗi", systemImage: "xmark.circle.fill")
                        .foregroundColor(.red).font(.caption)
                }
            }
            .padding(.horizontal, 18)
            .padding(.vertical, 12)

            TextEditor(text: $project.studioJsonContent)
                .font(.system(size: 11.5, design: .monospaced))
                .scrollContentBackground(.hidden)
                .padding(10)
                .background(Color(nsColor: .textBackgroundColor).opacity(0.5))
                .cornerRadius(8)
                .padding(.horizontal, 16)
                .onChange(of: project.studioJsonContent) {
                    project.validateStudioJSON()
                }

            if !project.studioJsonValid && !project.studioJsonError.isEmpty {
                Text(project.studioJsonError)
                    .font(.caption).foregroundColor(.red)
                    .padding(.horizontal, 16).padding(.top, 4)
                    .lineLimit(2)
            } else if !project.studioJsonWarning.isEmpty {
                Text(project.studioJsonWarning)
                    .font(.caption).foregroundColor(.yellow)
                    .padding(.horizontal, 16).padding(.top, 4)
                    .lineLimit(2)
            }

            HStack(spacing: 8) {
                Button("Validate JSON") { project.validateStudioJSON() }
                Button("Load Sample") { project.loadSampleJSON() }
                Button("Import...") { project.importStudioJSONFile() }
                Button(action: { project.applyStyleAndMediaNow() }) {
                    Label("Áp Style & Hình", systemImage: "sparkles")
                }
                .disabled(!project.studioJsonValid)
                Button(action: { project.saveActiveStudioEpisode() }) {
                    Label("Lưu", systemImage: "square.and.arrow.down")
                }
                .disabled(!project.studioJsonValid)
                Spacer()
                Button(action: { project.loadStudioJSONIntoBuilder(switchMode: true) }) {
                    Label("Đẩy về Tạo Mới (Check UI)", systemImage: "arrow.left.circle.fill")
                }
                .buttonStyle(.borderedProminent)
                .tint(.blue)
                .disabled(!project.studioJsonValid)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)

            Divider()

            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Label("Voiceover Audio (.mp3 / .wav / .m4a)", systemImage: "waveform")
                        .font(.subheadline.weight(.semibold))
                    Spacer()
                    Button("Chọn file...") { pickAudioFile() }
                        .controlSize(.small)
                }

                ZStack {
                    RoundedRectangle(cornerRadius: 8)
                        .strokeBorder(
                            style: StrokeStyle(lineWidth: 1.5, dash: [6, 4])
                        )
                        .foregroundColor(isDropTargeted ? .orange : .secondary.opacity(0.5))
                        .background(
                            RoundedRectangle(cornerRadius: 8)
                                .fill(isDropTargeted ? Color.orange.opacity(0.1) : Color.black.opacity(0.2))
                        )

                    VStack(spacing: 4) {
                        if let name = project.stagedAudioName {
                            HStack(spacing: 6) {
                                Image(systemName: "checkmark.circle.fill").foregroundColor(.green)
                                Text("public/audio/\(name)").font(.caption.monospaced())
                                if let dur = project.stagedAudioDurationSec {
                                    Text(String(format: "(%.1fs)", dur))
                                        .font(.caption.monospaced()).foregroundColor(.secondary)
                                }
                            }
                            Text("Kéo thả file mới vào đây để thay thế")
                                .font(.caption2).foregroundColor(.secondary)
                        } else {
                            Image(systemName: "arrow.down.doc")
                                .font(.title3).foregroundColor(.secondary)
                            Text("Kéo thả file audio (.mp3, .wav, .m4a) vào đây")
                                .font(.caption).foregroundColor(.secondary)
                        }
                    }
                    .padding(10)
                }
                .frame(height: 76)
                .onDrop(of: [.fileURL], isTargeted: $isDropTargeted) { providers in
                    handleAudioDrop(providers: providers)
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)

            Divider()

            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Label("Assets Ảnh / Media", systemImage: "photo.on.rectangle")
                        .font(.subheadline.weight(.semibold))
                    Text("\(project.stagedImagesCount) file trong public/images/")
                        .font(.caption).foregroundColor(.secondary)
                }
                Spacer()
                Button("Chọn thư mục ảnh...") { pickImagesFolder() }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
        }
    }

    // MARK: - Legacy Episodes Left Pane

    private var legacyEpisodesLeftPane: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Image(systemName: "doc.text")
                Text("Danh sách Tập (Studio + Cũ)").font(.headline)
                Spacer()
                Button(action: {
                    project.scanSavedStudioEpisodes()
                    project.scanEpisodes()
                }) {
                    Image(systemName: "arrow.clockwise")
                }
                .buttonStyle(.borderless)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)

            Divider()

            List(selection: $project.selectedEpisodeId) {
                if !project.savedStudioEpisodes.isEmpty {
                    Section("Tập Studio đã lưu (nhấn để mở)") {
                        ForEach(project.savedStudioEpisodes) { ep in
                            Button(action: {
                                project.loadSavedStudioEpisode(ep)
                                project.mode = .newScript
                            }) {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(ep.id.uppercased())
                                        .font(.caption.monospaced().weight(.semibold))
                                        .foregroundColor(.orange)
                                    Text(ep.title)
                                        .font(.subheadline)
                                        .lineLimit(2)
                                    Text("\(ep.sceneCount) scenes • Bấm để chỉnh & render")
                                        .font(.caption2)
                                        .foregroundColor(.secondary)
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .padding(.vertical, 3)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }

                Section("Pipeline Cũ (Ep01–Ep03)") {
                    ForEach(project.episodes) { episode in
                        VStack(alignment: .leading, spacing: 2) {
                            Text(episode.id.uppercased())
                                .font(.caption.monospaced().weight(.semibold))
                                .foregroundColor(.secondary)
                            Text(episode.title)
                                .font(.subheadline)
                                .lineLimit(2)
                            HStack(spacing: 8) {
                                Label(episode.template, systemImage: "rectangle.3.group")
                                Label("\(episode.sceneCount) scenes", systemImage: "film")
                            }
                            .font(.caption2)
                            .foregroundColor(.secondary)
                        }
                        .padding(.vertical, 4)
                        .tag(episode.id)
                    }
                }
            }
            .listStyle(.sidebar)
            .frame(minHeight: 160, idealHeight: 210, maxHeight: 260)
            .onChange(of: project.selectedEpisodeId) {
                if let id = project.selectedEpisodeId,
                   let ep = project.episodes.first(where: { $0.id == id }) {
                    project.selectEpisode(ep)
                }
            }

            Divider()

            HStack {
                Image(systemName: "curlybraces")
                Text("Script JSON").font(.headline)
                Spacer()
                if !project.jsonContent.isEmpty {
                    if project.jsonIsValid {
                        Label("Valid", systemImage: "checkmark.circle.fill")
                            .foregroundColor(.green).font(.caption)
                    } else {
                        Label("Invalid", systemImage: "xmark.circle.fill")
                            .foregroundColor(.red).font(.caption)
                    }
                }
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 8)

            TextEditor(text: $project.jsonContent)
                .font(.system(size: 11, design: .monospaced))
                .scrollContentBackground(.hidden)
                .padding(8)
                .background(Color(nsColor: .textBackgroundColor).opacity(0.5))
                .cornerRadius(6)
                .padding(.horizontal, 12)
                .onChange(of: project.jsonContent) {
                    project.validateJSON()
                }

            if !project.jsonIsValid && !project.jsonErrorMessage.isEmpty {
                Text(project.jsonErrorMessage)
                    .font(.caption).foregroundColor(.red)
                    .padding(.horizontal, 16).padding(.top, 4)
                    .lineLimit(3)
            }

            HStack(spacing: 8) {
                Button("Validate") { project.validateJSON() }
                Button("Save") { project.saveJSON() }
                    .disabled(!project.jsonIsValid || project.selectedEpisodeId == nil)
                Spacer()
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
        }
    }

    // MARK: - Pickers & Drag-Drop

    private func pickAudioFile() {
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.mp3, .wav, .mpeg4Audio, .audio]
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        if panel.runModal() == .OK, let url = panel.url {
            Task { await pipeline.stageAudio(from: url) }
        }
    }

    private func pickImagesFolder() {
        let panel = NSOpenPanel()
        panel.canChooseFiles = false
        panel.canChooseDirectories = true
        panel.allowsMultipleSelection = false
        panel.prompt = "Chọn thư mục ảnh"
        if panel.runModal() == .OK, let url = panel.url {
            project.stageImagesFolder(from: url)
        }
    }

    private func handleAudioDrop(providers: [NSItemProvider]) -> Bool {
        guard let provider = providers.first(where: { $0.hasItemConformingToTypeIdentifier(UTType.fileURL.identifier) }) else {
            return false
        }
        provider.loadItem(forTypeIdentifier: UTType.fileURL.identifier, options: nil) { item, _ in
            guard let data = item as? Data,
                  let url = URL(dataRepresentation: data, relativeTo: nil) else { return }
            let allowed: Set<String> = ["mp3", "wav", "m4a"]
            guard allowed.contains(url.pathExtension.lowercased()) else {
                Task { @MainActor in
                    project.addLog("❌ Định dạng không hỗ trợ: .\(url.pathExtension). Chỉ nhận .mp3, .wav, .m4a", isError: true)
                }
                return
            }
            Task { @MainActor in
                await pipeline.stageAudio(from: url)
            }
        }
        return true
    }
}
