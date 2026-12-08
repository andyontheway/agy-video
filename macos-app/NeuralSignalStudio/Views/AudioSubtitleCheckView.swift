import SwiftUI
import AVFoundation

// MARK: - Subtitle Editable Line / Word Models

struct EditableSubtitleWord: Identifiable, Codable {
    var id = UUID()
    var word: String
    var start: Double
    var end: Double

    enum CodingKeys: String, CodingKey {
        case word, start, end
    }
}

// MARK: - Lightweight Audio Preview Player

@MainActor
final class AudioPreviewPlayer: ObservableObject {
    @Published var isPlaying: Bool = false
    @Published var currentTime: Double = 0
    @Published var duration: Double = 0
    @Published var loadedURL: URL?

    private var player: AVAudioPlayer?
    private var timer: Timer?

    func load(url: URL) {
        stop()
        guard FileManager.default.fileExists(atPath: url.path) else {
            player = nil
            duration = 0
            loadedURL = nil
            return
        }
        do {
            let p = try AVAudioPlayer(contentsOf: url)
            p.prepareToPlay()
            player = p
            duration = p.duration
            loadedURL = url
            currentTime = 0
        } catch {
            player = nil
            duration = 0
            loadedURL = nil
        }
    }

    func togglePlayPause(url: URL) {
        if loadedURL != url || player == nil {
            load(url: url)
        }
        guard let player else { return }

        if isPlaying {
            player.pause()
            isPlaying = false
            timer?.invalidate()
            timer = nil
        } else {
            player.currentTime = currentTime
            player.play()
            isPlaying = true
            timer?.invalidate()
            timer = Timer.scheduledTimer(withTimeInterval: 0.05, repeats: true) { [weak self] _ in
                Task { @MainActor [weak self] in
                    guard let self, let p = self.player else { return }
                    self.currentTime = p.currentTime
                    if !p.isPlaying {
                        self.isPlaying = false
                        self.currentTime = 0
                        self.timer?.invalidate()
                        self.timer = nil
                    }
                }
            }
        }
    }

    func play(from time: Double, url: URL) {
        if loadedURL != url || player == nil {
            load(url: url)
        }
        guard let player else { return }
        seek(to: time)
        if !isPlaying {
            player.play()
            isPlaying = true
            timer?.invalidate()
            timer = Timer.scheduledTimer(withTimeInterval: 0.05, repeats: true) { [weak self] _ in
                Task { @MainActor [weak self] in
                    guard let self, let p = self.player else { return }
                    self.currentTime = p.currentTime
                    if !p.isPlaying {
                        self.isPlaying = false
                        self.currentTime = 0
                        self.timer?.invalidate()
                        self.timer = nil
                    }
                }
            }
        }
    }

    func seek(to time: Double) {
        currentTime = max(0, min(duration, time))
        player?.currentTime = currentTime
    }

    func stop() {
        timer?.invalidate()
        timer = nil
        player?.stop()
        player?.currentTime = 0
        isPlaying = false
        currentTime = 0
    }
}

// MARK: - Pre-Render Check Card (Audio + Subtitles)

struct AudioSubtitleCheckCard: View {
    @EnvironmentObject var project: StudioProject
    @StateObject private var audioPlayer = AudioPreviewPlayer()
    @State private var showSubtitleEditor = false

