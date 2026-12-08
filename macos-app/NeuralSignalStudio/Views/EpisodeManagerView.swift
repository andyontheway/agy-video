import SwiftUI

struct EpisodeManagerView: View {
    @EnvironmentObject var project: StudioProject
    @Environment(\.dismiss) private var dismiss
    @State private var searchText: String = ""
    @State private var pendingDelete: SavedStudioEpisode?

    private var filteredEpisodes: [SavedStudioEpisode] {
        let q = searchText.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !q.isEmpty else { return project.savedStudioEpisodes }
        return project.savedStudioEpisodes.filter {
            $0.id.lowercased().contains(q) || $0.title.lowercased().contains(q)
        }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                Label("Quản lý Tập Studio (\(project.savedStudioEpisodes.count))", systemImage: "film.stack.fill")
                    .font(.title3.weight(.bold))
                Spacer()
                Toggle("Tự lưu JSON khi render", isOn: $project.autoSaveOnRender)
                    .font(.caption)
                Button(action: { project.scanSavedStudioEpisodes() }) {
                    Image(systemName: "arrow.clockwise")
                }
                .help("Làm mới danh sách")
                Button("Đóng") { dismiss() }
                    .keyboardShortcut(.cancelAction)
            }

            TextField("Tìm theo ID hoặc tiêu đề tập...", text: $searchText)
                .textFieldStyle(.roundedBorder)

            if filteredEpisodes.isEmpty {
                VStack(spacing: 8) {
                    Image(systemName: "tray")
                        .font(.largeTitle)
                        .foregroundColor(.secondary)
                    Text("Chưa có tập nào trong neuralsignal-studio/episodes/")
                        .font(.callout)
                        .foregroundColor(.secondary)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            } else {
                List {
                    ForEach(filteredEpisodes) { ep in
                        HStack(spacing: 12) {
                            VStack(alignment: .leading, spacing: 4) {
                                HStack(spacing: 8) {
                                    Text(ep.id)
                                        .font(.system(size: 12, weight: .bold, design: .monospaced))
                                        .foregroundColor(.primary)
                                    Text("\(ep.sceneCount) scenes")
                                        .font(.caption2.monospaced())
                                        .padding(.horizontal, 6)
                                        .padding(.vertical, 2)
                                        .background(Color.blue.opacity(0.16))
                                        .cornerRadius(4)

                                    if ep.hasRenderedMp4 {
                                        Text("MP4 ✓")
                                            .font(.caption2.monospaced().weight(.bold))
                                            .padding(.horizontal, 6)
                                            .padding(.vertical, 2)
                                            .background(Color.green.opacity(0.2))
                                            .foregroundColor(.green)
                                            .cornerRadius(4)
                                    }

                                    Text("\(ep.bgPreset) • \(ep.surfaceEffect)")
                                        .font(.caption2.monospaced())
                                        .foregroundColor(.secondary)
                                }

                                Text(ep.title)
                                    .font(.callout.weight(.medium))
                                    .lineLimit(1)
                            }

                            Spacer()

                            HStack(spacing: 6) {
                                Button("Mở") {
                                    project.loadSavedStudioEpisode(ep)
                                    dismiss()
                                }
                                .buttonStyle(.borderedProminent)
                                .tint(.blue)

                                if ep.hasRenderedMp4 {
                                    Button("Xem MP4") {
                                        project.openSavedEpisodeMp4(ep)
                                    }
                                    .buttonStyle(.bordered)
                                }

                                Button(action: { project.duplicateSavedEpisode(ep) }) {
                                    Image(systemName: "plus.square.on.square")
                                }
                                .help("Nhân bản tập")

                                Button(action: { project.revealSavedEpisodeInFinder(ep) }) {
                                    Image(systemName: "folder")
                                }
                                .help("Hiện trong Finder")

                                Button(action: { pendingDelete = ep }) {
                                    Image(systemName: "trash")
                                        .foregroundColor(.red)
                                }
                                .help("Xoá file JSON tập")
                            }
                            .controlSize(.small)
                        }
                        .padding(.vertical, 4)
                    }
                }
                .listStyle(.inset)
            }
        }
        .padding(18)
        .frame(width: 780, height: 480)
        .alert(item: $pendingDelete) { ep in
            Alert(
                title: Text("Xoá file JSON tập '\(ep.id)'?"),
                message: Text("Chỉ xoá file kịch bản trong neuralsignal-studio/episodes/, file MP4 trong output/ vẫn giữ nguyên."),
                primaryButton: .destructive(Text("Xoá")) {
                    project.deleteSavedEpisode(ep)
                },
                secondaryButton: .cancel(Text("Huỷ"))
            )
        }
    }
}
