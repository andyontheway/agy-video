import SwiftUI

struct ContentView: View {
    @EnvironmentObject var project: StudioProject
    @State private var showEpisodeManager = false

    var body: some View {
        VStack(spacing: 0) {
            // ── Global Studio Header & 4-Mode Switcher ──────────
            HStack(spacing: 16) {
                HStack(spacing: 8) {
                    Image("StudioLogo")
                        .resizable()
                        .interpolation(.high)
                        .frame(width: 24, height: 24)
                        .cornerRadius(6)
                    Text("NeuralSignal Studio")
                        .font(.headline)
                }

                Picker("Mode", selection: $project.mode) {
                    ForEach(StudioMode.allCases) { m in
                        Text(m.rawValue).tag(m)
                    }
                }
                .pickerStyle(.segmented)
                .labelsHidden()
                .frame(maxWidth: 460)

                Spacer()

                if project.mode != .legacyEpisodes {
                    Menu {
                        if project.savedStudioEpisodes.isEmpty {
                            Text("Chưa có tập nào được lưu")
                        } else {
                            ForEach(project.savedStudioEpisodes) { ep in
                                Button("\(ep.id) — \(ep.title) (\(ep.sceneCount) scenes)") {
                                    project.loadSavedStudioEpisode(ep)
                                }
                            }
                        }
                    } label: {
                        Label("Tập đã lưu (\(project.savedStudioEpisodes.count))", systemImage: "tray.full")
                    }
                    .menuStyle(.borderedButton)
                    .controlSize(.small)

                    Button(action: { showEpisodeManager = true }) {
                        Label("Quản lý Tập", systemImage: "list.bullet.rectangle")
                    }
                    .buttonStyle(.bordered)
                    .controlSize(.small)

                    Button(action: { project.saveActiveStudioEpisode() }) {
                        Label("Lưu Tập", systemImage: "square.and.arrow.down.fill")
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(.green)
                    .controlSize(.small)
                    .keyboardShortcut("s", modifiers: .command)
                }

                Button(action: { project.chooseWorkspaceFolder() }) {
                    Image(systemName: "folder.badge.gearshape")
                }
                .buttonStyle(.borderless)
                .help("Chọn thư mục workspace")
            }
            .padding(.horizontal, 18)
            .padding(.vertical, 12)
            .background(Color(nsColor: .windowBackgroundColor))
            .sheet(isPresented: $showEpisodeManager) {
                EpisodeManagerView()
                    .environmentObject(project)
            }

            Divider()

            // ── Mode Workspace ──────────────────────────────────
            if project.mode == .timeline {
                TimelineEditorView()
            } else {
                HSplitView {
                    ScriptEditorPane()
                        .frame(minWidth: 440, idealWidth: 520, maxWidth: 660)
                    ControlPane()
                        .frame(minWidth: 540)
                }
            }
        }
        .frame(minWidth: 1120, minHeight: 740)
        .background(Color(nsColor: .windowBackgroundColor))
    }
}