    private var hasAudio: Bool {
        FileManager.default.fileExists(atPath: project.studioAudioURL.path)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            // ── Header ──────────────────────────────────────────
            HStack(spacing: 8) {
                Label("Kiểm tra Audio & Phụ đề trước khi Render", systemImage: "headphones")
                    .font(.caption.weight(.semibold))
                Spacer()

                if project.previewSubtitleWords.isEmpty {
                    Text("Chưa có phụ đề")
                        .font(.caption2)
                        .foregroundColor(.orange)
                } else {
                    Text("\(project.previewSubtitleWords.count) từ")
                        .font(.caption2.monospaced())
                        .foregroundColor(.teal)
                }

                Button("Sửa phụ đề...") {
                    project.reloadSubtitlesPreview()
                    showSubtitleEditor = true
                }
                .controlSize(.mini)
                .disabled(project.previewSubtitleWords.isEmpty)
            }

            // ── Audio Scrubber Row ──────────────────────────────
            HStack(spacing: 10) {
                Button(action: {
                    audioPlayer.togglePlayPause(url: project.studioAudioURL)
                }) {
                    Image(systemName: audioPlayer.isPlaying ? "pause.circle.fill" : "play.circle.fill")
                        .font(.title2)
                        .foregroundColor(hasAudio ? .orange : .secondary)
                }
                .buttonStyle(.borderless)
                .disabled(!hasAudio)

                Button(action: { audioPlayer.stop() }) {
                    Image(systemName: "stop.circle")
                        .font(.body)
                }
                .buttonStyle(.borderless)
                .disabled(!hasAudio || (!audioPlayer.isPlaying && audioPlayer.currentTime == 0))

                Slider(
                    value: Binding(
                        get: { audioPlayer.currentTime },
                        set: { audioPlayer.seek(to: $0) }
                    ),
                    in: 0...max(0.1, audioPlayer.duration)
                )
                .disabled(!hasAudio || audioPlayer.duration <= 0)

                Text("\(formatTime(audioPlayer.currentTime)) / \(formatTime(audioPlayer.duration))")
                    .font(.system(size: 11, design: .monospaced))
                    .foregroundColor(.secondary)
                    .frame(width: 96, alignment: .trailing)
            }

            // ── Synced Subtitle Live Strip ──────────────────────
            if !project.previewSubtitleWords.isEmpty {
                subtitleStripView
            } else if hasAudio {
                Text("💡 Audio đã sẵn sàng để nghe thử. Bấm '2. Tạo Phụ đề' nếu muốn tạo & kiểm tra phụ đề tiếng Việt.")
                    .font(.caption2)
                    .foregroundColor(.secondary)
            } else {
                Text("⚠️ Chưa có voiceover.mp3 — hãy tạo Voiceover hoặc kéo thả file audio.")
                    .font(.caption2)
                    .foregroundColor(.secondary)
            }
        }
        .padding(14)
        .background(Color.white.opacity(0.045))
        .overlay(
            RoundedRectangle(cornerRadius: 10)
                .stroke(Color.white.opacity(0.10), lineWidth: 1)
        )
        .cornerRadius(10)
        .onAppear {
            audioPlayer.load(url: project.studioAudioURL)
            project.reloadSubtitlesPreview()
        }
        .onChange(of: project.stagedAudioName) {
            audioPlayer.load(url: project.studioAudioURL)
        }
        .onChange(of: project.stagedAudioDurationSec) {
            audioPlayer.load(url: project.studioAudioURL)
        }
        .onChange(of: project.subtitlesWordCount) {
            project.reloadSubtitlesPreview()
        }
        .sheet(isPresented: $showSubtitleEditor) {
            SubtitleQuickEditorSheet(audioPlayer: audioPlayer)
                .environmentObject(project)
        }
    }

    private var subtitleStripView: some View {
        let words = project.previewSubtitleWords
        let t = audioPlayer.currentTime
        let activeIdx = words.firstIndex(where: { t >= $0.start && t < $0.end }) ?? -1

        // Group around active word (or start from 0 if stopped)
        let center = activeIdx >= 0 ? activeIdx : 0
        let winStart = max(0, center - 5)
        let winEnd = min(words.count, winStart + 14)
        let slice = Array(words[winStart..<winEnd])

        return HStack(spacing: 4) {
            ForEach(Array(slice.enumerated()), id: \.element.id) { offset, w in
                let isCurrent = (winStart + offset) == activeIdx
                Button(action: { audioPlayer.seek(to: w.start) }) {
                    Text(w.word)
                        .font(.system(size: 12, weight: isCurrent ? .bold : .regular))
                        .foregroundColor(isCurrent ? .orange : .primary.opacity(0.85))
                        .padding(.horizontal, 3)
                        .padding(.vertical, 1)
                        .background(isCurrent ? Color.orange.opacity(0.18) : Color.clear)
                        .cornerRadius(3)
                }
                .buttonStyle(.plain)
            }
            if winEnd < words.count {
                Text("...")
                    .font(.caption2)
                    .foregroundColor(.secondary)
            }
            Spacer(minLength: 0)
        }
        .padding(6)
        .background(Color.black.opacity(0.28))
        .cornerRadius(6)
    }

    private func formatTime(_ sec: Double) -> String {
        let total = max(0, Int(sec))
        return String(format: "%02d:%02d", total / 60, total % 60)
    }
}

// MARK: - Subtitle Quick Editor Sheet

struct SubtitleQuickEditorSheet: View {
    @EnvironmentObject var project: StudioProject
    @ObservedObject var audioPlayer: AudioPreviewPlayer
    @Environment(\.dismiss) private var dismiss

    @State private var editableWords: [EditableSubtitleWord] = []

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Image(systemName: "captions.bubble.fill").foregroundColor(.teal)
                Text("Kiểm tra & Sửa nhanh Phụ đề (\(editableWords.count) từ)")
                    .font(.headline)
                Spacer()
                Button(action: { audioPlayer.togglePlayPause(url: project.studioAudioURL) }) {
                    Label(audioPlayer.isPlaying ? "Tạm dừng" : "Nghe Audio", systemImage: audioPlayer.isPlaying ? "pause.fill" : "play.fill")
                }
                .controlSize(.small)
                Button("Huỷ") { dismiss() }
                    .controlSize(.small)
                Button("Lưu phụ đề") {
                    project.saveEditedSubtitles(editableWords)
                    dismiss()
                }
                .buttonStyle(.borderedProminent)
                .tint(.teal)
                .controlSize(.small)
            }
            .padding(14)

            Divider()

            ScrollView {
                LazyVStack(spacing: 6) {
                    ForEach($editableWords) { $item in
                        HStack(spacing: 8) {
                            Button(action: { audioPlayer.seek(to: item.start) }) {
                                Text(String(format: "%05.2fs → %05.2fs", item.start, item.end))
                                    .font(.system(size: 11, design: .monospaced))
                                    .foregroundColor(.secondary)
                            }
                            .buttonStyle(.borderless)

                            TextField("Từ", text: $item.word)
                                .textFieldStyle(.roundedBorder)
                                .font(.system(size: 12))

                            Button(action: {
                                editableWords.removeAll { $0.id == item.id }
                            }) {
                                Image(systemName: "trash").font(.caption).foregroundColor(.red.opacity(0.8))
                            }
                            .buttonStyle(.borderless)
                        }
                    }
                }
                .padding(14)
            }
        }
        .frame(width: 520, height: 500)
        .onAppear {
            editableWords = project.previewSubtitleWords
        }
    }
}
