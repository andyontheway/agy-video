import SwiftUI

struct LogView: View {
    @EnvironmentObject var project: StudioProject

    var body: some View {
        ScrollViewReader { proxy in
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 1) {
                    ForEach(project.logs) { entry in
                        HStack(alignment: .top, spacing: 8) {
                            Text(entry.timestamp, style: .time)
                                .font(.system(size: 10, design: .monospaced))
                                .foregroundColor(.secondary)
                                .frame(width: 64, alignment: .leading)

                            Text(entry.message)
                                .font(.system(size: 11, design: .monospaced))
                                .foregroundColor(entry.isError ? .red : .primary)
                                .textSelection(.enabled)
                                .frame(maxWidth: .infinity, alignment: .leading)
                        }
                        .id(entry.id)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 2)
                    }
                }
                .padding(.vertical, 4)
            }
            .background(Color.black.opacity(0.3))
            .cornerRadius(6)
            .onChange(of: project.logs.count) {
                if let lastId = project.logs.last?.id {
                    withAnimation(.easeOut(duration: 0.15)) {
                        proxy.scrollTo(lastId, anchor: .bottom)
                    }
                }
            }
        }
    }
}
