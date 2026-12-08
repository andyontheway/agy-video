import SwiftUI
import AppKit

// MARK: - Presets & Enums

enum AspectPreset: String, CaseIterable, Identifiable {
    case vertical9x16 = "9:16 Dọc (1080×1920)"
    case horizontal16x9 = "16:9 Ngang (1920×1080)"
    case square1x1 = "1:1 Vuông (1080×1080)"

    var id: String { rawValue }

    var width: Int {
        switch self {
        case .vertical9x16, .square1x1: return 1080
        case .horizontal16x9: return 1920
        }
    }

    var height: Int {
        switch self {
        case .vertical9x16: return 1920
        case .horizontal16x9, .square1x1: return 1080
        }
    }
}

enum ThemePreset: String, CaseIterable, Identifiable {
    case designedToScale = "Designed-to-Scale (Sáng)"
    case neuralCyber = "Neural Cyber (Tối Neon)"
    case midnightMinimal = "Midnight Minimal (Tối Tím)"
    case antigravityOrbital = "Antigravity Orbital (Không gian Ion)"
    case custom = "Tuỳ chỉnh màu"

    var id: String { rawValue }
}

enum BackgroundPreset: String, CaseIterable, Identifiable {
    case minimalGrid = "minimal_grid"
    case auroraMesh = "aurora_mesh"
    case cyberMatrix = "cyber_matrix"
    case satinWaves = "satin_waves"
    case tactilePaper = "tactile_paper"
    case bokehOrbs = "bokeh_orbs"
    case orbitalAntigravity = "orbital_antigravity"

    var id: String { rawValue }

    var displayName: String {
        switch self {
        case .minimalGrid: return "Minimal Grid (Lưới mảnh)"
        case .auroraMesh: return "Aurora Mesh (Cực quang động)"
        case .cyberMatrix: return "Cyber Matrix (Radar số)"
        case .satinWaves: return "Satin Waves (Sóng lụa)"
        case .tactilePaper: return "Tactile Paper (Giấy kỹ thuật)"
        case .bokehOrbs: return "Bokeh Orbs (Hạt sáng mờ)"
        case .orbitalAntigravity: return "Orbital Antigravity (Quỹ đạo Không gian)"
        }
    }
}

enum SurfaceEffectPreset: String, CaseIterable, Identifiable {
    case none = "none"
    case glass = "glass"
    case neumorphism = "neumorphism"
    case dropShadow = "drop_shadow"
    case glow = "glow"
    case gradientOverlay = "gradient_overlay"
    case outerGlow = "outer_glow"
    case innerShadow = "inner_shadow"
    case bevelEmboss = "bevel_emboss"
    case satin = "satin"
    case textureOverlay = "texture_overlay"
    case orbitalHud = "orbital_hud"

    var id: String { rawValue }

    var badge: String {
        switch self {
        case .none: return "00"
        case .glass: return "01"
        case .neumorphism: return "02"
        case .dropShadow: return "03"
        case .glow: return "04"
        case .gradientOverlay: return "05"
        case .outerGlow: return "06"
        case .innerShadow: return "07"
        case .bevelEmboss: return "08"
        case .satin: return "09"
        case .textureOverlay: return "10"
        case .orbitalHud: return "11"
        }
    }

    var displayName: String {
        switch self {
        case .none: return "00. Mặc định (Sạch)"
        case .glass: return "01. Glass Effect (Kính mờ)"
        case .neumorphism: return "02. Neumorphism (Nổi mềm)"
        case .dropShadow: return "03. Drop Shadow (Bóng đổ)"
        case .glow: return "04. Glow Effect (Viền sáng)"
        case .gradientOverlay: return "05. Gradient Overlay (Chuyển sắc)"
        case .outerGlow: return "06. Outer Glow (Hào quang)"
        case .innerShadow: return "07. Inner Shadow (Dập chìm)"
        case .bevelEmboss: return "08. Bevel & Emboss (Vát 3D)"
        case .satin: return "09. Satin Effect (Ánh lụa)"
        case .textureOverlay: return "10. Texture Overlay (Vân giấy)"
        case .orbitalHud: return "11. Orbital HUD (Kính Không gian + Góc kỹ thuật)"
        }
    }

    var shortTitle: String {
        switch self {
        case .none: return "Default"
        case .glass: return "Glass"
        case .neumorphism: return "Neumorph"
        case .dropShadow: return "Shadow"
        case .glow: return "Glow"
        case .gradientOverlay: return "Gradient"
        case .outerGlow: return "OuterGlow"
        case .innerShadow: return "Inner"
        case .bevelEmboss: return "Bevel 3D"
        case .satin: return "Satin"
        case .textureOverlay: return "Texture"
        case .orbitalHud: return "OrbitalHUD"
        }
    }
}

enum VfxPreset: String, CaseIterable, Identifiable {
    case none = "none"
    case sakura = "sakura"
    case cyberRain = "cyber_rain"
    case bokehGlow = "bokeh_glow"
    case filmGrain = "film_grain"
    case antigravityFloat = "antigravity_float"

    var id: String { rawValue }

    var displayName: String {
        switch self {
        case .none: return "Không có hạt VFX"
        case .sakura: return "Sakura Petals (Hoa rơi)"
        case .cyberRain: return "Cyber Data Rain (Mưa số)"
        case .bokehGlow: return "Bokeh Glow (Hạt sáng bay)"
        case .filmGrain: return "Film Grain (Nhiễu điện ảnh)"
        case .antigravityFloat: return "Antigravity Ion Float (Hạt bay ngược)"
        }
    }
}

enum StudioStylePack: String, CaseIterable, Identifiable {
    case glassAurora = "glass_aurora"
    case tactileSatin = "tactile_satin"
    case cyberOuterGlow = "cyber_outer_glow"
    case neumorphismClean = "neumorphism_clean"
    case warmBevel = "warm_bevel"
    case antigravityOrbital = "antigravity_orbital"

    var id: String { rawValue }

    var displayName: String {
        switch self {
        case .glassAurora: return "✨ Glass Aurora (Mặc định)"
        case .tactileSatin: return "📜 Tactile Paper + Satin"
        case .cyberOuterGlow: return "⚡ Cyber Matrix + Outer Glow"
        case .neumorphismClean: return "🧊 Neumorphism Clean"
        case .warmBevel: return "🎨 Warm Gradient + Bevel 3D"
        case .antigravityOrbital: return "🛸 Antigravity Orbital HUD"
        }
    }

    var bgPreset: BackgroundPreset {
        switch self {
        case .glassAurora: return .auroraMesh
        case .tactileSatin: return .tactilePaper
        case .cyberOuterGlow: return .cyberMatrix
        case .neumorphismClean: return .satinWaves
        case .warmBevel: return .bokehOrbs
        case .antigravityOrbital: return .orbitalAntigravity
        }
    }

    var surfaceEffect: SurfaceEffectPreset {
        switch self {
        case .glassAurora: return .glass
        case .tactileSatin: return .satin
        case .cyberOuterGlow: return .outerGlow
        case .neumorphismClean: return .neumorphism
        case .warmBevel: return .bevelEmboss
        case .antigravityOrbital: return .orbitalHud
        }
    }

    var vfxPreset: VfxPreset {
        switch self {
        case .glassAurora: return .bokehGlow
        case .tactileSatin: return .filmGrain
        case .cyberOuterGlow: return .cyberRain
        case .neumorphismClean: return .none
        case .warmBevel: return .bokehGlow
        case .antigravityOrbital: return .antigravityFloat
        }
    }

    var themePreset: ThemePreset {
        switch self {
        case .glassAurora, .tactileSatin, .neumorphismClean, .warmBevel:
            return .designedToScale
        case .cyberOuterGlow:
            return .neuralCyber
        case .antigravityOrbital:
            return .antigravityOrbital
        }
    }

    var vfxColorHex: String {
        switch self {
        case .cyberOuterGlow: return "#00FFC8"
        case .tactileSatin: return "#D0683A"
        case .antigravityOrbital: return "#38BDF8"
        default: return "#FFB7C5"
        }
    }
}

enum TtsVoice: String, CaseIterable, Identifiable {
    // Offline Local Neural (Piper TTS)
    case piperVais1000 = "piper:vi_VN-vais1000-medium"
    case piper25Hours = "piper:vi_VN-25hours_single-low"
    case piperVivos = "piper:vi_VN-vivos-x_low"
    case piperLessac = "piper:en_US-lessac-medium"
    case piperRyan = "piper:en_US-ryan-medium"

    // Cloud Neural (Edge Vietnamese)
    case namMinh = "vi-VN-NamMinhNeural"
    case hoaiMy = "vi-VN-HoaiMyNeural"

