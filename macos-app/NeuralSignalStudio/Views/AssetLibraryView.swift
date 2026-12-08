import SwiftUI
import AppKit
import UniformTypeIdentifiers

struct AssetLibraryItem: Identifiable, Hashable {
    let id: String          // relative path e.g. "images/icon_ai.svg"
    let fileName: String    // e.g. "icon_ai.svg"
    let title: String       // Human-friendly Vietnamese description
    let category: AssetCategory
    let fileURL: URL
}

enum AssetCategory: String, CaseIterable, Identifiable {
    case all = "Tất cả"
    case tech = "Tech & AI"
    case status = "Trạng thái"
    case custom = "Ảnh của tôi"
    var id: String { rawValue }
}

/// Reusable visual thumbnail loader (supports SVG, PNG, JPG, WebP natively on macOS).
struct AssetThumbnailView: View {
    let fileURL: URL
    var size: CGFloat = 56

    var body: some View {
        Group {
            if let nsImg = NSImage(contentsOf: fileURL) {
                Image(nsImage: nsImg)
                    .resizable()
                    .interpolation(.high)
                    .aspectRatio(contentMode: .fit)
            } else {
                Image(systemName: "photo")
                    .font(.title2)
                    .foregroundColor(.secondary)
            }
        }
        .frame(width: size, height: size)
        .padding(6)
        .background(Color(red: 0.96, green: 0.92, blue: 0.88)) // warm paper preview backdrop
        .cornerRadius(8)
        .overlay(
            RoundedRectangle(cornerRadius: 8)
                .stroke(Color.white.opacity(0.15), lineWidth: 1)
        )
    }
}

/// Modal Asset Library browser for picking or importing images & SVG icons.
struct AssetLibrarySheet: View {
    @EnvironmentObject var project: StudioProject
    @Environment(\.dismiss) private var dismiss

    let title: String
    let onSelect: (String) -> Void

    @State private var selectedCategory: AssetCategory = .all
    @State private var searchText: String = ""
    @State private var isDropTargeted: Bool = false

    private var filteredItems: [AssetLibraryItem] {
        project.libraryAssets.filter { item in
            let matchesCat = (selectedCategory == .all) || (item.category == selectedCategory)
            let matchesSearch = searchText.isEmpty
                || item.fileName.localizedCaseInsensitiveContains(searchText)
                || item.title.localizedCaseInsensitiveContains(searchText)
            return matchesCat && matchesSearch
        }
    }

    private let columns = [GridItem(.adaptive(minimum: 120, maximum: 150), spacing: 12)]

    var body: some View {
        VStack(spacing: 0) {
            // ── Header ──────────────────────────────────────────
            HStack(spacing: 12) {
                Image(systemName: "photo.stack.fill").foregroundColor(.orange)
                Text(title).font(.headline)
                Spacer()
                Button("+ Thêm ảnh...") { importImagesFromDisk() }
                    .buttonStyle(.borderedProminent)
                    .tint(.orange)
                    .controlSize(.small)
                Button("Đóng") { dismiss() }
                    .controlSize(.small)
            }
            .padding(16)

            Divider()

            // ── Filter & Search Bar ─────────────────────────────
            HStack(spacing: 12) {
                Picker("", selection: $selectedCategory) {
                    ForEach(AssetCategory.allCases) { cat in
                        Text(cat.rawValue).tag(cat)
                    }
                }
                .pickerStyle(.segmented)
                .labelsHidden()

                TextField("Tìm icon hoặc mô tả...", text: $searchText)
                    .textFieldStyle(.roundedBorder)
                    .frame(width: 200)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)

            // ── Grid + Drop Target ──────────────────────────────
            ScrollView {
                if filteredItems.isEmpty {
                    VStack(spacing: 10) {
                        Image(systemName: "photo.on.rectangle.angled")
                            .font(.largeTitle)
                            .foregroundColor(.secondary)
                        Text("Chưa có hình phù hợp. Kéo thả ảnh PNG/JPG/SVG vào đây để thêm.")
                            .font(.caption)
                            .foregroundColor(.secondary)
                    }
                    .frame(maxWidth: .infinity, minHeight: 240)
                } else {
                    LazyVGrid(columns: columns, spacing: 12) {
                        ForEach(filteredItems) { item in
                            Button(action: {
                                onSelect(item.id)
                                dismiss()
                            }) {
                                VStack(spacing: 8) {
                                    AssetThumbnailView(fileURL: item.fileURL, size: 68)
                                    Text(item.title)
                                        .font(.caption.weight(.medium))
                                        .foregroundColor(.primary)
                                        .lineLimit(1)
                                    Text(item.fileName)
                                        .font(.system(size: 10, design: .monospaced))
                                        .foregroundColor(.secondary)
                                        .lineLimit(1)
                                }
                                .frame(maxWidth: .infinity)
                                .padding(10)
                                .background(Color.white.opacity(0.05))
                                .overlay(
                                    RoundedRectangle(cornerRadius: 10)
                                        .stroke(Color.white.opacity(0.1), lineWidth: 1)
                                )
                                .cornerRadius(10)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(16)
                }
            }
            .overlay(
                RoundedRectangle(cornerRadius: 10)
                    .strokeBorder(style: StrokeStyle(lineWidth: 2, dash: [8, 5]))
                    .foregroundColor(.orange)
                    .padding(8)
                    .opacity(isDropTargeted ? 1 : 0)
            )
            .onDrop(of: [.fileURL], isTargeted: $isDropTargeted) { providers in
                handleImageDrop(providers: providers)
            }

            Divider()

            // ── Footer hint ─────────────────────────────────────
            HStack {
                Text("Mẹo: Kéo thả ảnh từ Finder trực tiếp vào cửa sổ này để thêm vào thư viện.")
                    .font(.caption2)
                    .foregroundColor(.secondary)
                Spacer()
                Button("Mở thư mục public/images") {
                    NSWorkspace.shared.open(project.studioImagesDir)
                }
                .buttonStyle(.borderless)
                .font(.caption2)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 8)
        }
        .frame(width: 660, height: 500)
        .onAppear { project.refreshStudioAssets() }
    }

    private func importImagesFromDisk() {
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.png, .jpeg, .webP, .svg, .image]
        panel.allowsMultipleSelection = true
        panel.canChooseFiles = true
        panel.canChooseDirectories = false
        if panel.runModal() == .OK {
            project.importImageFiles(panel.urls)
        }
    }

    private func handleImageDrop(providers: [NSItemProvider]) -> Bool {
        var handled = false
        for provider in providers where provider.hasItemConformingToTypeIdentifier(UTType.fileURL.identifier) {
            handled = true
            provider.loadItem(forTypeIdentifier: UTType.fileURL.identifier, options: nil) { item, _ in
                guard let data = item as? Data,
                      let url = URL(dataRepresentation: data, relativeTo: nil) else { return }
                Task { @MainActor in
                    project.importImageFiles([url])
                }
            }
        }
        return handled
    }
}
