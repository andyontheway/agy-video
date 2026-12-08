import SwiftUI

@main
struct NeuralSignalStudioApp: App {
    @StateObject private var project = StudioProject()
    @StateObject private var pipeline = PipelineService()

    var body: some Scene {
        WindowGroup("NeuralSignal Studio") {
            ContentView()
                .environmentObject(project)
                .environmentObject(pipeline)
                .preferredColorScheme(.dark)
                .onAppear {
                    pipeline.project = project
                    project.bootstrap()
                }
        }
        .defaultSize(width: 1220, height: 820)
    }
}
