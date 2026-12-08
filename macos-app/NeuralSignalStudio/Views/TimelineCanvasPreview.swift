import SwiftUI
import AppKit

/// WYSIWYG interactive video frame preview with drag-to-position UI elements,
/// safe-zone overlay, live template rendering, and draggable subtitle safe-bottom.
struct TimelineCanvasPreview: View {
    @EnvironmentObject var project: StudioProject

    @Binding var selectedSceneIndex: Int
    let currentTime: Double
    let sceneLocalTime: Double
    let showSafeZones: Bool

    @State private var dragBaseContentOffset: CGSize?
    @State private var dragBaseMediaOffset: CGSize?
    @State private var dragBaseSafeBottom: Double?
    @State private var activeSnapX: Bool = false
    @State private var activeSnapY: Bool = false

    private var videoWidth: CGFloat { CGFloat(project.draft.aspectPreset.width) }
    private var videoHeight: CGFloat { CGFloat(project.draft.aspectPreset.height) }

    var body: some View {
        GeometryReader { geo in
            let availW = max(120, geo.size.width - 24)
            let availH = max(160, geo.size.height - 20)
            let scale = min(availW / videoWidth, availH / videoHeight)
            let canvasW = videoWidth * scale
            let canvasH = videoHeight * scale

            ZStack {
                Color.black.opacity(0.45)

                if selectedSceneIndex >= 0 && selectedSceneIndex < project.draft.scenes.count {
                    stageCanvas(scale: scale, canvasW: canvasW, canvasH: canvasH)
                } else {
                    Text("Chưa có scene nào")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    @ViewBuilder
    private func stageCanvas(scale: CGFloat, canvasW: CGFloat, canvasH: CGFloat) -> some View {
        let scene = project.draft.scenes[selectedSceneIndex]
        let bg = Color(hex: project.draft.backgroundHex)
        let surface = Color(hex: project.draft.surfaceHex)
        let accent = Color(hex: project.draft.accentHex)
        let ink = Color(hex: project.draft.inkHex)

        let isVertical = videoHeight > videoWidth
        let padTop = (isVertical ? 124.0 : 96.0) * scale
        let padRight = (isVertical ? 92.0 : 80.0) * scale
        let padBottom = (isVertical ? (project.draft.subtitlesEnabled ? 420.0 : 280.0) : 84.0) * scale
        let padLeft = (isVertical ? 72.0 : 80.0) * scale

        ZStack {
            // Background
            bg

            // Subtle Background Preset Preview
            if project.draft.bgPreset == .auroraMesh || project.draft.bgPreset == .bokehOrbs {
                Circle()
                    .fill(accent.opacity(0.22))
                    .frame(width: canvasW * 0.72, height: canvasW * 0.72)
                    .blur(radius: 26 * scale)
                    .offset(x: -canvasW * 0.16, y: -canvasH * 0.18)
            } else if project.draft.bgPreset == .satinWaves {
                LinearGradient(
                    colors: [bg, accent.opacity(0.18), bg],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            }

            // Subtle Grid for Hook / Grid / Cyber / Paper
            if scene.template == .hookTitle || project.draft.bgPreset == .minimalGrid || project.draft.bgPreset == .cyberMatrix || project.draft.bgPreset == .tactilePaper {
                Canvas { ctx, size in
                    let step = 54 * scale
                    var path = Path()
                    var x: CGFloat = 0
                    while x <= size.width {
                        path.move(to: CGPoint(x: x, y: 0))
                        path.addLine(to: CGPoint(x: x, y: size.height))
                        x += step
                    }
                    var y: CGFloat = 0
                    while y <= size.height {
                        path.move(to: CGPoint(x: 0, y: y))
                        path.addLine(to: CGPoint(x: size.width, y: y))
                        y += step
                    }
                    ctx.stroke(path, with: .color(ink.opacity(0.06)), lineWidth: 1)
                }
            }

            // SceneChrome (Top segmented progress + label)
            VStack(alignment: .leading, spacing: 10 * scale) {
                HStack(spacing: 6 * scale) {
                    ForEach(project.draft.scenes.indices, id: \.self) { idx in
                        GeometryReader { barGeo in
                            let dur = max(0.1, project.draft.scenes[idx].estimatedDurationSec)
                            let ratio: CGFloat = idx < selectedSceneIndex ? 1 : (idx == selectedSceneIndex ? min(1, max(0, CGFloat(sceneLocalTime / dur))) : 0)
                            ZStack(alignment: .leading) {
                                Capsule().fill(ink.opacity(0.18))
                                Capsule().fill(accent).frame(width: barGeo.size.width * ratio)
                            }
                        }
                        .frame(height: max(2.5, (isVertical ? 5.0 : 4.0) * scale))
                    }
                }
                HStack {
                    Text(project.draft.channel.uppercased())
                        .font(.system(size: max(7, (isVertical ? 16 : 14) * scale), weight: .bold, design: .monospaced))
                        .foregroundColor(ink.opacity(0.6))
                    Spacer()
                    if !scene.sectionLabel.isEmpty {
                        Text(scene.sectionLabel.uppercased())
                            .font(.system(size: max(7, (isVertical ? 16 : 14) * scale), weight: .bold, design: .monospaced))
                            .foregroundColor(ink)
                            .padding(.horizontal, 10 * scale)
                            .padding(.vertical, 4 * scale)
                            .background(surface)
                            .cornerRadius(6 * scale)
                    }
                }
            }
            .padding(.top, (isVertical ? 26.0 : 22.0) * scale)
            .padding(.leading, padLeft)
            .padding(.trailing, padRight)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)

            // Main Draggable Scene Content Block
            VStack {
                templateBodyView(scene: scene, scale: scale, surface: surface, accent: accent, ink: ink)
                    .scaleEffect(scene.textScale)
                    .offset(x: scene.contentOffsetX * scale, y: scene.contentOffsetY * scale)
                    .overlay(
                        RoundedRectangle(cornerRadius: 6)
                            .stroke(Color.blue.opacity(dragBaseContentOffset != nil ? 0.85 : 0.0), style: StrokeStyle(lineWidth: 1.5, dash: [4, 3]))
                    )
                    .contentShape(Rectangle())
                    .gesture(
                        DragGesture()
                            .onChanged { val in
                                if dragBaseContentOffset == nil {
                                    dragBaseContentOffset = CGSize(
                                        width: scene.contentOffsetX,
                                        height: scene.contentOffsetY
                                    )
                                }
                                guard let base = dragBaseContentOffset else { return }
                                var nx = base.width + val.translation.width / scale
                                var ny = base.height + val.translation.height / scale
                                // Snap to center within 14px
                                if abs(nx) < 14 { nx = 0; activeSnapX = true } else { activeSnapX = false }
                                if abs(ny) < 14 { ny = 0; activeSnapY = true } else { activeSnapY = false }
                                project.draft.scenes[selectedSceneIndex].contentOffsetX = (nx).rounded()
                                project.draft.scenes[selectedSceneIndex].contentOffsetY = (ny).rounded()
                            }
                            .onEnded { _ in
                                dragBaseContentOffset = nil
                                activeSnapX = false
                                activeSnapY = false
                            }
                    )
            }
            .padding(.top, padTop)
            .padding(.trailing, padRight)
            .padding(.bottom, padBottom)
            .padding(.leading, padLeft)
            .frame(width: canvasW, height: canvasH, alignment: .center)

            // Draggable Subtitle Overlay Preview
            if project.draft.subtitlesEnabled {
                subtitlePreviewOverlay(scale: scale, accent: accent)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottom)
                    .padding(.bottom, CGFloat(project.draft.safeBottomPx + 24) * scale)
                    .padding(.leading, padLeft)
                    .padding(.trailing, padRight)
                    .gesture(
                        DragGesture()
                            .onChanged { val in
                                if dragBaseSafeBottom == nil {
                                    dragBaseSafeBottom = Double(project.draft.safeBottomPx)
                                }
                                guard let base = dragBaseSafeBottom else { return }
                                let next = Int(max(40, min(900, base - val.translation.height / scale)))
                                project.draft.safeBottomPx = next
                            }
                            .onEnded { _ in dragBaseSafeBottom = nil }
                    )
            }

            // Snap Center Guides
            if activeSnapX {
                Rectangle().fill(Color.cyan.opacity(0.7)).frame(width: 1, height: canvasH)
            }
            if activeSnapY {
                Rectangle().fill(Color.cyan.opacity(0.7)).frame(width: canvasW, height: 1)
            }

            // Safe Zone Guide Overlay
            if showSafeZones {
                ZStack {
                    // Right social zone
                    if isVertical {
                        Rectangle()
                            .fill(Color.red.opacity(0.10))
                            .frame(width: padRight, height: canvasH)
                            .frame(maxWidth: .infinity, alignment: .trailing)
                    }
                    // Bottom 20% zone
                    Rectangle()
                        .fill(Color.red.opacity(0.10))
                        .frame(width: canvasW, height: padBottom)
                        .frame(maxHeight: .infinity, alignment: .bottom)

                    // Inner safe-area outline
                    Rectangle()
                        .stroke(Color.cyan.opacity(0.55), style: StrokeStyle(lineWidth: 1, dash: [5, 4]))
                        .padding(.top, padTop)
                        .padding(.trailing, padRight)
                        .padding(.bottom, padBottom)
                        .padding(.leading, padLeft)
                }
                .allowsHitTesting(false)
            }
        }
        .frame(width: canvasW, height: canvasH)
        .clipped()
        .cornerRadius(10)
        .overlay(
            RoundedRectangle(cornerRadius: 10)
                .stroke(Color.white.opacity(0.18), lineWidth: 1)
        )
        .shadow(color: .black.opacity(0.45), radius: 12)
    }

    // MARK: - Scene Template Renderers

    @ViewBuilder
    private func templateBodyView(scene: DraftScene, scale: CGFloat, surface: Color, accent: Color, ink: Color) -> some View {
        switch scene.template {
        case .hookTitle:
            VStack(alignment: .leading, spacing: 22 * scale) {
                if !scene.mediaSrc.isEmpty {
                    draggableMediaCard(scene: scene, size: 196 * scale, scale: scale, surface: surface, ink: ink)
                }
                if !scene.kicker.isEmpty {
                    Text(scene.kicker)
                        .font(.system(size: max(8, 20 * scale), weight: .heavy, design: .monospaced))
                        .foregroundColor(accent)
                        .padding(.horizontal, 14 * scale)
                        .padding(.vertical, 5 * scale)
                        .background(accent.opacity(0.12))
                        .cornerRadius(999)
                }
                let rawTitle = scene.hookTitle.isEmpty ? scene.onScreenText : scene.hookTitle
                Text(rawTitle.replacingOccurrences(of: "\\n", with: "\n"))
                    .font(.system(size: max(14, 62 * scale), weight: .heavy))
                    .foregroundColor(ink)
                    .fixedSize(horizontal: false, vertical: true)
                RoundedRectangle(cornerRadius: 4)
                    .fill(accent)
                    .frame(width: 360 * scale, height: max(3, 6 * scale))
            }
            .frame(maxWidth: .infinity, alignment: .leading)

        case .barChart:
            let sparse = scene.bars.count <= 4
            VStack(alignment: .leading, spacing: 22 * scale) {
                HStack(spacing: 18 * scale) {
                    if !scene.mediaSrc.isEmpty {
                        draggableMediaCard(scene: scene, size: 96 * scale, scale: scale, surface: surface, ink: ink)
                    }
                    VStack(alignment: .leading, spacing: 6 * scale) {
                        if !scene.kicker.isEmpty {
                            Text(scene.kicker)
                                .font(.system(size: max(7, 20 * scale), weight: .heavy, design: .monospaced))
                                .foregroundColor(accent)
                        }
                        Text(scene.chartTitle.isEmpty ? scene.onScreenText : scene.chartTitle)
                            .font(.system(size: max(11, 44 * scale), weight: .heavy))
                            .foregroundColor(ink)
                    }
                }

                let maxVal = scene.chartMaxValue > 0 ? scene.chartMaxValue : max(1.0, scene.bars.map(\.value).max() ?? 1.0)
                VStack(alignment: .leading, spacing: (sparse ? 24 : 16) * scale) {
                    ForEach(scene.bars) { bar in
                        VStack(alignment: .leading, spacing: 8 * scale) {
                            HStack {
                                Text(bar.label)
                                    .font(.system(size: max(8, 25 * scale), weight: .bold))
                                    .foregroundColor(ink)
                                Spacer()
                                Text(String(format: "%.1f%@", bar.value, bar.unit))
                                    .font(.system(size: max(8, 24 * scale), weight: .heavy, design: .monospaced))
                                    .foregroundColor(ink)
                            }
                            GeometryReader { barGeo in
                                let ratio = min(1, max(0, bar.value / maxVal))
                                ZStack(alignment: .leading) {
                                    RoundedRectangle(cornerRadius: 10 * scale).fill(Color(hex: project.draft.backgroundHex))
                                    RoundedRectangle(cornerRadius: 10 * scale)
                                        .fill(Color(hex: bar.colorHex))
                                        .frame(width: barGeo.size.width * ratio)
                                }
                            }
                            .frame(height: max(12, (sparse ? 50 : 40) * scale))
                        }
                    }
                }
                .padding(24 * scale)
                .background(surface)
                .cornerRadius(18 * scale)
            }

        case .bulletList:
            let sparse = scene.bullets.count <= 3
            VStack(alignment: .leading, spacing: 22 * scale) {
                HStack(spacing: 18 * scale) {
                    if !scene.mediaSrc.isEmpty {
                        draggableMediaCard(scene: scene, size: 96 * scale, scale: scale, surface: surface, ink: ink)
                    }
                    VStack(alignment: .leading, spacing: 6 * scale) {
                        if !scene.kicker.isEmpty {
                            Text(scene.kicker)
                                .font(.system(size: max(7, 20 * scale), weight: .heavy, design: .monospaced))
                                .foregroundColor(accent)
                        }
                        if !scene.listTitle.isEmpty {
                            Text(scene.listTitle)
                                .font(.system(size: max(11, 44 * scale), weight: .heavy))
                                .foregroundColor(ink)
                        }
                    }
                }
                ForEach(scene.bullets) { item in
                    HStack(alignment: .center, spacing: 16 * scale) {
                        Text(item.indexLabel)
                            .font(.system(size: max(8, 30 * scale), weight: .heavy, design: .monospaced))
                            .foregroundColor(ink.opacity(0.35))
                        VStack(alignment: .leading, spacing: 5 * scale) {
                            HStack(spacing: 8 * scale) {
                                if !item.imageSrc.isEmpty, let img = resolvePreviewNSImage(item.imageSrc) {
                                    Image(nsImage: img).resizable().aspectRatio(contentMode: .fit)
                                        .frame(width: max(12, 36 * scale), height: max(12, 36 * scale))
                                } else {
                                    Text(item.icon).font(.system(size: max(9, 24 * scale)))
                                }
                                Text(item.text)
                                    .font(.system(size: max(9, 26 * scale), weight: .bold))
                                    .foregroundColor(ink)
                            }
                            if !item.subtext.isEmpty {
                                Text(item.subtext)
                                    .font(.system(size: max(7, 21 * scale)))
                                    .foregroundColor(ink.opacity(0.78))
                            }
                        }
                        Spacer(minLength: 0)
                    }
                    .padding((sparse ? 24 : 18) * scale)
                    .background(Color(hex: item.colorHex))
                    .cornerRadius(16 * scale)
                }
            }

        case .comparisonSplit:
            VStack(alignment: .leading, spacing: 20 * scale) {
                if !scene.kicker.isEmpty {
                    Text(scene.kicker)
                        .font(.system(size: max(7, 20 * scale), weight: .heavy, design: .monospaced))
                        .foregroundColor(accent)
                        .padding(.horizontal, 12 * scale)
                        .padding(.vertical, 5 * scale)
                        .background(accent.opacity(0.12))
                        .cornerRadius(999)
                }
                if !scene.onScreenText.isEmpty {
                    Text(scene.onScreenText)
                        .font(.system(size: max(11, 46 * scale), weight: .heavy))
                        .foregroundColor(ink)
                        .fixedSize(horizontal: false, vertical: true)
                }
                HStack(alignment: .top, spacing: 18 * scale) {
                    comparisonCol(label: scene.leftLabel, imgPath: scene.leftImageSrc, specs: scene.leftSpecs, isWinner: scene.winner == "left", scale: scale, surface: surface, accent: accent, ink: ink)
                    comparisonCol(label: scene.rightLabel, imgPath: scene.rightImageSrc, specs: scene.rightSpecs, isWinner: scene.winner == "right", scale: scale, surface: surface, accent: accent, ink: ink)
                }
            }

        case .outroCta:
            VStack(spacing: 24 * scale) {
                if !scene.mediaSrc.isEmpty {
                    draggableMediaCard(scene: scene, size: 128 * scale, scale: scale, surface: surface, ink: ink)
                }
                Text(scene.ctaText.replacingOccurrences(of: "\\n", with: "\n"))
                    .font(.system(size: max(12, 48 * scale), weight: .heavy))
                    .foregroundColor(ink)
                    .multilineTextAlignment(.center)
                    .padding(24 * scale)
                    .frame(maxWidth: .infinity)
                    .background(surface)
                    .cornerRadius(20 * scale)
                if !scene.ctaSubtext.isEmpty {
                    Text(scene.ctaSubtext)
                        .font(.system(size: max(9, 26 * scale), weight: .bold))
                        .foregroundColor(Color(hex: "#1D1B18"))
                        .padding(.horizontal, 22 * scale)
                        .padding(.vertical, 10 * scale)
                        .background(Color(hex: project.draft.accentSoftHex))
                        .cornerRadius(999)
                }
                RoundedRectangle(cornerRadius: 3).fill(accent).frame(width: 220 * scale, height: max(3, 5 * scale))
                if scene.showLogo {
                    if let logo = resolvePreviewNSImage(project.draft.logoSrc) {
                        Image(nsImage: logo).resizable().aspectRatio(contentMode: .fill)
                            .frame(width: max(20, 112 * scale), height: max(20, 112 * scale))
                            .cornerRadius(22 * scale)
                    }
                    if !scene.episodeLabel.isEmpty {
                        Text(scene.episodeLabel)
                            .font(.system(size: max(7, 18 * scale), weight: .bold, design: .monospaced))
                            .foregroundColor(ink.opacity(0.68))
                    }
                }
            }
            .frame(maxWidth: .infinity)

        case .promptTerminal:
            VStack(alignment: .leading, spacing: 20 * scale) {
                HStack(spacing: 16 * scale) {
                    if !scene.mediaSrc.isEmpty {
                        draggableMediaCard(scene: scene, size: 96 * scale, scale: scale, surface: surface, ink: ink)
                    }
                    VStack(alignment: .leading, spacing: 6 * scale) {
                        if !scene.kicker.isEmpty {
                            Text(scene.kicker)
                                .font(.system(size: max(7, 20 * scale), weight: .heavy, design: .monospaced))
                                .foregroundColor(accent)
                        }
                        if !scene.onScreenText.isEmpty {
                            Text(scene.onScreenText)
                                .font(.system(size: max(11, 44 * scale), weight: .heavy))
                                .foregroundColor(ink)
                        }
                    }
                }
                VStack(alignment: .leading, spacing: 0) {
                    HStack(spacing: 8 * scale) {
                        Circle().fill(Color.red.opacity(0.8)).frame(width: max(5, 13 * scale), height: max(5, 13 * scale))
                        Circle().fill(Color.yellow.opacity(0.8)).frame(width: max(5, 13 * scale), height: max(5, 13 * scale))
                        Circle().fill(Color.green.opacity(0.8)).frame(width: max(5, 13 * scale), height: max(5, 13 * scale))
                        Text(scene.windowTitle)
                            .font(.system(size: max(7, 16 * scale), weight: .bold, design: .monospaced))
                            .foregroundColor(ink.opacity(0.7))
                            .padding(.leading, 8 * scale)
                        Spacer()
                    }
                    .padding(14 * scale)
                    .background(ink.opacity(0.06))

                    VStack(alignment: .leading, spacing: 14 * scale) {
                        ForEach(scene.promptBlocks) { blk in
                            VStack(alignment: .leading, spacing: 8 * scale) {
                                Text("[\(blk.tag)]")
                                    .font(.system(size: max(7, 16 * scale), weight: .heavy, design: .monospaced))
                                    .foregroundColor(Color(hex: "#1D1B18"))
                                    .padding(.horizontal, 12 * scale)
                                    .padding(.vertical, 5 * scale)
                                    .background(Color(hex: blk.colorHex))
                                    .cornerRadius(6 * scale)
                                Text(blk.text)
                                    .font(.system(size: max(8, 22 * scale), weight: .medium))
                                    .foregroundColor(ink)
                            }
                            .padding(18 * scale)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(Color(hex: project.draft.backgroundHex))
                            .cornerRadius(14 * scale)
                        }
                    }
                    .padding(20 * scale)
                }
                .background(surface)
                .cornerRadius(18 * scale)
                .overlay(RoundedRectangle(cornerRadius: 18 * scale).stroke(ink.opacity(0.22), lineWidth: 1.5))
            }

        case .stepFlow:
            VStack(alignment: .leading, spacing: 20 * scale) {
                HStack(spacing: 16 * scale) {
                    if !scene.mediaSrc.isEmpty {
                        draggableMediaCard(scene: scene, size: 96 * scale, scale: scale, surface: surface, ink: ink)
                    }
                    VStack(alignment: .leading, spacing: 6 * scale) {
                        if !scene.kicker.isEmpty {
                            Text(scene.kicker)
                                .font(.system(size: max(7, 20 * scale), weight: .heavy, design: .monospaced))
                                .foregroundColor(accent)
                        }
                        Text(scene.stepFlowTitle)
                            .font(.system(size: max(11, 44 * scale), weight: .heavy))
                            .foregroundColor(ink)
                    }
                }
                ForEach(Array(scene.steps.enumerated()), id: \.element.id) { idx, st in
                    let isLast = idx == scene.steps.count - 1
                    HStack(alignment: .center, spacing: 16 * scale) {
                        Text(st.step)
                            .font(.system(size: max(8, 24 * scale), weight: .heavy, design: .monospaced))
                            .foregroundColor(isLast ? .white : Color(hex: "#1D1B18"))
                            .frame(width: max(22, 68 * scale), height: max(22, 68 * scale))
                            .background(isLast ? accent : Color(hex: project.draft.accentSoftHex))
                            .cornerRadius(16 * scale)
                        VStack(alignment: .leading, spacing: 6 * scale) {
                            Text(st.title).font(.system(size: max(9, 26 * scale), weight: .bold)).foregroundColor(ink)
                            Text(st.desc).font(.system(size: max(7, 22 * scale))).foregroundColor(ink.opacity(0.78))
                        }
                        Spacer(minLength: 0)
                    }
                    .padding(22 * scale)
                    .background(surface)
                    .cornerRadius(16 * scale)
                }
            }

        case .statHighlight:
            VStack(spacing: 20 * scale) {
                if !scene.mediaSrc.isEmpty {
                    draggableMediaCard(scene: scene, size: 120 * scale, scale: scale, surface: surface, ink: ink)
                }
                if !scene.kicker.isEmpty {
                    Text(scene.kicker).font(.system(size: max(7, 20 * scale), weight: .heavy, design: .monospaced)).foregroundColor(accent)
                }
                Text("\(scene.statPrefix)\(Int(scene.statNumber))\(scene.statSuffix)")
                    .font(.system(size: max(24, 140 * scale), weight: .heavy, design: .monospaced))
                    .foregroundColor(accent)
                Text(scene.statLabel)
                    .font(.system(size: max(11, 44 * scale), weight: .heavy))
                    .foregroundColor(ink)
                    .multilineTextAlignment(.center)
                if !scene.statSubtext.isEmpty {
                    Text(scene.statSubtext).font(.system(size: max(8, 24 * scale))).foregroundColor(ink.opacity(0.78))
                }
            }
            .padding(36 * scale)
            .frame(maxWidth: .infinity)
            .background(surface)
            .cornerRadius(24 * scale)

        case .codeDiff:
            VStack(alignment: .leading, spacing: 18 * scale) {
                HStack(spacing: 16 * scale) {
                    if !scene.mediaSrc.isEmpty {
                        draggableMediaCard(scene: scene, size: 96 * scale, scale: scale, surface: surface, ink: ink)
                    }
                    VStack(alignment: .leading, spacing: 6 * scale) {
                        if !scene.kicker.isEmpty {
                            Text(scene.kicker).font(.system(size: max(7, 20 * scale), weight: .heavy, design: .monospaced)).foregroundColor(accent)
                        }
                        Text(scene.diffTitle).font(.system(size: max(11, 44 * scale), weight: .heavy)).foregroundColor(ink)
                    }
                }
                VStack(alignment: .leading, spacing: 8 * scale) {
                    Text("✕ \(scene.diffBeforeLabel)").font(.system(size: max(7, 16 * scale), weight: .heavy, design: .monospaced)).foregroundColor(accent)
                    Text(scene.diffBeforeText).font(.system(size: max(8, 22 * scale), design: .monospaced)).foregroundColor(ink.opacity(0.85))
                }
                .padding(22 * scale).frame(maxWidth: .infinity, alignment: .leading).background(surface).cornerRadius(16 * scale)
                VStack(alignment: .leading, spacing: 8 * scale) {
                    Text("✓ \(scene.diffAfterLabel)").font(.system(size: max(7, 16 * scale), weight: .heavy, design: .monospaced)).foregroundColor(Color(hex: "#1D1B18"))
                    Text(scene.diffAfterText).font(.system(size: max(8, 22 * scale), weight: .semibold, design: .monospaced)).foregroundColor(Color(hex: "#1D1B18"))
                }
                .padding(22 * scale).frame(maxWidth: .infinity, alignment: .leading).background(Color(hex: project.draft.accentSoftHex)).cornerRadius(16 * scale)
            }

        case .diagramFlow, .pitchDeck:
            VStack(alignment: .leading, spacing: 14 * scale) {
                HStack(spacing: 14 * scale) {
                    if !scene.mediaSrc.isEmpty {
                        draggableMediaCard(scene: scene, size: 88 * scale, scale: scale, surface: surface, ink: ink)
                    }
                    VStack(alignment: .leading, spacing: 6 * scale) {
                        if !scene.kicker.isEmpty {
                            Text(scene.kicker).font(.system(size: max(7, 20 * scale), weight: .heavy, design: .monospaced)).foregroundColor(accent)
                        }
                        Text(scene.diagramTitle).font(.system(size: max(11, 42 * scale), weight: .heavy)).foregroundColor(ink)
                    }
                }
                Text("\(scene.template == .pitchDeck ? "Đồ họa Pitch Deck" : "Sơ đồ kiến trúc") (\(scene.diagramLayout))")
                    .font(.system(size: max(8, 22 * scale), weight: .semibold, design: .monospaced))
                    .foregroundColor(ink.opacity(0.75))
                    .padding(24 * scale)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(surface)
                    .cornerRadius(18 * scale)
            }
        }
    }

    private func comparisonCol(label: String, imgPath: String, specs: [DraftSpecItem], isWinner: Bool, scale: CGFloat, surface: Color, accent: Color, ink: Color) -> some View {
        VStack(alignment: .leading, spacing: 16 * scale) {
            if isWinner {
                Text("★ KHUYÊN DÙNG")
                    .font(.system(size: max(6, 14 * scale), weight: .heavy, design: .monospaced))
                    .foregroundColor(.white)
                    .padding(.horizontal, 10 * scale)
                    .padding(.vertical, 3 * scale)
                    .background(accent)
                    .cornerRadius(999)
                    .frame(maxWidth: .infinity, alignment: .center)
            }
            Text(label)
                .font(.system(size: max(8, 26 * scale), weight: .heavy))
                .foregroundColor(isWinner ? accent : ink)
                .frame(maxWidth: .infinity, alignment: .center)
                .multilineTextAlignment(.center)

            if !imgPath.isEmpty, let img = resolvePreviewNSImage(imgPath) {
                Image(nsImage: img).resizable().aspectRatio(contentMode: .fit)
                    .frame(height: max(24, 112 * scale))
                    .frame(maxWidth: .infinity)
            }

            ForEach(specs) { spec in
                VStack(alignment: .leading, spacing: 3) {
                    Text(spec.key).font(.system(size: max(6, 15 * scale), weight: .bold, design: .monospaced)).foregroundColor(ink.opacity(0.6))
                    Text(spec.value).font(.system(size: max(8, 22 * scale), weight: .semibold)).foregroundColor(ink)
                }
                .padding(10 * scale)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color(hex: project.draft.backgroundHex))
                .cornerRadius(10 * scale)
            }
        }
        .padding(22 * scale)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(surface)
        .cornerRadius(18 * scale)
        .overlay(
            RoundedRectangle(cornerRadius: 18 * scale)
                .stroke(isWinner ? accent : ink.opacity(0.18), lineWidth: isWinner ? 2.5 : 1.5)
        )
    }

    private func draggableMediaCard(scene: DraftScene, size: CGFloat, scale: CGFloat, surface: Color, ink: Color) -> some View {
        let img = resolvePreviewNSImage(scene.mediaSrc) ?? resolvePreviewNSImage("images/icon_ai.svg")
        return Group {
            if let img {
                Image(nsImage: img)
                    .resizable()
                    .interpolation(.high)
                    .aspectRatio(contentMode: .fit)
                    .frame(width: max(24, size), height: max(24, size))
                    .padding(12 * scale)
                    .background(surface)
                    .cornerRadius(14 * scale)
                    .overlay(
                        RoundedRectangle(cornerRadius: 14 * scale)
                            .stroke(dragBaseMediaOffset != nil ? Color.orange : ink.opacity(0.18), lineWidth: dragBaseMediaOffset != nil ? 2 : 1)
                    )
                    .scaleEffect(scene.mediaScale)
                    .offset(x: scene.mediaOffsetX * scale, y: scene.mediaOffsetY * scale)
                    .highPriorityGesture(
                        DragGesture()
                            .onChanged { val in
                                if dragBaseMediaOffset == nil {
                                    dragBaseMediaOffset = CGSize(width: scene.mediaOffsetX, height: scene.mediaOffsetY)
                                }
                                guard let base = dragBaseMediaOffset else { return }
                                project.draft.scenes[selectedSceneIndex].mediaOffsetX = (base.width + val.translation.width / scale).rounded()
                                project.draft.scenes[selectedSceneIndex].mediaOffsetY = (base.height + val.translation.height / scale).rounded()
                            }
                            .onEnded { _ in dragBaseMediaOffset = nil }
                    )
            }
        }
    }

    private func subtitlePreviewOverlay(scale: CGFloat, accent: Color) -> some View {
        let words = project.previewSubtitleWords
        let activeIdx = words.firstIndex(where: { currentTime >= $0.start && currentTime < $0.end }) ?? -1
        let sampleLine: String
        if words.isEmpty {
            sampleLine = "Phụ đề mẫu (kéo lên/xuống để chỉnh vị trí)"
        } else {
            let startIdx = max(0, activeIdx - 3)
            let endIdx = min(words.count, max(0, activeIdx) + 4)
            sampleLine = words[startIdx..<endIdx].map(\.word).joined(separator: " ")
        }

        let fontSize: CGFloat = max(8.0, 26.0 * scale)
        let fgColor: Color = words.isEmpty ? accent.opacity(0.85) : accent
        let hPad: CGFloat = 10.0 * scale
        let vPad: CGFloat = 4.0 * scale
        let corner: CGFloat = 6.0 * scale

        return Text(sampleLine)
            .font(.system(size: fontSize, weight: .bold))
            .foregroundColor(fgColor)
            .padding(.horizontal, hPad)
            .padding(.vertical, vPad)
            .background(Color.black.opacity(0.45))
            .cornerRadius(corner)
            .overlay(
                RoundedRectangle(cornerRadius: corner)
                    .stroke(Color.orange.opacity(0.75), style: StrokeStyle(lineWidth: 1, dash: [3, 2]))
            )
    }

    private func resolvePreviewNSImage(_ relPath: String) -> NSImage? {
        let clean = relPath.replacingOccurrences(of: "images/", with: "")
        let url = project.studioImagesDir.appendingPathComponent(clean)
        return NSImage(contentsOf: url)
    }
}