    // Cloud MultilingualNeural (Speaks Vietnamese & English naturally)
    case andrew = "en-US-AndrewMultilingualNeural"
    case brian = "en-US-BrianMultilingualNeural"
    case ava = "en-US-AvaMultilingualNeural"
    case emma = "en-US-EmmaMultilingualNeural"
    case william = "en-AU-WilliamMultilingualNeural"
    case remy = "fr-FR-RemyMultilingualNeural"
    case vivienne = "fr-FR-VivienneMultilingualNeural"
    case hyunsu = "ko-KR-HyunsuMultilingualNeural"

    var id: String { rawValue }

    var engine: String {
        rawValue.hasPrefix("piper:") ? "piper" : "edge"
    }

    var resolvedVoiceId: String {
        rawValue.hasPrefix("piper:") ? String(rawValue.dropFirst(6)) : rawValue
    }

    var displayName: String {
        switch self {
        case .piperVais1000: return "Piper Việt — VAIS1000 (Offline ⚡)"
        case .piper25Hours: return "Piper Việt — 25Hours (Offline ⚡)"
        case .piperVivos: return "Piper Việt — Vivos (Offline ⚡)"
        case .piperLessac: return "Piper English — Lessac (Offline ⚡)"
        case .piperRyan: return "Piper English — Ryan (Offline ⚡)"
        case .namMinh: return "Nam Minh — Edge (Nam - Việt)"
        case .hoaiMy: return "Hoài My — Edge (Nữ - Việt)"
        case .andrew: return "Andrew — Đa ngữ (Nam Trầm ấm)"
        case .brian: return "Brian — Đa ngữ (Nam Rõ nét)"
        case .ava: return "Ava — Đa ngữ (Nữ Truyền cảm)"
        case .emma: return "Emma — Đa ngữ (Nữ Mượt mà)"
        case .william: return "William — Đa ngữ (Nam Lịch lãm)"
        case .remy: return "Remy — Đa ngữ (Nam Pháp)"
        case .vivienne: return "Vivienne — Đa ngữ (Nữ Pháp)"
        case .hyunsu: return "Hyunsu — Đa ngữ (Nam Hàn)"
        }
    }

    var shortName: String {
        switch self {
        case .piperVais1000: return "Piper VAIS (Offline)"
        case .piper25Hours: return "Piper 25H (Offline)"
        case .piperVivos: return "Piper Vivos (Offline)"
        case .piperLessac: return "Piper Lessac (EN)"
        case .piperRyan: return "Piper Ryan (EN)"
        case .namMinh: return "Nam Minh"
        case .hoaiMy: return "Hoài My"
        case .andrew: return "Andrew"
        case .brian: return "Brian"
        case .ava: return "Ava"
        case .emma: return "Emma"
        case .william: return "William"
        case .remy: return "Remy"
        case .vivienne: return "Vivienne"
        case .hyunsu: return "Hyunsu"
        }
    }
}

enum VoiceTonePreset: String, CaseIterable, Identifiable {
    case natural = "natural"
    case podcastWarm = "podcast_warm"
    case energetic = "energetic"
    case crisp = "crisp"

    var id: String { rawValue }

    var displayName: String {
        switch self {
        case .natural: return "Tự nhiên (Natural)"
        case .podcastWarm: return "Podcast Trầm Ấm"
        case .energetic: return "Review Sôi Nổi"
        case .crisp: return "Tin Tức Sắc Nét"
        }
    }
}

enum DraftTemplateType: String, CaseIterable, Identifiable {
    case hookTitle = "hook_title"
    case barChart = "bar_chart"
    case bulletList = "bullet_list"
    case comparisonSplit = "comparison_split"
    case outroCta = "outro_cta"
    case promptTerminal = "prompt_terminal"
    case stepFlow = "step_flow"
    case statHighlight = "stat_highlight"
    case codeDiff = "code_diff"
    case diagramFlow = "diagram_flow"
    case pitchDeck = "pitch_deck"

    var id: String { rawValue }

    var displayName: String {
        switch self {
        case .hookTitle: return "Hook Title (Mở đầu)"
        case .barChart: return "Bar Chart (Biểu đồ cột)"
        case .bulletList: return "Bullet List (Danh sách thẻ)"
        case .comparisonSplit: return "Comparison Split (So sánh 2 cột)"
        case .outroCta: return "Outro CTA (Kết thúc)"
        case .promptTerminal: return "Prompt Terminal (Cửa sổ Prompt)"
        case .stepFlow: return "Step Flow (Quy trình 3–4 bước)"
        case .statHighlight: return "Stat Highlight (Số liệu KPI lớn)"
        case .codeDiff: return "Code / Prompt Diff (Trước vs Sau)"
        case .diagramFlow: return "Diagram Flow (Sơ đồ kiến trúc)"
        case .pitchDeck: return "Pitch Deck (Đồ họa tài chính)"
        }
    }
}

enum SfxOption: String, CaseIterable, Identifiable {
    case none = "none"
    case whoosh = "whoosh"
    case swooshFast = "swoosh_fast"
    case impact = "impact"
    case pop = "pop"
    case chime = "chime"
    case click = "click"
    case rise = "rise"
    case glitch = "glitch"
    case error = "error"
    case success = "success"
    case typing = "typing"
    case notification = "notification"

    var id: String { rawValue }
}

enum StandardIconAsset: String, CaseIterable, Identifiable {
    case ai = "images/icon_ai.svg"
    case chip = "images/icon_chip.svg"
    case code = "images/icon_code.svg"
    case cloud = "images/icon_cloud.svg"
    case security = "images/icon_security.svg"
    case money = "images/icon_money.svg"
    case workflow = "images/icon_workflow.svg"
    case mac = "images/icon_mac.svg"
    case pc = "images/icon_pc.svg"
    case video = "images/icon_video.svg"
    case check = "images/badge_check.svg"
    case cross = "images/badge_cross.svg"
    case warning = "images/badge_warning.svg"
    case trophy = "images/badge_trophy.svg"

    var id: String { rawValue }

    var label: String {
        rawValue.replacingOccurrences(of: "images/", with: "")
    }
}

// MARK: - Nested Draft Models

struct DraftBarItem: Identifiable, Equatable {
    let id = UUID()
    var label: String
    var value: Double
    var unit: String = ""
    var colorHex: String = "#CFE3B2"
    var note: String = ""
}

struct DraftBulletItem: Identifiable, Equatable {
    let id = UUID()
    var indexLabel: String
    var text: String
    var subtext: String = ""
    var icon: String = "✦"
    var imageSrc: String = ""
    var colorHex: String = "#F9F2E8"
}

struct DraftSpecItem: Identifiable, Equatable {
    let id = UUID()
    var key: String
    var value: String
}

struct DraftPromptBlock: Identifiable, Equatable {
    let id = UUID()
    var tag: String
    var colorHex: String = "#CFE3B2"
    var text: String
}

struct DraftStepItem: Identifiable, Equatable {
    let id = UUID()
    var step: String
    var title: String
    var desc: String
}

struct DraftScene: Identifiable, Equatable {
    var id = UUID()
    var sceneId: String
    var template: DraftTemplateType
    var sectionLabel: String = ""
    var kicker: String = ""
    var voiceover: String
    var onScreenText: String = ""
    var mediaSrc: String = ""
    var sfx: SfxOption = .click
    var voiceOverride: TtsVoice? = nil
    var customDurationSec: Double = 0 // 0 = auto from voiceover or audio

    // WYSIWYG interactive UI layout offsets (synced with Remotion ui_layout)
    var contentOffsetX: Double = 0
    var contentOffsetY: Double = 0
    var mediaOffsetX: Double = 0
    var mediaOffsetY: Double = 0
    var mediaScale: Double = 1.0
    var textScale: Double = 1.0

    // hook_title
    var hookTitle: String = ""
    var highlightWordsText: String = "" // comma-separated

    // bar_chart
    var chartTitle: String = ""
    var chartMaxValue: Double = 0 // 0 = auto
    var bars: [DraftBarItem] = []

    // bullet_list
    var listTitle: String = ""
    var bullets: [DraftBulletItem] = []

    // comparison_split
    var leftLabel: String = "PHƯƠNG ÁN A"
    var leftImageSrc: String = ""
    var leftSpecs: [DraftSpecItem] = []
    var rightLabel: String = "PHƯƠNG ÁN B"
    var rightImageSrc: String = ""
    var rightSpecs: [DraftSpecItem] = []
    var winner: String = "none" // left | right | none

