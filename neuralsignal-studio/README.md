# NeuralSignal Studio

> macOS native app tự động hóa quy trình render video dọc (1080×1920, 30fps) từ kịch bản JSON.

## Cấu trúc thư mục

```
neuralsignal-studio/
├── README.md                          # File này
├── schema.json                        # JSON Schema chuẩn cho input
├── sample_input.json                  # Ví dụ: Mac mini M4 vs PC Build
│
├── remotion-engine/                   # TypeScript + Remotion render engine
│   ├── package.json
│   ├── tsconfig.json
│   ├── remotion.config.ts
│   ├── src/
│   │   ├── index.ts                   # Remotion entry point
│   │   ├── Root.tsx                   # Đăng ký Composition duy nhất (đọc từ input.json)
│   │   ├── VideoComposition.tsx       # Orchestrator: TransitionSeries + Audio + Subtitles
│   │   ├── input.json                 # ← SwiftUI app ghi file JSON vào đây trước khi render
│   │   │
│   │   ├── templates/                 # 5 scene templates
│   │   │   ├── HookTitle.tsx          # Tiêu đề lớn, highlight neon
│   │   │   ├── ComparisonSplit.tsx    # Chia đôi màn hình so sánh
│   │   │   ├── BarChart.tsx           # Biểu đồ cột animation
│   │   │   ├── BulletList.tsx         # Danh sách ý chính tuần tự
│   │   │   └── OutroCta.tsx           # Màn hình kết thúc CTA
│   │   │
│   │   ├── components/                # Shared components
│   │   │   ├── SakuraVFX.tsx          # Canvas/CSS particles overlay
│   │   │   ├── SubtitleOverlay.tsx    # Phụ đề word-by-word highlight
│   │   │   ├── SafeZone.tsx           # 9:16 safe zone wrapper
│   │   │   └── AnimatedCounter.tsx    # Số chạy animation
│   │   │
│   │   └── lib/                       # Utilities
│   │       ├── colors.ts              # Color palette helpers
│   │       ├── fonts.ts               # Font loading (Be Vietnam Pro, JetBrains Mono)
│   │       └── timing.ts             # Duration / frame calculations
│   │
│   └── public/
│       └── audio/                     # ← SwiftUI app copy audio files vào đây
│           └── (scene_1.mp3, scene_2.mp3, ...)
│
├── macos-app/                         # SwiftUI macOS Native App
│   ├── NeuralSignalStudio.xcodeproj
│   └── NeuralSignalStudio/
│       ├── NeuralSignalStudioApp.swift
│       ├── ContentView.swift          # 2-column layout chính
│       │
│       ├── Views/
│       │   ├── ScriptEditorPane.swift # Cột trái: JSON editor + audio drop + assets
│       │   ├── ControlPane.swift      # Cột phải: buttons + progress + log
│       │   ├── LogView.swift          # Realtime stdout/stderr viewer
│       │   └── ProgressBar.swift      # Thanh tiến trình render
│       │
│       ├── Models/
│       │   ├── StudioProject.swift    # Data model cho 1 project render
│       │   ├── RenderJob.swift        # Quản lý state của 1 lần render
│       │   └── ScriptValidator.swift  # Validate JSON theo schema
│       │
│       ├── Services/
│       │   ├── WhisperService.swift   # Gọi mlx-whisper qua Process
│       │   ├── RemotionService.swift  # Gọi npx remotion render qua Process
│       │   └── FileManager+Ext.swift  # Copy files vào remotion-engine/
│       │
│       ├── Resources/
│       │   └── Assets.xcassets        # App icon, colors
│       │
│       └── Info.plist
│
└── docs/
    ├── WORKFLOW.md                    # Hướng dẫn quy trình sử dụng
    └── TEMPLATE_GUIDE.md             # Mô tả chi tiết 5 templates
```

## Quy trình 1-Touch

```
┌─────────────────────────────────────────────────────┐
│  User: Dán JSON + Kéo thả Audio + Chọn thư mục ảnh │
└───────────────────────┬─────────────────────────────┘
                        ▼
            ┌───── Validate JSON ─────┐
            │   (theo schema.json)    │
            └───────────┬─────────────┘
                        ▼
         ┌──── 1. Tạo phụ đề (mlx-whisper) ────┐
         │  Process: mlx_whisper <audio>         │
         │  Output: timestamps JSON              │
         └──────────────┬────────────────────────┘
                        ▼
         ┌──── 2. Render Video (Remotion) ──────┐
         │  Copy input.json + audio → engine     │
         │  Process: npx remotion render         │
         │  Output: .mp4 (1080×1920, 30fps)      │
         └──────────────┬────────────────────────┘
                        ▼
              ┌── Mở file MP4 ──┐
              └─────────────────┘
```