    // outro_cta
    var ctaText: String = ""
    var ctaSubtext: String = "Comment bên dưới 👇"
    var showLogo: Bool = true
    var episodeLabel: String = "NEURAL SIGNAL"

    // prompt_terminal
    var windowTitle: String = "PROMPT_BUILDER // v1.0"
    var promptBlocks: [DraftPromptBlock] = []

    // step_flow
    var stepFlowTitle: String = "QUY TRÌNH 3 BƯỚC TỐI ƯU"
    var steps: [DraftStepItem] = []

    // stat_highlight
    var statNumber: Double = 80
    var statPrefix: String = ""
    var statSuffix: String = "%"
    var statLabel: String = "Hiệu quả tăng lên"
    var statSubtext: String = ""
    var statBadge: String = "AI WORKFLOW"

    // code_diff
    var diffTitle: String = "Trước vs Sau khi tối ưu"
    var diffBeforeLabel: String = "TRƯỚC (CHƯA TỐI ƯU)"
    var diffBeforeText: String = ""
    var diffAfterLabel: String = "SAU (CHUẨN XÁC)"
    var diffAfterText: String = ""

    // diagram_flow (also keeps raw JSON string for lossless vector/loop configs)
    var diagramTitle: String = "SƠ ĐỒ MINH HOẠ"
    var diagramLayout: String = "vertical_flow"
    var diagramRawJSON: String = ""

    var estimatedDurationSec: Double {
        if customDurationSec > 0 { return customDurationSec }
        return max(3.0, Double(voiceover.count) / 15.0)
    }
}

// MARK: - Main Video Draft

struct NewVideoDraft {
    var episodeId: String = "ep05_new_video"
    var episodeNumber: Int = 5
    var channel: String = "Neural Signal"
    var title: String = "Tiêu đề video mới"
    var subtitle: String = "Tech & AI Explainer"
    var topic: String = "AI & Technology"

    // Video params
    var aspectPreset: AspectPreset = .vertical9x16
    var fps: Int = 30
    var transitionFrames: Int = 10

    // Style & Theme
    var themePreset: ThemePreset = .designedToScale
    var bgPreset: BackgroundPreset = .auroraMesh
    var surfaceEffect: SurfaceEffectPreset = .glass
    var modeIsLight: Bool = true
    var backgroundHex: String = "#F4EBE0"
    var surfaceHex: String = "#F9F2E8"
    var surfaceAltHex: String = "#F6EFE4"
    var accentHex: String = "#D0683A"
    var accentSoftHex: String = "#CFE3B2"
    var inkHex: String = "#1D1B18"

    // Audio & Voice
    var ttsVoice: TtsVoice = .namMinh
    var voiceTone: VoiceTonePreset = .natural
    var voiceRatePercent: Double = 60 // -20 .. +80
    var playbackSpeed: Double = 1.6
    var totalAudioDurationSec: Double? = nil
    var bgmEnabled: Bool = true
    var bgmVolume: Double = 0.12

    // Subtitles & VFX
    var subtitlesEnabled: Bool = false
    var subtitleStyle: String = "word_highlight"
    var safeBottomPx: Int = 400
    var vfxPreset: VfxPreset = .bokehGlow
    var sakuraEnabled: Bool = false
    var sakuraIntensity: Double = 0.35
    var sakuraColorHex: String = "#FFB7C5"

    // Branding
    var logoSrc: String = "images/logo.jpg"
    var bannerSrc: String = "images/banner.jpg"

    // Scenes
    var scenes: [DraftScene] = []

    var voiceRateString: String {
        let rounded = Int(voiceRatePercent.rounded())
        return rounded >= 0 ? "+\(rounded)%" : "\(rounded)%"
    }

    var totalEstimatedSeconds: Double {
        if let totalAudio = totalAudioDurationSec, totalAudio > 0 {
            return totalAudio + 1.0
        }
        let sum = scenes.reduce(0.0) { $0 + $1.estimatedDurationSec }
        let overlap = Double(max(0, scenes.count - 1) * transitionFrames) / Double(max(1, fps))
        return max(1.0, sum - overlap)
    }

    mutating func applyThemePreset(_ preset: ThemePreset) {
        themePreset = preset
        switch preset {
        case .designedToScale:
            modeIsLight = true
            backgroundHex = "#F4EBE0"
            surfaceHex = "#F9F2E8"
            surfaceAltHex = "#F6EFE4"
            accentHex = "#D0683A"
            accentSoftHex = "#CFE3B2"
            inkHex = "#1D1B18"
        case .neuralCyber:
            modeIsLight = false
            backgroundHex = "#070B10"
            surfaceHex = "#111820"
            surfaceAltHex = "#1A2230"
            accentHex = "#00FFC8"
            accentSoftHex = "#0E7490"
            inkHex = "#FFFFFF"
        case .midnightMinimal:
            modeIsLight = false
            backgroundHex = "#0D0B14"
            surfaceHex = "#171324"
            surfaceAltHex = "#211C33"
            accentHex = "#A78BFA"
            accentSoftHex = "#4C1D95"
            inkHex = "#F8FAFC"
        case .antigravityOrbital:
            modeIsLight = false
            backgroundHex = "#060913"
            surfaceHex = "#0F1629"
            surfaceAltHex = "#17223B"
            accentHex = "#38BDF8"
            accentSoftHex = "#A7F3D0"
            inkHex = "#F8FAFC"
        case .custom:
            break
        }
    }

    mutating func applyStylePack(_ pack: StudioStylePack, includeColors: Bool = true) {
        bgPreset = pack.bgPreset
        surfaceEffect = pack.surfaceEffect
        vfxPreset = pack.vfxPreset
        sakuraEnabled = (pack.vfxPreset == .sakura)
        sakuraColorHex = pack.vfxColorHex
        if includeColors {
            applyThemePreset(pack.themePreset)
        }
    }

    /// Automatically picks matching built-in SVG icons for scenes that have no media_src yet.
    @discardableResult
    mutating func autoAssignMediaIfMissing(overwriteExisting: Bool = false) -> Int {
        var updated = 0
        for idx in scenes.indices {
            if !overwriteExisting && !scenes[idx].mediaSrc.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
                continue
            }
            if scenes[idx].template == .comparisonSplit {
                if scenes[idx].leftImageSrc.isEmpty { scenes[idx].leftImageSrc = "images/badge_cross.svg" }
                if scenes[idx].rightImageSrc.isEmpty { scenes[idx].rightImageSrc = "images/badge_check.svg" }
                continue
            }
            let text = "\(scenes[idx].kicker) \(scenes[idx].onScreenText) \(scenes[idx].voiceover)".lowercased()
            let chosen: String
            if text.contains("tiền") || text.contains("giá") || text.contains("triệu") || text.contains("chi phí") || text.contains("miễn phí") || text.contains("free") {
                chosen = "images/icon_money.svg"
            } else if text.contains("bảo mật") || text.contains("lộ") || text.contains("rủi ro") || text.contains("cảnh báo") || text.contains("sai lầm") {
                chosen = "images/icon_security.svg"
            } else if text.contains("mac") || text.contains("laptop") {
                chosen = "images/icon_mac.svg"
            } else if text.contains("pc") || text.contains("máy tính") {
                chosen = "images/icon_pc.svg"
            } else if text.contains("chip") || text.contains("ram") || text.contains("gpu") || text.contains("vram") || text.contains("phần cứng") {
                chosen = "images/icon_chip.svg"
            } else if text.contains("code") || text.contains("prompt") || text.contains("câu lệnh") || text.contains("lập trình") {
                chosen = "images/icon_code.svg"
            } else if text.contains("cloud") || text.contains("server") || text.contains("mạng") {
                chosen = "images/icon_cloud.svg"
            } else if text.contains("quy trình") || text.contains("bước") || text.contains("workflow") || scenes[idx].template == .stepFlow {
                chosen = "images/icon_workflow.svg"
            } else if scenes[idx].template == .outroCta {
                chosen = "images/badge_trophy.svg"
            } else if scenes[idx].template == .barChart {
                chosen = "images/icon_money.svg"
            } else {
                chosen = "images/icon_ai.svg"
            }
            scenes[idx].mediaSrc = chosen
            updated += 1
        }
        return updated
    }

    mutating func allocateFramesForTotalAudio(durationSec: Double) {
        guard !scenes.isEmpty else { return }
        let totalTarget = Int((durationSec * Double(fps)).rounded()) + max(0, scenes.count - 1) * transitionFrames
        let fixedFrames = scenes.map { s -> Int? in
            s.customDurationSec > 0 ? max(30, Int((s.customDurationSec * Double(fps)).rounded()) + transitionFrames) : nil
        }
        let fixedSum = fixedFrames.compactMap { $0 }.reduce(0, +)
        let remainingTarget = max(90, totalTarget - fixedSum)

        let autoIndices = scenes.indices.filter { fixedFrames[$0] == nil }
        let weightSum = max(1, autoIndices.reduce(0) { $0 + max(1, scenes[$1].voiceover.count) })

        for idx in autoIndices {
            let w = max(1, scenes[idx].voiceover.count)
            let sec = (Double(remainingTarget) * Double(w) / Double(weightSum)) / Double(fps)
            scenes[idx].customDurationSec = (sec * 10).rounded() / 10.0
        }
    }

    /// Converts draft into valid schema.json v1.0 JSON string.
    func toStudioJSONString(includeVoiceoverSrc: Bool = true) -> String? {
        let sanitizedId = episodeId
            .lowercased()
            .replacingOccurrences(of: "[^a-z0-9_]", with: "_", options: .regularExpression)
        let safeId = sanitizedId.isEmpty ? "ep_custom" : sanitizedId

        var cumSec = 0.0
        var startFrames: [Int] = [0]
        if scenes.count > 1 {
            for idx in 0..<(scenes.count - 1) {
                cumSec += scenes[idx].estimatedDurationSec
                startFrames.append(Int(((cumSec - 0.12) * Double(fps)).rounded()))
            }
        }
        let estimatedTotalSec = cumSec + (scenes.last?.estimatedDurationSec ?? 3.0) + 1.0
        let targetTotalSec = max(estimatedTotalSec, (totalAudioDurationSec ?? 0) + 1.0)
        let targetTotalFrames = max(60, Int((targetTotalSec * Double(fps)).rounded()))

        var sceneDicts: [[String: Any]] = []
        for (idx, scene) in scenes.enumerated() {
            var visualData: [String: Any] = [:]
            switch scene.template {
            case .hookTitle:
                visualData["title"] = scene.hookTitle.isEmpty ? scene.onScreenText : scene.hookTitle
                let words = scene.highlightWordsText
                    .split(separator: ",")
                    .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
                    .filter { !$0.isEmpty }
                visualData["highlight_words"] = words
            case .barChart:
                visualData["chart_title"] = scene.chartTitle
                if scene.chartMaxValue > 0 {
                    visualData["max_value"] = scene.chartMaxValue
                }
                visualData["bars"] = scene.bars.map { b -> [String: Any] in
                    var d: [String: Any] = [
                        "label": b.label,
                        "value": b.value,
                        "unit": b.unit,
                        "color": b.colorHex
                    ]
                    if !b.note.isEmpty { d["note"] = b.note }
                    return d
                }
            case .bulletList:
                visualData["list_title"] = scene.listTitle
                visualData["items"] = scene.bullets.map { item -> [String: Any] in
                    var d: [String: Any] = [
                        "index_label": item.indexLabel,
                        "text": item.text,
                        "subtext": item.subtext,
                        "icon": item.icon,
                        "color": item.colorHex
                    ]
                    if !item.imageSrc.isEmpty { d["image_src"] = item.imageSrc }
                    return d
                }
            case .comparisonSplit:
                var leftDict: [String: Any] = [
                    "label": scene.leftLabel,
                    "specs": scene.leftSpecs.map { ["key": $0.key, "value": $0.value] }
                ]
                if !scene.leftImageSrc.isEmpty { leftDict["image_src"] = scene.leftImageSrc }

                var rightDict: [String: Any] = [
                    "label": scene.rightLabel,
                    "specs": scene.rightSpecs.map { ["key": $0.key, "value": $0.value] }
                ]
                if !scene.rightImageSrc.isEmpty { rightDict["image_src"] = scene.rightImageSrc }

                visualData["left"] = leftDict
                visualData["right"] = rightDict
                visualData["winner"] = scene.winner
            case .outroCta:
                visualData["cta_text"] = scene.ctaText
                visualData["cta_subtext"] = scene.ctaSubtext
                visualData["show_logo"] = scene.showLogo
                visualData["episode_label"] = scene.episodeLabel
            case .promptTerminal:
                visualData["window_title"] = scene.windowTitle
                visualData["blocks"] = scene.promptBlocks.map {
                    ["tag": $0.tag, "color": $0.colorHex, "text": $0.text]
                }
            case .stepFlow:
                visualData["title"] = scene.stepFlowTitle
                visualData["steps"] = scene.steps.map {
                    ["step": $0.step, "title": $0.title, "desc": $0.desc]
                }
            case .statHighlight:
                visualData["number"] = scene.statNumber
                visualData["prefix"] = scene.statPrefix
                visualData["suffix"] = scene.statSuffix
                visualData["label"] = scene.statLabel
                visualData["subtext"] = scene.statSubtext
                visualData["badge"] = scene.statBadge
            case .codeDiff:
                visualData["title"] = scene.diffTitle
                visualData["before_label"] = scene.diffBeforeLabel
                visualData["before_text"] = scene.diffBeforeText
                visualData["after_label"] = scene.diffAfterLabel
                visualData["after_text"] = scene.diffAfterText
            case .diagramFlow:
                if !scene.diagramRawJSON.isEmpty,
                   let dData = scene.diagramRawJSON.data(using: .utf8),
                   let parsedVD = try? JSONSerialization.jsonObject(with: dData) as? [String: Any] {
                    visualData = parsedVD
                }
                visualData["title"] = scene.diagramTitle
                if visualData["layout"] == nil {
                    visualData["layout"] = scene.diagramLayout
                }
            case .pitchDeck:
                if !scene.diagramRawJSON.isEmpty,
                   let dData = scene.diagramRawJSON.data(using: .utf8),
                   let parsedVD = try? JSONSerialization.jsonObject(with: dData) as? [String: Any] {
                    visualData = parsedVD
                }
                if visualData["title"] == nil && !scene.diagramTitle.isEmpty {
                    visualData["title"] = scene.diagramTitle
                }
            }

            let isLast = (idx == scenes.count - 1)
            let frames: Int
            if isLast {
                frames = max(60, targetTotalFrames - startFrames[idx])
            } else {
                frames = max(60, (startFrames[idx + 1] - startFrames[idx]) + transitionFrames)
            }
            var sDict: [String: Any] = [
                "scene_id": scene.sceneId.isEmpty ? "scene_\(idx + 1)" : scene.sceneId,
                "order": idx + 1,
                "template": scene.template.rawValue,
                "section_label": scene.sectionLabel,
                "kicker": scene.kicker,
                "voiceover": scene.voiceover,
                "on_screen_text": scene.onScreenText,
                "sfx": scene.sfx.rawValue,
                "duration_in_frames": frames,
                "visual_data": visualData
            ]
            if scene.customDurationSec > 0 {
                sDict["duration_sec"] = scene.customDurationSec
            }
            if !scene.mediaSrc.isEmpty {
                sDict["media_src"] = scene.mediaSrc
            }
            if let vOverride = scene.voiceOverride {
                sDict["voice_override"] = vOverride.rawValue
            }
            if scene.contentOffsetX != 0 || scene.contentOffsetY != 0 ||
               scene.mediaOffsetX != 0 || scene.mediaOffsetY != 0 ||
               abs(scene.mediaScale - 1.0) > 0.01 || abs(scene.textScale - 1.0) > 0.01 {
                sDict["ui_layout"] = [
                    "content_offset_x": scene.contentOffsetX,
                    "content_offset_y": scene.contentOffsetY,
                    "media_offset_x": scene.mediaOffsetX,
                    "media_offset_y": scene.mediaOffsetY,
                    "media_scale": scene.mediaScale,
                    "text_scale": scene.textScale
                ]
            }
            sceneDicts.append(sDict)
        }

        var audioDict: [String: Any] = [
            "voice_id": ttsVoice.rawValue,
            "voice_tone": voiceTone.rawValue,
            "voice_rate": voiceRateString,
            "playback_speed": playbackSpeed,
            "tail_padding_sec": 1.0,
            "bgm_volume_during_vo": bgmVolume,
            "bgm_volume_idle": min(1.0, bgmVolume * 2.0)
        ]
        if let totalDur = totalAudioDurationSec, totalDur > 0 {
            audioDict["total_duration_sec"] = totalDur
        }
        if includeVoiceoverSrc {
            audioDict["voiceover_src"] = "audio/voiceover.mp3"
        }
        if bgmEnabled {
            audioDict["bgm_src"] = "audio/ambient_pad.wav"
        }

        let root: [String: Any] = [
            "id": safeId,
            "episode_number": episodeNumber,
            "channel": channel,
            "title": title,
            "subtitle": subtitle,
            "topic": topic,
            "template_version": "1.0",
            "video": [
                "width": aspectPreset.width,
                "height": aspectPreset.height,
                "fps": fps,
                "transition_frames": transitionFrames
            ],
            "style": [
                "mode": modeIsLight ? "light" : "dark",
                "background": backgroundHex,
                "surface": surfaceHex,
                "surface_alt": surfaceAltHex,
                "accent": accentHex,
                "accent_soft": accentSoftHex,
                "ink": inkHex,
                "font_heading": "Be Vietnam Pro",
                "font_mono": "JetBrains Mono",
                "bg_preset": bgPreset.rawValue,
                "surface_effect": surfaceEffect.rawValue
            ],
            "audio": audioDict,
            "subtitles": [
                "enabled": subtitlesEnabled,
                "style": subtitleStyle,
                "safe_bottom_px": safeBottomPx
            ],
            "vfx": [
                "preset": (vfxPreset == .none && sakuraEnabled) ? VfxPreset.sakura.rawValue : vfxPreset.rawValue,
                "intensity": sakuraIntensity,
                "color": sakuraColorHex,
                "sakura": [
                    "enabled": sakuraEnabled || vfxPreset == .sakura,
                    "intensity": sakuraIntensity,
                    "color": sakuraColorHex
                ]
            ],
            "branding": [
                "logo_src": logoSrc,
                "banner_src": bannerSrc,
                "channel_label": channel
            ],
            "scenes": sceneDicts
        ]

        guard let data = try? JSONSerialization.data(withJSONObject: root, options: [.prettyPrinted]),
              let str = String(data: data, encoding: .utf8) else {
            return nil
        }
        return str + "\n"
    }

    // MARK: - Factory Presets

    static func empty() -> NewVideoDraft {
        var d = NewVideoDraft()
        d.episodeId = "ep05_custom"
        d.episodeNumber = 5
        d.title = "Video mới của tôi"
        d.scenes = [
            DraftScene(
                sceneId: "hook",
                template: .hookTitle,
                sectionLabel: "Hook",
                kicker: "01 / MỞ ĐẦU",
                voiceover: "Đây là câu mở đầu thu hút người xem trong 3 giây đầu tiên.",
                onScreenText: "TIÊU ĐỀ NỔI BẬT",
                mediaSrc: "images/icon_ai.svg",
                sfx: .whoosh,
                hookTitle: "TIÊU ĐỀ\nNỔI BẬT",
                highlightWordsText: "NỔI BẬT"
            ),
            DraftScene(
                sceneId: "outro",
                template: .outroCta,
                sectionLabel: "Kết luận",
                kicker: "KẾT LUẬN",
                voiceover: "Theo dõi Neural Signal để đón xem những video công nghệ tiếp theo nhé!",
                onScreenText: "Theo dõi kênh nhé!",
                mediaSrc: "images/badge_trophy.svg",
                sfx: .chime,
                ctaText: "Bạn nghĩ sao về điều này?",
                ctaSubtext: "Comment bên dưới 👇",
                showLogo: true,
                episodeLabel: "EP.05 • NEURAL SIGNAL"
            )
        ]
        return d
    }

    static func starterSample() -> NewVideoDraft {
        var d = NewVideoDraft()
        d.episodeId = "ep04_mac_mini_vs_pc"
        d.episodeNumber = 4
        d.title = "Tại sao thời điểm này nên mua Mac mini thay vì tự build PC?"
        d.subtitle = "Mac mini M4 vs Custom PC Build — AI & Creative Workflow"
        d.topic = "AI Hardware & Tech Buying Guide"
        d.scenes = [
            DraftScene(
                sceneId: "hook",
                template: .hookTitle,
                sectionLabel: "Hook",
                kicker: "SO SÁNH TẦM GIÁ 15 TRIỆU",
                voiceover: "Tầm giá 15 triệu lúc này, tự build một bộ PC mới... rất khó thắng nổi một chiếc Mac mini.",
                onScreenText: "15 TRIỆU: MAC MINI vs. BUILD PC",
                mediaSrc: "images/icon_mac.svg",
                sfx: .whoosh,
                hookTitle: "15 TRIỆU:\nMAC MINI vs. BUILD PC",
                highlightWordsText: "MAC MINI, BUILD PC, 15 TRIỆU"
            ),
            DraftScene(
                sceneId: "reason_1_vram_cost",
                template: .barChart,
                sectionLabel: "Lý do 1: Giá & VRAM",
                kicker: "01 / CHI PHÍ LINH KIỆN",
                voiceover: "Để chạy AI ngay trên máy hay dựng video mượt, bạn cần bộ nhớ GPU cực lớn — mà riêng card đồ họa nhiều VRAM bây giờ đã đắt ngang cả bộ máy.",
                onScreenText: "Card đồ họa nhiều VRAM = Quá đắt",
                mediaSrc: "images/icon_money.svg",
                sfx: .rise,
                chartTitle: "Chi phí Build PC vs. Mac mini (~15 triệu VNĐ)",
                chartMaxValue: 35,
                bars: [
                    DraftBarItem(label: "CPU + Main + RAM", value: 10.0, unit: "tr", colorHex: "#CFE3B2"),
                    DraftBarItem(label: "GPU (VRAM 16GB)", value: 18.0, unit: "tr", colorHex: "#D0683A", note: "RTX 4070 Ti"),
                    DraftBarItem(label: "Mac mini M4", value: 15.0, unit: "tr", colorHex: "#1D1B18", note: "16GB Unified")
                ]
            ),
            DraftScene(
                sceneId: "reason_2_architecture",
                template: .bulletList,
                sectionLabel: "Lý do 2: Kiến trúc",
                kicker: "02 / KIẾN TRÚC HỢP NHẤT",
                voiceover: "Mac mini dùng bộ nhớ hợp nhất, siêu êm và ăn điện chỉ khoảng 15W khi chạy nền 24/7.",
                onScreenText: "Lợi thế Mac mini",
                mediaSrc: "images/icon_chip.svg",
                sfx: .pop,
                listTitle: "Lợi thế kiến trúc Mac mini",
                bullets: [
                    DraftBulletItem(indexLabel: "01", text: "Unified Memory", subtext: "CPU + GPU dùng chung bể RAM tốc độ cao", icon: "🧠", imageSrc: "images/icon_ai.svg", colorHex: "#CFE3B2"),
                    DraftBulletItem(indexLabel: "02", text: "Silent & Compact", subtext: "Nhỏ bằng bàn tay, gần như không tiếng ồn", icon: "🤫", imageSrc: "images/icon_mac.svg", colorHex: "#FCDBBD"),
                    DraftBulletItem(indexLabel: "03", text: "Power Draw: ~15W", subtext: "Bật 24/7 làm server AI tại nhà siêu tiết kiệm", icon: "⚡", imageSrc: "images/badge_check.svg", colorHex: "#E7DDF5")
                ]
            ),
            DraftScene(
                sceneId: "fair_view",
                template: .comparisonSplit,
                sectionLabel: "So sánh công bằng",
                kicker: "03 / CHỌN MÁY THEO NHU CẦU",
                voiceover: "Game AAA hay 3D CUDA hãy build PC. Còn làm việc, code, edit video và chạy AI hằng ngày, Mac mini quá hời.",
                onScreenText: "Build PC vs Mac mini",
                sfx: .swooshFast,
                leftLabel: "BUILD PC",
                leftImageSrc: "images/icon_pc.svg",
                leftSpecs: [
                    DraftSpecItem(key: "Gaming AAA", value: "✓ Tối ưu"),
                    DraftSpecItem(key: "3D / CUDA", value: "✓ Bắt buộc"),
                    DraftSpecItem(key: "Chi phí", value: "~25-35 triệu")
                ],
                rightLabel: "MAC MINI",
                rightImageSrc: "images/icon_mac.svg",
                rightSpecs: [
                    DraftSpecItem(key: "Code / Edit", value: "✓ Xuất sắc"),
                    DraftSpecItem(key: "Local AI 24/7", value: "✓ 15W idle"),
                    DraftSpecItem(key: "Chi phí", value: "~15 triệu")
                ],
                winner: "none"
            ),
            DraftScene(
                sceneId: "outro",
                template: .outroCta,
                sectionLabel: "Kết luận",
                kicker: "KẾT LUẬN",
                voiceover: "Bạn đang nghiêng về Mac mini hay tự build PC? Bình luận bên dưới nhé!",
                onScreenText: "Bạn chọn MAC MINI hay BUILD PC? 👇",
                sfx: .chime,
                ctaText: "Bạn chọn MAC MINI\nhay BUILD PC?",
                ctaSubtext: "Comment bên dưới 👇",
                showLogo: true,
                episodeLabel: "EP.04 • NEURAL SIGNAL"
            )
        ]
        return d
    }

    static func newScene(template: DraftTemplateType, index: Int) -> DraftScene {
        let baseId = "scene_\(index)"
        switch template {
        case .hookTitle:
            return DraftScene(
                sceneId: baseId, template: .hookTitle,
                sectionLabel: "Hook", kicker: "0\(index) / MỞ ĐẦU",
                voiceover: "Nội dung câu mở đầu...", onScreenText: "TIÊU ĐỀ MỞ ĐẦU", mediaSrc: "images/icon_ai.svg", sfx: .whoosh,
                hookTitle: "TIÊU ĐỀ\nMỞ ĐẦU", highlightWordsText: "MỞ ĐẦU"
            )
        case .barChart:
            return DraftScene(
                sceneId: baseId, template: .barChart,
                sectionLabel: "Biểu đồ", kicker: "0\(index) / SỐ LIỆU",
                voiceover: "Giải thích biểu đồ so sánh số liệu...", onScreenText: "Biểu đồ so sánh", mediaSrc: "images/icon_money.svg", sfx: .rise,
                chartTitle: "So sánh số liệu", chartMaxValue: 100,
                bars: [
                    DraftBarItem(label: "Mục A", value: 40, unit: "%", colorHex: "#CFE3B2"),
                    DraftBarItem(label: "Mục B", value: 85, unit: "%", colorHex: "#D0683A")
                ]
            )
        case .bulletList:
            return DraftScene(
                sceneId: baseId, template: .bulletList,
                sectionLabel: "Danh sách", kicker: "0\(index) / ĐIỂM CHÍNH",
                voiceover: "Điểm qua 3 ý quan trọng nhất...", onScreenText: "3 điểm chính", mediaSrc: "images/icon_workflow.svg", sfx: .pop,
                listTitle: "3 điểm cần nhớ",
                bullets: [
                    DraftBulletItem(indexLabel: "01", text: "Ý chính 1", subtext: "Mô tả ngắn", icon: "✦", imageSrc: "images/badge_check.svg", colorHex: "#CFE3B2"),
                    DraftBulletItem(indexLabel: "02", text: "Ý chính 2", subtext: "Mô tả ngắn", icon: "⚡", imageSrc: "images/icon_chip.svg", colorHex: "#FCDBBD")
                ]
            )
        case .comparisonSplit:
            return DraftScene(
                sceneId: baseId, template: .comparisonSplit,
                sectionLabel: "So sánh", kicker: "0\(index) / ĐỐI CHIẾU",
                voiceover: "So sánh sự khác biệt giữa 2 lựa chọn...", onScreenText: "A vs B", sfx: .swooshFast,
                leftLabel: "LỰA CHỌN A",
                leftImageSrc: "images/icon_pc.svg",
                leftSpecs: [DraftSpecItem(key: "Ưu điểm", value: "Nhanh, gọn")],
                rightLabel: "LỰA CHỌN B",
                rightImageSrc: "images/icon_mac.svg",
                rightSpecs: [DraftSpecItem(key: "Ưu điểm", value: "Mạnh mẽ")],
                winner: "none"
            )
            case .outroCta:
            return DraftScene(
                sceneId: baseId, template: .outroCta,
                sectionLabel: "Outro", kicker: "KẾT LUẬN",
                voiceover: "Theo dõi kênh để không bỏ lỡ video mới!", onScreenText: "Theo dõi kênh!", mediaSrc: "images/badge_trophy.svg", sfx: .chime,
                ctaText: "Bạn nghĩ sao?", ctaSubtext: "Comment bên dưới 👇",
                showLogo: true, episodeLabel: "NEURAL SIGNAL"
            )
        case .promptTerminal:
            return DraftScene(
                sceneId: baseId, template: .promptTerminal,
                sectionLabel: "Công thức", kicker: "0\(index) / PROMPT BUILDER",
                voiceover: "Áp dụng công thức Prompt 4 phần rõ ràng...", onScreenText: "Vai trò + Bối cảnh + Nhiệm vụ + Định dạng", mediaSrc: "images/icon_code.svg", sfx: .typing,
                windowTitle: "PROMPT_BUILDER // v1.0",
                promptBlocks: [
                    DraftPromptBlock(tag: "VAI TRÒ", colorHex: "#CFE3B2", text: "Đóng vai chuyên gia..."),
                    DraftPromptBlock(tag: "BỐI CẢNH", colorHex: "#F6D6B8", text: "Sản phẩm & tệp khách hàng..."),
                    DraftPromptBlock(tag: "NHIỆM VỤ", colorHex: "#CFE3B2", text: "Viết chi tiết từng bước..."),
                    DraftPromptBlock(tag: "ĐỊNH DẠNG", colorHex: "#D0683A", text: "Xuất bảng / checklist rõ ràng.")
                ]
            )
        case .stepFlow:
            return DraftScene(
                sceneId: baseId, template: .stepFlow,
                sectionLabel: "Quy trình", kicker: "0\(index) / 3 BƯỚC TỐI ƯU",
                voiceover: "Làm theo 3 bước tuần tự để đạt kết quả tốt nhất.", onScreenText: "Quy trình 3 bước", mediaSrc: "images/icon_workflow.svg", sfx: .pop,
                stepFlowTitle: "QUY TRÌNH 3 BƯỚC",
                steps: [
                    DraftStepItem(step: "01", title: "Tạo bản nháp", desc: "Đưa yêu cầu cốt lõi"),
                    DraftStepItem(step: "02", title: "Tự phản biện", desc: "Tìm điểm yếu & lỗ hổng"),
                    DraftStepItem(step: "03", title: "Chốt bản cuối", desc: "Hoàn thiện chất lượng")
                ]
            )
        case .statHighlight:
            return DraftScene(
                sceneId: baseId, template: .statHighlight,
                sectionLabel: "Số liệu", kicker: "0\(index) / HIỆU SUẤT",
                voiceover: "Hiệu suất công việc tăng lên rõ rệt khi áp dụng đúng cách.", onScreenText: "Tăng 5x hiệu suất", mediaSrc: "images/icon_ai.svg", sfx: .impact,
                statNumber: 5, statPrefix: "", statSuffix: "x", statLabel: "Tốc độ làm việc nhanh hơn", statSubtext: "So với cách hỏi truyền thống", statBadge: "NEURAL SIGNAL"
            )
        case .codeDiff:
            return DraftScene(
                sceneId: baseId, template: .codeDiff,
                sectionLabel: "Trước vs Sau", kicker: "0\(index) / SO SÁNH PROMPT",
                voiceover: "Sự khác biệt giữa prompt chung chung và prompt có cấu trúc.", onScreenText: "Trước vs Sau", mediaSrc: "images/icon_chip.svg", sfx: .swooshFast,
                diffTitle: "Prompt chung chung vs Chuẩn xác",
                diffBeforeLabel: "CÁCH CŨ", diffBeforeText: "Viết bài bán cà phê hay vào.",
                diffAfterLabel: "CÁCH MỚI", diffAfterText: "Vai trò: Copywriter 10 năm.\nViết 3 hook dưới 12 từ cho dân văn phòng."
            )
        case .diagramFlow:
            return DraftScene(
                sceneId: baseId, template: .diagramFlow,
                sectionLabel: "Sơ đồ", kicker: "0\(index) / SƠ ĐỒ LUỒNG",
                voiceover: "Minh hoạ luồng dữ liệu qua sơ đồ trực quan.", onScreenText: "Sơ đồ hoạt động", mediaSrc: "images/icon_workflow.svg", sfx: .pop,
                diagramTitle: "SƠ ĐỒ HOẠT ĐỘNG",
                diagramLayout: "vertical_flow",
                diagramRawJSON: "{\"layout\":\"vertical_flow\",\"nodes\":[{\"tag\":\"01\",\"title\":\"Đầu vào\",\"desc\":\"Nhận dữ liệu từ người dùng\"},{\"tag\":\"02\",\"title\":\"Xử lý\",\"desc\":\"Phân tích và chọn công cụ\"},{\"tag\":\"03\",\"title\":\"Kết quả\",\"desc\":\"Xuất câu trả lời chuẩn xác\"}]}"
            )
        case .pitchDeck:
            return DraftScene(
                sceneId: baseId, template: .pitchDeck,
                sectionLabel: "Pitch Deck", kicker: "0\(index) / SỐ LIỆU ĐẦU TƯ",
                voiceover: "Trình bày số liệu và biểu đồ tài chính trọng tâm.", onScreenText: "Số liệu trọng tâm", mediaSrc: "images/icon_money.svg", sfx: .pop,
                diagramTitle: "SỐ LIỆU TRỌNG TÂM",
                diagramLayout: "counter_cards",
                diagramRawJSON: "{\"type\":\"counter_cards\",\"title\":\"SỐ LIỆU TRỌNG TÂM\",\"items\":[{\"label\":\"Chỉ số 1\",\"value\":\"100+\",\"color\":\"#0284C7\"},{\"label\":\"Chỉ số 2\",\"value\":\"60%\",\"color\":\"#15803D\"}]}"
            )
        }
    }

    // MARK: - JSON Cleaner & Reverse Parser: JSON String -> NewVideoDraft

    /// Strips trailing commas before `}` or `]` outside string literals so LLM-generated JSON validates cleanly.
    static func cleanRawJSONString(_ raw: String) -> String {
        let chars = Array(raw)
        var out = ""
        out.reserveCapacity(chars.count)
        var inString = false
        var escaped = false
        var i = 0
        while i < chars.count {
            let c = chars[i]
            if inString {
                out.append(c)
                if escaped {
                    escaped = false
                } else if c == "\\" {
                    escaped = true
                } else if c == "\"" {
                    inString = false
                }
                i += 1
                continue
            }
            if c == "\"" {
                inString = true
                out.append(c)
                i += 1
                continue
            }
            if c == "," {
                var j = i + 1
                while j < chars.count && (chars[j] == " " || chars[j] == "\t" || chars[j] == "\n" || chars[j] == "\r") {
                    j += 1
                }
                if j < chars.count && (chars[j] == "}" || chars[j] == "]") {
                    i += 1
                    continue
                }
            }
            out.append(c)
            i += 1
        }
        return out
    }

    static func fromJSONString(_ jsonString: String) -> (draft: NewVideoDraft?, error: String?) {
        let cleaned = cleanRawJSONString(jsonString).trimmingCharacters(in: .whitespacesAndNewlines)
        guard let data = cleaned.data(using: .utf8),
              let root = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else {
            return (nil, "Không đọc được cú pháp JSON hợp lệ.")
        }

        var d = NewVideoDraft()
        d.episodeId = (root["id"] as? String) ?? "ep_custom"
        d.episodeNumber = (root["episode_number"] as? Int) ?? 1
        d.channel = (root["channel"] as? String) ?? "Neural Signal"
        d.title = (root["title"] as? String) ?? d.episodeId
        d.subtitle = (root["subtitle"] as? String) ?? ""
        d.topic = (root["topic"] as? String) ?? ""

        if let video = root["video"] as? [String: Any] {
            let w = (video["width"] as? Int) ?? 1080
            let h = (video["height"] as? Int) ?? 1920
            if w > h {
                d.aspectPreset = .horizontal16x9
            } else if w == h {
                d.aspectPreset = .square1x1
            } else {
                d.aspectPreset = .vertical9x16
            }
            d.fps = (video["fps"] as? Int) ?? 30
            d.transitionFrames = (video["transition_frames"] as? Int) ?? 10
        }

        if let style = root["style"] as? [String: Any] {
            d.modeIsLight = (style["mode"] as? String) == "light"
            d.backgroundHex = (style["background"] as? String) ?? d.backgroundHex
            d.surfaceHex = (style["surface"] as? String) ?? d.surfaceHex
            d.surfaceAltHex = (style["surface_alt"] as? String) ?? d.surfaceAltHex
            d.accentHex = (style["accent"] as? String) ?? d.accentHex
            d.accentSoftHex = (style["accent_soft"] as? String) ?? d.accentSoftHex
            d.inkHex = (style["ink"] as? String) ?? d.inkHex
            if let bgRaw = style["bg_preset"] as? String,
               let parsedBg = BackgroundPreset(rawValue: bgRaw) {
                d.bgPreset = parsedBg
            }
            if let effRaw = style["surface_effect"] as? String,
               let parsedEff = SurfaceEffectPreset(rawValue: effRaw) {
                d.surfaceEffect = parsedEff
            }

            switch d.backgroundHex.uppercased() {
            case "#F4EBE0": d.themePreset = .designedToScale
            case "#070B10": d.themePreset = .neuralCyber
            case "#0D0B14": d.themePreset = .midnightMinimal
            case "#060913": d.themePreset = .antigravityOrbital
            default: d.themePreset = .custom
            }
        }

        if let audio = root["audio"] as? [String: Any] {
            if let voiceId = audio["voice_id"] as? String,
               let parsedVoice = TtsVoice(rawValue: voiceId) {
                d.ttsVoice = parsedVoice
            }
            if let toneStr = audio["voice_tone"] as? String,
               let parsedTone = VoiceTonePreset(rawValue: toneStr) {
                d.voiceTone = parsedTone
            }
            if let rateStr = audio["voice_rate"] as? String {
                let cleaned = rateStr.replacingOccurrences(of: "%", with: "").replacingOccurrences(of: "+", with: "")
                if let val = Double(cleaned) { d.voiceRatePercent = val }
            }
            d.playbackSpeed = (audio["playback_speed"] as? Double) ?? 1.6
            d.totalAudioDurationSec = audio["total_duration_sec"] as? Double
            d.bgmEnabled = (audio["bgm_src"] as? String) != nil
            d.bgmVolume = (audio["bgm_volume_during_vo"] as? Double) ?? 0.12
        }

        if let subs = root["subtitles"] as? [String: Any] {
            d.subtitlesEnabled = (subs["enabled"] as? Bool) ?? false
            d.subtitleStyle = (subs["style"] as? String) ?? "word_highlight"
            d.safeBottomPx = (subs["safe_bottom_px"] as? Int) ?? 400
        }

        if let vfx = root["vfx"] as? [String: Any] {
            if let presetRaw = vfx["preset"] as? String,
               let parsedPreset = VfxPreset(rawValue: presetRaw) {
                d.vfxPreset = parsedPreset
                d.sakuraEnabled = (parsedPreset == .sakura)
            }
            if let inten = vfx["intensity"] as? Double {
                d.sakuraIntensity = inten
            }
            if let col = vfx["color"] as? String {
                d.sakuraColorHex = col
            }
            if let sakura = vfx["sakura"] as? [String: Any] {
                let sakEn = (sakura["enabled"] as? Bool) ?? false
                if vfx["preset"] == nil {
                    d.sakuraEnabled = sakEn
                    d.vfxPreset = sakEn ? .sakura : .none
                }
                if vfx["intensity"] == nil {
                    d.sakuraIntensity = (sakura["intensity"] as? Double) ?? 0.35
                }
                if vfx["color"] == nil {
                    d.sakuraColorHex = (sakura["color"] as? String) ?? "#FFB7C5"
                }
            }
        }

        if let brand = root["branding"] as? [String: Any] {
            d.logoSrc = (brand["logo_src"] as? String) ?? d.logoSrc
            d.bannerSrc = (brand["banner_src"] as? String) ?? d.bannerSrc
        }

        guard let rawScenes = root["scenes"] as? [[String: Any]], !rawScenes.isEmpty else {
            return (nil, "JSON thiếu mảng 'scenes' hoặc danh sách scene đang rỗng.")
        }

        var parsedScenes: [DraftScene] = []
        for (idx, s) in rawScenes.enumerated() {
            let tplRaw = (s["template"] as? String) ?? "hook_title"
            let tpl = DraftTemplateType(rawValue: tplRaw) ?? .hookTitle
            let vd = (s["visual_data"] as? [String: Any]) ?? [:]

            let sfxRaw = ((s["sfx"] as? String) ?? "none").lowercased()
            let sfxOpt: SfxOption = SfxOption(rawValue: sfxRaw) ?? (sfxRaw == "tick" ? .click : .whoosh)

            var customSec: Double = 0
            if let durSec = s["duration_sec"] as? Double, durSec > 0 {
                customSec = durSec
            } else if let durFrames = s["duration_in_frames"] as? Int, durFrames > 0 {
                let raw = Double(max(0, durFrames - d.transitionFrames)) / Double(max(1, d.fps))
                customSec = raw
            }

            let layout = (s["ui_layout"] as? [String: Any]) ?? [:]
            var scene = DraftScene(
                sceneId: (s["scene_id"] as? String) ?? "scene_\(idx + 1)",
                template: tpl,
                sectionLabel: (s["section_label"] as? String) ?? "",
                kicker: (s["kicker"] as? String) ?? "",
                voiceover: (s["voiceover"] as? String) ?? "",
                onScreenText: (s["on_screen_text"] as? String) ?? "",
                mediaSrc: (s["media_src"] as? String) ?? (vd["image_src"] as? String) ?? "",
                sfx: sfxOpt,
                voiceOverride: (s["voice_override"] as? String).flatMap { TtsVoice(rawValue: $0) },
                customDurationSec: customSec,
                contentOffsetX: (layout["content_offset_x"] as? Double) ?? 0,
                contentOffsetY: (layout["content_offset_y"] as? Double) ?? 0,
                mediaOffsetX: (layout["media_offset_x"] as? Double) ?? 0,
                mediaOffsetY: (layout["media_offset_y"] as? Double) ?? 0,
                mediaScale: (layout["media_scale"] as? Double) ?? 1.0,
                textScale: (layout["text_scale"] as? Double) ?? 1.0
            )

            switch tpl {
            case .hookTitle:
                scene.hookTitle = (vd["title"] as? String) ?? scene.onScreenText
                if let words = vd["highlight_words"] as? [String] {
                    scene.highlightWordsText = words.joined(separator: ", ")
                }
            case .barChart:
                scene.chartTitle = (vd["chart_title"] as? String) ?? (vd["title"] as? String) ?? scene.onScreenText
                scene.chartMaxValue = (vd["max_value"] as? Double) ?? 0
                let defaultUnit = (vd["unit"] as? String) ?? ""
                if let bars = (vd["bars"] as? [[String: Any]]) ?? (vd["data"] as? [[String: Any]]) {
                    scene.bars = bars.map { b in
                        DraftBarItem(
                            label: (b["label"] as? String) ?? "",
                            value: (b["value"] as? Double) ?? 0,
                            unit: (b["unit"] as? String) ?? defaultUnit,
                            colorHex: (b["color"] as? String) ?? "#CFE3B2",
                            note: (b["note"] as? String) ?? ""
                        )
                    }
                }
            case .bulletList:
                scene.listTitle = (vd["list_title"] as? String) ?? (vd["title"] as? String) ?? scene.onScreenText
                if let items = vd["items"] as? [[String: Any]] {
                    scene.bullets = items.enumerated().map { bIdx, item in
                        DraftBulletItem(
                            indexLabel: (item["index_label"] as? String) ?? String(format: "%02d", bIdx + 1),
                            text: (item["text"] as? String) ?? "",
                            subtext: (item["subtext"] as? String) ?? "",
                            icon: (item["icon"] as? String) ?? "✦",
                            imageSrc: (item["image_src"] as? String) ?? "",
                            colorHex: (item["color"] as? String) ?? d.surfaceHex
                        )
                    }
                } else if let strItems = vd["items"] as? [String] {
                    scene.bullets = strItems.enumerated().map { bIdx, raw in
                        let cleaned = raw.replacingOccurrences(of: #"^\d+\.\s*"#, with: "", options: .regularExpression)
                        let parts = cleaned.split(separator: ":", maxSplits: 1).map { $0.trimmingCharacters(in: .whitespaces) }
                        return DraftBulletItem(
                            indexLabel: String(format: "%02d", bIdx + 1),
                            text: parts.first ?? cleaned,
                            subtext: parts.count > 1 ? parts[1] : "",
                            icon: "✦",
                            imageSrc: "",
                            colorHex: d.surfaceHex
                        )
                    }
                }
            case .comparisonSplit:
                if let left = vd["left"] as? [String: Any] {
                    scene.leftLabel = (left["label"] as? String) ?? (left["title"] as? String) ?? "TRÁI"
                    scene.leftImageSrc = (left["image_src"] as? String) ?? (left["image"] as? String) ?? ""
                    if let specs = left["specs"] as? [[String: Any]] {
                        scene.leftSpecs = specs.map { DraftSpecItem(key: ($0["key"] as? String) ?? "", value: ($0["value"] as? String) ?? "") }
                    } else if let strItems = left["items"] as? [String] {
                        scene.leftSpecs = strItems.enumerated().map { DraftSpecItem(key: "Điểm \($0.offset + 1)", value: $0.element) }
                    }
                }
                if let right = vd["right"] as? [String: Any] {
                    scene.rightLabel = (right["label"] as? String) ?? (right["title"] as? String) ?? "PHẢI"
                    scene.rightImageSrc = (right["image_src"] as? String) ?? (right["image"] as? String) ?? ""
                    if let specs = right["specs"] as? [[String: Any]] {
                        scene.rightSpecs = specs.map { DraftSpecItem(key: ($0["key"] as? String) ?? "", value: ($0["value"] as? String) ?? "") }
                    } else if let strItems = right["items"] as? [String] {
                        scene.rightSpecs = strItems.enumerated().map { DraftSpecItem(key: "Điểm \($0.offset + 1)", value: $0.element) }
                    }
                }
                scene.winner = (vd["winner"] as? String) ?? "none"
            case .outroCta:
                scene.ctaText = (vd["cta_text"] as? String) ?? scene.onScreenText
                scene.ctaSubtext = (vd["cta_subtext"] as? String) ?? ""
                scene.showLogo = (vd["show_logo"] as? Bool) ?? true
                scene.episodeLabel = (vd["episode_label"] as? String) ?? ""
            case .promptTerminal:
                scene.windowTitle = (vd["window_title"] as? String) ?? "PROMPT_BUILDER // v1.0"
                if let blocks = vd["blocks"] as? [[String: Any]] {
                    scene.promptBlocks = blocks.map {
                        DraftPromptBlock(
                            tag: ($0["tag"] as? String) ?? "TAG",
                            colorHex: ($0["color"] as? String) ?? "#CFE3B2",
                            text: ($0["text"] as? String) ?? ""
                        )
                    }
                }
            case .stepFlow:
                scene.stepFlowTitle = (vd["title"] as? String) ?? scene.onScreenText
                if let steps = vd["steps"] as? [[String: Any]] {
                    scene.steps = steps.enumerated().map { sIdx, st in
                        DraftStepItem(
                            step: (st["step"] as? String) ?? String(format: "%02d", sIdx + 1),
                            title: (st["title"] as? String) ?? "",
                            desc: (st["desc"] as? String) ?? ""
                        )
                    }
                }
            case .statHighlight:
                scene.statNumber = (vd["number"] as? Double) ?? Double((vd["number"] as? Int) ?? 80)
                scene.statPrefix = (vd["prefix"] as? String) ?? ""
                scene.statSuffix = (vd["suffix"] as? String) ?? "%"
                scene.statLabel = (vd["label"] as? String) ?? scene.onScreenText
                scene.statSubtext = (vd["subtext"] as? String) ?? ""
                scene.statBadge = (vd["badge"] as? String) ?? ""
            case .codeDiff:
                scene.diffTitle = (vd["title"] as? String) ?? scene.onScreenText
                scene.diffBeforeLabel = (vd["before_label"] as? String) ?? "TRƯỚC"
                scene.diffBeforeText = (vd["before_text"] as? String) ?? ""
                scene.diffAfterLabel = (vd["after_label"] as? String) ?? "SAU"
                scene.diffAfterText = (vd["after_text"] as? String) ?? ""
            case .diagramFlow:
                scene.diagramTitle = (vd["title"] as? String) ?? scene.onScreenText
                scene.diagramLayout = (vd["layout"] as? String) ?? "vertical_flow"
                if let rawData = try? JSONSerialization.data(withJSONObject: vd),
                   let rawStr = String(data: rawData, encoding: .utf8) {
                    scene.diagramRawJSON = rawStr
                }
            case .pitchDeck:
                scene.diagramTitle = (vd["title"] as? String) ?? scene.onScreenText
                scene.diagramLayout = (vd["type"] as? String) ?? "counter_cards"
                if let rawData = try? JSONSerialization.data(withJSONObject: vd),
                   let rawStr = String(data: rawData, encoding: .utf8) {
                    scene.diagramRawJSON = rawStr
                }
            }

            parsedScenes.append(scene)
        }

        d.scenes = parsedScenes
        return (d, nil)
    }
}

// MARK: - Hex <-> Color Helpers

extension Color {
    init(hex: String) {
        let clean = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: clean).scanHexInt64(&int)
        let r = Double((int >> 16) & 0xFF) / 255.0
        let g = Double((int >> 8) & 0xFF) / 255.0
        let b = Double(int & 0xFF) / 255.0
        self.init(.sRGB, red: r, green: g, blue: b, opacity: 1)
    }

    func toHexString() -> String {
        let nsColor = NSColor(self).usingColorSpace(.sRGB) ?? NSColor.white
        let r = Int(round(nsColor.redComponent * 255))
        let g = Int(round(nsColor.greenComponent * 255))
        let b = Int(round(nsColor.blueComponent * 255))
        return String(format: "#%02X%02X%02X", max(0, min(255, r)), max(0, min(255, g)), max(0, min(255, b)))
    }
}
