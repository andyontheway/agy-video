# PROJECT_DOC — VideoAntigravity (Local-First Remotion Documentary & Tech Studio)

> **Single Source of Truth:** File này là tài liệu thống nhất giữa User, Coordinator, Planner, Executor và Verifier cho toàn bộ project.

| Thuộc tính | Giá trị |
| :--- | :--- |
| **Trạng thái hiện tại** | `Verified / Done — Giai đoạn 6 (AC-37..AC-43 PASS)` |
| **Cập nhật lần cuối** | `2026-12-04 13:42` |
| **Người duyệt (User)** | `Approved & Built (Giai đoạn 6 — ok triển khai và build)` |

> **Lịch sử nghiệm thu trước đó:** Giai đoạn 1 (`AC-1`..`AC-7`), Giai đoạn 2 (`AC-8`..`AC-17`), Giai đoạn 3 (`AC-18`..`AC-23`), và Giai đoạn 5 (`AC-30`..`AC-36`) đều đã **`PASS`** (chi tiết tại Mục 6). Giai đoạn 4 (`AC-24`..`AC-29`) đang giữ hồ sơ riêng cho `ep04`.

---

## 1. Mục tiêu & Bối cảnh (Overview)

### Giai đoạn 6 (Đã hoàn thành & Build — Nâng cấp Studio v3: App Tự Chủ Giọng Đọc & Hình Ảnh Đẹp — Không Cần Qua Antigravity)
* **Bối cảnh & Yêu cầu trực tiếp từ User (`2026-12-04`):**
  * **Không nâng cấp Timeline** (bỏ phần waveform/phím tắt Timeline).
  * Tạo sẵn **hệ thống Background Templates có hiệu ứng động** và **10 Graphic Effects** cho thẻ/card (theo bảng tham chiếu `10 GRAPHIC EFFECTS`: `01. Glass Effect`, `02. Neumorphism`, `03. Drop Shadow`, `04. Glow Effect`, `05. Gradient Overlay`, `06. Outer Glow`, `07. Inner Shadow`, `08. Bevel & Emboss`, `09. Satin Effect`, `10. Texture Overlay`).
  * Tạo sẵn **Style Pack mặc định** + **Tự động gán hình minh hoạ & áp Style khi thêm/dán JSON** để app tự làm ra video có hình ảnh đẹp mà không cần Antigravity chỉnh tay từng scene.
  * **Giữ cố định giọng đọc AI đang dùng (`Nam Minh — Edge (Nam - Việt)`, tốc độ `+60%`, `Tự nhiên`) cho mọi tình huống** + **nút Download / Cập nhật giọng qua Internet ngay kế bên nút `Nghe thử giọng`** để app luôn tự cập nhật `edge-tts`, kiểm tra kết nối và tải giọng mới trực tiếp bất cứ lúc nào.
  * Kết hợp **Auto-Save JSON khi render** & **Quản lý Tập** để các tập mới (như `ep09`) không bị thất lạc khỏi `neuralsignal-studio/episodes/`.

* **Kiến trúc & Phạm vi nâng cấp Giai đoạn 6:**
  1. **Hệ thống Animated Background Templates (`src/components/AnimatedBackground.tsx`):**
     * 6 template nền chuyển động liên tục (`useCurrentFrame()` deterministic):
       * `minimal_grid`: Lưới kỹ thuật trôi nhẹ + ambient glow thở.
       * `aurora_mesh`: Dải màu Aurora đa cực trôi mượt hữu cơ.
       * `cyber_matrix`: Lưới Cyber Tech-Noir + tia quét/scanlines nhẹ.
       * `satin_waves`: Sóng lụa Satin chuyển sắc mượt theo nhịp thời gian.
       * `tactile_paper`: Giấy Tactile Designed-to-Scale (`feTurbulence` grain + lưới diamond isometric trôi nhẹ).
       * `bokeh_orbs`: Các hạt sáng Bokeh trôi nổi có chiều sâu (`depth blur`).
  2. **Hệ thống 10 Graphic Card Effects (`src/lib/surfaceEffects.tsx`):**
     * Cung cấp `<SurfaceCard>` & helper CSS động theo `frame` cho **toàn bộ 9 templates** + `VisualMediaCard.tsx`:
       * `none` (Sạch mặc định), `glass` (`01. Glass Effect` — kính mờ + vệt sáng chéo quét nhẹ), `neumorphism` (`02. Neumorphism`), `drop_shadow` (`03. Drop Shadow`), `glow` (`04. Glow Effect`), `gradient_overlay` (`05. Gradient Overlay` — gradient chuyển động), `outer_glow` (`06. Outer Glow`), `inner_shadow` (`07. Inner Shadow`), `bevel_emboss` (`08. Bevel & Emboss`), `satin` (`09. Satin Effect` — sóng lụa quét bề mặt), `texture_overlay` (`10. Texture Overlay` — noise/paper tactile).
     * Nâng cấp nhẹ `VFXConfig` trong `VideoComposition.tsx` / `StudioVFX.tsx` để hỗ trợ hiệu ứng hạt phủ đồng bộ (`none`, `sakura`, `cyber_rain`, `bokeh_glow`, `film_grain`) tương thích ngược `vfx.sakura`.
  3. **Tự Chủ Giọng Đọc: Khoá Giọng Mặc Định + Nút Cập Nhật / Tải Internet (`tts_engine.py`, `NewVideoBuilderView.swift`, `ControlPane.swift`, `PipelineService.swift`, `StudioProject.swift`):**
     * **Khoá giọng mặc định (`lockVoiceProfile` lưu `UserDefaults`, mặc định BẬT với `Nam Minh — Edge (vi-VN-NamMinhNeural)`, `natural`, `+60%`):** Khi nạp/dán JSON, mở tập cũ hoặc tạo mới, app tự giữ nguyên giọng, tone và tốc độ đã khoá cho mọi tình huống (trừ khi User chủ động tắt khoá).
     * **Nút `Tải / Cập nhật Voice (Internet)` đặt ngay kế bên `Nghe thử giọng`:**
       * Kiểm tra mạng & nâng cấp gói `edge-tts` trong `.venv-tts` (`uv pip install -U edge-tts` / `pip install -U edge-tts`) nếu có bản mới để tránh lỗi đổi API từ Microsoft.
       * Kiểm tra live giọng đang chọn (`vi-VN-NamMinhNeural`) và cho phép tải mới / pre-warm toàn bộ scene của kịch bản hiện tại từ Internet (`--force-refresh` tuỳ chọn trong `tts_engine.py`), tăng retry `edge-tts` lên `3` lần trước khi fallback Piper offline.
  4. **Style Pack Dựng Sẵn + Auto-Apply Style & Tự Động Gán Hình Khi Thêm/Dán JSON (`NewVideoDraft.swift`, `StudioProject.swift`, `NewVideoBuilderView.swift`, `ScriptEditorPane.swift`, `ControlPane.swift`):**
     * Cung cấp các **Style Pack dựng sẵn** (chọn 1 chạm, mặc định `Glass Aurora`) và bảng chọn 6 Background + 10 Graphic Effects + VFX Preset trong UI.
     * Lưu cấu hình Auto-Apply bền vững qua `UserDefaults` (`autoApplyStyleOnJsonImport` & `autoAssignMediaOnJsonImport`, mặc định **BẬT**).
     * **Auto-Assign Icon/Media thông minh (`autoAssignSceneMedia`):** Khi nạp/dán JSON thiếu `media_src` hoặc bấm nút **`✨ Tự làm đẹp (Style + Hình)`**, app tự phân tích từ khoá tiếng Việt/Anh của từng scene (`tiền/giá` → `icon_money.svg`, `chip/ram/gpu` → `icon_chip.svg`, `bảo mật/lỗi` → `icon_security.svg`/`badge_warning.svg`, `code/prompt` → `icon_code.svg`, `quy trình/bước` → `icon_workflow.svg`, `mac/pc` → `icon_mac.svg`/`icon_pc.svg`, mặc định `icon_ai.svg`) và tự áp `bg_preset` + `surface_effect` + `vfx.preset`.
     * Đồng bộ `schema.json` và `remotion-engine/src/types.ts` (giữ tương thích ngược 100%).
  5. **Auto-Save JSON & Trình Quản Lý Tập (`StudioProject.swift`, `PipelineService.swift`, `ContentView.swift`, `EpisodeManagerView.swift`):**
     * `PipelineService.renderStudioVideo()` tự động lưu JSON vào `neuralsignal-studio/episodes/<id>.json` khi render xong (và sao lưu `ep09_cai_thien_ban_than_ai.json` từ `src/input.json` hiện tại).
     * Thêm sheet **Quản lý Tập**: xem danh sách tập, số scene, badge `MP4 ✓` đối chiếu `output/`, hỗ trợ **Mở**, **Nhân bản**, **Xoá JSON**, **Mở MP4 / Mở Finder**.

* **Quy tắc bảo toàn (Zero Regression):**
  * Không chỉnh sửa `TimelineEditorView.swift` (chỉ đảm bảo build sạch) và không chỉnh sửa legacy episodes (`src/Root.tsx`, `src/EpisodeComposition.tsx`, `src/data/episodes/ep01..ep03`, `scripts/`).
  * Các JSON cũ (`ep06`, `ep07`, `ep09`, `sample_input.json`) load/validate/render bình thường.

### Giai đoạn 5 (Chờ User duyệt — Nâng cấp toàn diện Studio Engine v2: Giọng đọc đa dạng + Cache tức thì, Animation & Tỷ lệ UI 9:16, và Bố cục App macOS)
* **Bối cảnh & Hai lỗi cốt lõi User báo cáo sau khi chạy Tập 7 (`ep07_dung_ai_tot_hon`) trong `NeuralSignalStudio.app`:**
  1. **Giọng đọc chậm, hay rớt fallback robotic & ít lựa chọn (`"cải thiện giọng ( có data nhiều hơn mà không phải đợi nữa )"`):**
     * **Nguyên nhân gốc đã kiểm chứng trực tiếp trên `.venv` (`edge-tts 7.3.1`) & `PipelineService.swift`:**
       * `PipelineService.generateVoiceoverFromDraft()` gọi `edge-tts` tuần tự với `rate=+60%` và `pitch=+0Hz`, thử lại 2 lần mỗi scene. Thực nghiệm live cho thấy endpoint Microsoft Edge từ chối `vi-VN-NamMinhNeural` ở `rate=+60%` (`NoAudioReceived`), đồng thời rớt `NoAudioReceived` ngẫu nhiên khi gọi dồn dập (`HoaiMy` cũng lỗi), buộc app phải đợi timeout rồi rơi xuống giọng macOS offline robotic **`Linh`**.
       * Mỗi lần chạy tạo thư mục tạm `ns_vo_<UUID>` rồi xoá sạch -> **không có disk cache theo từng scene**, nên sửa 1 câu hoặc bấm lại là phải đợi tổng hợp lại từ đầu.
       * Bộ giọng hiện tại chỉ có 4 lựa chọn (chỉ 2 giọng Việt: `NamMinhNeural`, `HoaiMyNeural`).
  2. **Animation yếu + UI video nhỏ lọt thỏm & App macOS bí không gian (`"animation bị yếu (UI canh không chừa space gây rối mắt )"` + ảnh chụp Scene 2 `ComparisonSplit` trên `1080×1920`):**
     * **Nguyên nhân gốc đã kiểm chứng trên `remotion-engine` & `macos-app`:**
       * Toàn bộ 9 templates trong `neuralsignal-studio/remotion-engine/src/templates/` đang dùng kích thước CSS kiểu desktop (`14px` kicker, `20–28px` tiêu đề, `15–18px` nội dung, `64–84px` icon) trên canvas **`1080×1920` (`9:16`)** -> toàn khối UI chỉ chiếm ~25–30% chiều cao khung hình, bỏ trống khoảng chết khổng lồ trên/dưới, lại bị lệch trái rõ rệt do `SafeZone.tsx` hardcode `left: 52px` vs `right: 104px`, và `ComparisonSplit.tsx` bỏ qua không render `scene.on_screen_text` làm tiêu đề lớn.
       * Animation chỉ chạy ~15–30 frame đầu rồi **đứng yên hoàn toàn** suốt 4–7 giây còn lại của scene; `VideoComposition.tsx` chỉ dùng `fade()` phẳng.
       * Giao diện `NeuralSignalStudio.app` (`NewVideoBuilderView.swift`, `ControlPane.swift`, `TimelineEditorView.swift`) nhồi nhiều control trên một hàng (`5` ô trong 1 row ở scene card), padding chật (`6–10px`), gây rối mắt khi thao tác.

* **Giải pháp kiến trúc đề xuất cho Giai đoạn 5:**
  1. **Hệ thống TTS Hybrid Đa Giọng + Cache Theo Scene + Pre-warm (`neuralsignal-studio/scripts/tts_engine.py` + `.venv-tts` Python 3.12):**
     * **Zero-Wait Scene Disk Cache (`neuralsignal-studio/cache/tts/`):** Hash `sha256(engine | voice_id | tone_preset | rate_pct | text)` cho từng scene. Hit cache = **0ms chờ mạng**, chỉ ghép `ffmpeg` trong `<0.5s`. Chạy song song (`asyncio.Semaphore(3)`) cho các scene chưa có cache.
     * **Không còn loop lỗi `+60%`:** `edge-tts` luôn gọi ở `rate=+0%` (`+0Hz`) rồi xử lý tốc độ (`atempo`) + sắc thái giọng (`VoiceTonePreset`: `Tự nhiên`, `Podcast Trầm Ấm`, `Review Năng Lượng`, `Tin Tức Sắc Nét`) cục bộ bằng `ffmpeg`.
     * **Mở rộng kho giọng lên 13+ giọng Neural (Online + 100% Offline):**
       * **Offline Local Neural (`Piper TTS` chạy trên `.venv-tts` Python 3.12 via `uv`):** Cài `piper-tts` + tải sẵn 3 model tiếng Việt (`vi_VN-vais1000-medium`, `vi_VN-25hours_single-low`, `vi_VN-vivos-x_low`) + model tiếng Anh (`en_US-lessac-medium`, `en_US-ryan-medium`) vào `neuralsignal-studio/models/piper/`. Tốc độ sinh ~`0.2–0.5s/scene`, **không cần mạng**, tự động làm fallback ưu tiên thay cho `Linh` nếu Edge-TTS bị throttle!
       * **Cloud Neural mở rộng (`edge-tts`):** Giữ `NamMinhNeural`, `HoaiMyNeural` và mở thêm 8 giọng `MultilingualNeural` nói tiếng Việt tự nhiên (`Andrew`, `Brian`, `Ava`, `Emma`, `William`, `Remy`, `Vivienne`, `Hyunsu`).
     * **Nút `Nghe thử giọng` & `Tải trước (Pre-warm Cache)`** + hiển thị trạng thái cache (`5/5 scenes đã cache ⚡`) ngay trong UI.
  2. **Nâng cấp Responsive `9:16` Scale, Bố cục Thoáng & Motion liên tục cho `remotion-engine`:**
     * Tạo helper `src/lib/layout.ts` (`useResponsiveMetrics()`) tự tính tỷ lệ theo độ phân giải (`1080×1920` vs `1920×1080` vs `1080×1080`): scale font tiêu đề lớn `44–54px`, kicker pill `18–22px`, chữ thẻ `22–28px`, icon `96–136px`, padding thẻ `26–34px`, khoảng cách thẻ `22–28px`, giúp khối nội dung chiếm **~60%–72%** vùng an toàn dọc, cân đối & thoáng mắt.
     * Cập nhật `SafeZone.tsx` (cân lại `left: 72px, right: 92px` giảm lệch trái, `top: 124px` tách hẳn `SceneChrome`, `bottom` thích ứng `280px` khi tắt phụ đề / `420px` khi bật phụ đề) & nâng cấp `SceneChrome.tsx` to rõ trên mobile `9:16`.
     * Nâng cấp animation xuyên suốt cho **toàn bộ 9 templates** + `VisualMediaCard.tsx` + `VideoComposition.tsx` (transition luân phiên `slide`/`fade`/`wipe`, chuyển động nền nhẹ liên tục, levitation icon, focus ring/pulse tuần tự theo nhịp thời gian scene, đếm số, quét sáng bar, hiện tiêu đề `on_screen_text` đậm rõ trên `ComparisonSplit`).
  3. **Tái thiết kế khoảng thở & phân cấp UI trong `NeuralSignalStudio.app` + Đồng bộ `TimelineCanvasPreview`:**
     * Giãn padding/spacing (`16–20px` container, `14–16px` card padding), tách row quá tải trong `NewVideoBuilderView.swift` thành lưới 2 hàng thoáng mắt, bọc `ScrollView` ở `ControlPane.swift`, thêm selector `VoiceTonePreset`, nút `Nghe thử` & `Pre-warm Cache`, và cập nhật `TimelineCanvasPreview.swift` khớp tỷ lệ `SafeZone`/typography mới.

* **Quy tắc bảo toàn (Zero Regression):**
  * Không chỉnh sửa legacy episodes `src/data/episodes/ep01..ep03` hay các component của legacy series (`TechExplainer.tsx`, `CyberExplainer.tsx`, `ScaleEditorial.tsx`, `scripts/generate_assets.py`).

### Giai đoạn 4 (Đang chờ duyệt — Tập 4 `ep04`: Mac mini vs. Build PC — Designed-to-Scale Editorial Tech)
* **Mục tiêu chính:**
  * Sản xuất **Tập 4 (`ep04`)** cho kênh **Neural Signal** với định dạng dọc **`9:16` (`1080×1920`, `30fps`)**:
    * **Tiêu đề / Chủ đề:** `"Tại sao thời điểm này nên mua Mac mini thay vì tự build PC?"` (`AI Hardware & Tech Buying Guide`)
    * **Phong cách & Template:** **Designed-to-Scale Editorial Tech** — tái sử dụng sạch template `ScaleEditorial` (`src/templates/ScaleEditorial.tsx`) mà **không làm ảnh hưởng đến `ep03`**.
    * **Sản phẩm đầu ra:** 5 custom components mới trong `src/components/scale/`, mở rộng tối thiểu kiểu & routing, đăng ký composition `Ep04-MacMiniVsPC-9x16` trong `src/Root.tsx`, xuất MP4 sạch không watermark tại `output/NeuralSignal_EP04_Mac_Mini_Vs_PC.mp4`.
* **Quy tắc bất biến (Zero Refactor Rule):**
  * **KHÔNG chỉnh sửa hoặc refactor** `src/EpisodeComposition.tsx`, `scripts/generate_assets.py`, `ep01`, `ep02`, `ep03` (JSON & 5 components của `ep03`), và toàn bộ templates/components hiện có (`TechExplainer.tsx`, `CyberExplainer.tsx`, `NatureStats.tsx`, `TravelTimeline.tsx`, `CityUpdate.tsx`).
  * Chỉ thực hiện **mở rộng cộng thêm tối thiểu**:
    1. `src/types/episode.ts`: thêm `Ep04ScaleVisualComponent = 'MacMiniVsTowerScale' | 'PcVramCostBar' | 'UnifiedMemoryAndPowerBento' | 'PcVsMacDecisionMatrix' | 'ChoiceToggleAndLogoOutro'` vào `SceneData.visualComponent` (giữ nguyên `ScaleVisualComponent`).
    2. `src/templates/ScaleEditorial.tsx`: thêm 5 `case` mới cho `ep04` trong `renderScaleVisual()` (giữ nguyên toàn bộ 5 `case` của `ep03`).
    3. `src/components/EpisodeAudio.tsx`: thêm `'ChoiceToggleAndLogoOutro'` vào kiểm tra `chimeOffset` cạnh `'HypeFadeAndLogoOutro'`, `'ChecklistAndLogoOutro'`, `'ToggleOffAndLogoOutro'`.
    4. `src/Root.tsx`: thêm composition `Ep04-MacMiniVsPC-9x16` (`1080×1920`, `30fps`, `durationInFrames` động) cạnh `Ep01-*`, `Ep02-*`, `Ep03-*`.
* **Files & Bảng màu `ep04`:**
  * `data/scripts/ep04_mac_mini_vs_pc.json` (raw script record) và `src/data/episodes/ep04_mac_mini_vs_pc.json` (`id: "ep04"`, `episodeNumber: 4`, `channel: "Neural Signal"`, `template: "ScaleEditorial"`).
  * Bảng màu Designed-to-Scale: Background `#F4EBE0`, Surface `#F9F2E8`, SurfaceAlt `#F6EFE4`, Accent `#D0683A`, AccentSoft `#CFE3B2`, Ink `#1D1B18` (giữ đồng bộ paper grain, `28×14` isometric diamond hairline grid, hard-offset ink shadow & 9:16 safe zones).
  * Copy `public/media/ep01/logo.jpg` & `banner.jpg` -> `public/media/ep04/`.
* **Kịch bản 5 Scenes cho `ep04`:**

| Scene | Section | `visualComponent` | Tóm tắt nội dung & Visual Designed-to-Scale |
| :--- | :--- | :--- | :--- |
| **1** | `Hook` | `MacMiniVsTowerScale` | Khối vuông gọn `Mac mini` đối chiếu silhouette `PC Tower` nét đứt khổng lồ trên lưới hairline (`"15 TRIỆU: MAC MINI vs. BUILD PC"`). |
| **2** | `Lý do 1: Giá & Bộ nhớ thời AI` | `PcVramCostBar` | Biểu đồ cột chi phí xếp chồng: `Build PC` phình cao khi cộng `CPU` + `Main` + `RAM` + khối coral/đỏ khổng lồ `GPU (VRAM)` so với baseline `Mac mini (~15M)` (`"Card đồ họa nhiều VRAM = Quá đắt"`). |
| **3** | `Lý do 2: Kiến trúc & Điện năng` | `UnifiedMemoryAndPowerBento` | 3 bento cards đánh số: `[01] Unified Memory` (sơ đồ shared pool CPU+GPU), `[02] Silent & Compact`, `[03] Power Draw` (so sánh watt meter Mac mini vs PC Tower). |
| **4** | `Góc nhìn công bằng` | `PcVsMacDecisionMatrix` | Ma trận 2 cột Designed-to-Scale: `BUILD PC` (`Gaming`, `Nâng cấp`, `3D CUDA`) vs `MAC MINI` (`Work`, `Code`, `Edit`, `Local AI 24/7`). |
| **5** | `Kết luận & CTA` | `ChoiceToggleAndLogoOutro` | Hai nút chọn tactile `[ MAC MINI ]` vs `[ BUILD PC ]` pulse nhẹ, tiếp nối ở ~2 giây cuối (`outroLen = 52`) bằng logo lockup **Neural Signal** (`logo.jpg`, `EP.04 • NEURAL SIGNAL`). |

* **Điểm cần User chốt nhanh trước khi chạy Execution (Approval Gate):**
  1. **Phụ đề (`showSubtitles`):** Tắt vietsub (`"showSubtitles": false`, đồng bộ `ep01`/`ep02`/`ep03` gần nhất) hay bật (`true`) trong safe zone? *(Đề xuất: `false`)*
  2. **Nhịp độ (`voiceRate` & `playbackSpeed`):** Dùng nhịp nhanh **`x1.6`** (`"voiceRate": "+60%"`, `"playbackSpeed": 1.6`, `"transitionFrames": 10`) hay nhịp chuẩn **`1.0x`** (`"voiceRate": "-5%"`, `"playbackSpeed": 1.0`, `"transitionFrames": 15`)? *(Đề xuất: `x1.6`)*
* **Ngoài phạm vi Giai đoạn 4 (Out-of-scope):**
  * Paid APIs / cloud TTS / cloud video generation bên thứ 3.
  * Sửa đổi hoặc refactor `EpisodeComposition.tsx`, `scripts/generate_assets.py`, `ep01`, `ep02`, `ep03`, hoặc các template/component cũ.
  * Tự động đăng bài lên mạng xã hội.

### Giai đoạn 3 (Đã nghiệm thu `AC-18`..`AC-23 PASS` — Tập 3 `ep03`: Designed-to-Scale AI PC Buying Guide)
* **Mục tiêu chính:**
  * Sản xuất **Tập 3 (`ep03`)** cho kênh **Neural Signal** với định dạng dọc **`9:16` (`1080×1920`, `30fps`)**:
    * **Tiêu đề:** `Mua máy tính thời đại AI: Đừng tốn tiền oan vì mác 'AI PC'`
    * **Chủ đề:** `AI Hardware & Buying Guide`
    * **Tham chiếu thẩm mỹ:** `https://designed-to-scale.vercel.app` (Tactile Editorial Paper, Swiss hairline grid, hard-offset ink borders & pastel semantic fills).
    * **Sản phẩm đầu ra:** Template `ScaleEditorial`, 5 custom components trong `src/components/scale/`, đăng ký composition `Ep03-DesignedToScale-9x16` trong `src/Root.tsx`, xuất MP4 sạch không watermark tại `output/NeuralSignal_EP03_AI_PC_Buying_Guide.mp4`.
* **Quy tắc bất biến (Zero Refactor):**
  * **KHÔNG viết lại hoặc refactor** kiến trúc core pipeline đang chạy ổn định (`EpisodeComposition.tsx`, `EpisodeAudio.tsx`, `scripts/generate_assets.py`, `TechExplainer.tsx`, `CyberExplainer.tsx`, `NatureStats.tsx`, `TravelTimeline.tsx`, `CityUpdate.tsx`).
  * Chỉ thực hiện mở rộng cộng thêm tối thiểu tại `src/types/episode.ts`, `src/EpisodeComposition.tsx`, `src/components/EpisodeAudio.tsx` và `src/Root.tsx`.
  * `scripts/generate_assets.py --episode ep03` tự động phân giải `src/data/episodes/ep03_ai_pc_buying_guide.json` thông qua `resolve_episode_path('ep03')` mà **không cần sửa bất kỳ dòng nào** trong `scripts/generate_assets.py`.
* **Bảng màu & Thẩm mỹ Designed-to-Scale (`ep03`):**
  * Warm Tactile Paper Background: `#F4EBE0` / `#F7EFE4`
  * Tactile Card Surface: `#F9F2E8` / `#F8F0E6`
  * Hairline Grid & Dividers: `#DDD3C5` / `#E6DDD0`
  * Dark Ink & Hard-Offset Tactile Shadow: `#1D1B18` (`1.5px 2.5px 0 #1D1B18`)
  * Pastel Semantic Fills:
    * Sage / Mint Green: `#CFE3B2` / `#B2D491` / `#7FC278`
    * Violet: `#E7DDF5` / `#EBE3F1`
    * Warm Peach / Orange: `#FCDBBD` / `#D0683A`
  * Texture & Typography: Lớp grain giấy tinh tế bằng SVG `feTurbulence`, lưới `28×14` isometric diamond / Swiss hairline grid, `JetBrains Mono` cho nhãn kỹ thuật/chỉ số (`[01]`, `[02]`, `[03]`, `[CLOUD]`, `[LOCAL]`, `[AUDIT: HYPE]`), `Be Vietnam Pro` cho tiêu đề và nội dung tiếng Việt sắc nét; tuân thủ **9:16 safe zones** (chừa lề phải `>= 104px` cho cụm icon mạng xã hội và `>= 384px` vùng `20%` đáy dưới).
* **Kịch bản 5 Scenes cho `ep03` (`src/data/episodes/ep03_ai_pc_buying_guide.json` & bản sao `data/scripts/ep03_ai_pc_buying_guide.json`):**

| Scene | Section | `visualComponent` | Tóm tắt nội dung & Visual Designed-to-Scale |
| :--- | :--- | :--- | :--- |
| **1** | `Hook` | `AiPcBadgeAudit` | Card laptop tối giản trên lưới Swiss hairline với nhãn `AI PC`; đường gạch ngang dứt khoát + badge tactile `[AUDIT: HYPE]` xuất hiện mượt mà bóc trần chiêu tiếp thị. |
| **2** | `CloudReality` | `CloudVsLocalLoadDiagram` | Sơ đồ kiến trúc vector 1px nối `BROWSER (LOCAL)` (thanh tải `CPU: 5%`) qua mũi tên luồng dữ liệu hairline lên `CLOUD SERVER` (100% khối lượng tính toán AI). |
| **3** | `LocalAiPriority` | `HardwarePriorityStack` | 3 bento-card xếp dọc đánh số monospace `01`, `02`, `03` xuất hiện tuần tự: `01 RAM / VRAM` (thanh trọng số lớn nhất), `02 GPU`, `03 NVMe SSD`. |
| **4** | `BuyingFormula` | `TwoTrackDecisionMatrix` | Ma trận so sánh 2 cột hairline rõ ràng: Trái `WEB AI` / `CLOUD AI` (`Mỏng nhẹ · Pin trâu · Màn hình đẹp`) vs Phải `LOCAL AI / PRO` (`RAM 24–32GB+ · GPU mạnh · SSD nhanh`). |
| **5** | `Outro_CTA` | `HypeFadeAndLogoOutro` | Nhãn `AI PC HYPE` thu nhỏ/mờ dần; câu hỏi CTA trung tâm `"Bạn mua máy để làm gì?"` hiện sắc nét, tiếp nối ở ~2 giây cuối bằng logo lockup **Neural Signal** tối giản (`logo.jpg` trong khung viền `#1D1B18` + hard-offset shadow + `EP.03 • NEURAL SIGNAL`). |

* **Điểm cần User chốt nhanh trước khi chạy Execution (Approval Gate):**
  1. **Phụ đề (`showSubtitles`):** Giữ **tắt vietsub** (`"showSubtitles": false`, đồng bộ phong cách sạch của `ep01` và `ep02` hiện tại) hay **bật vietsub** trong safe zone? *(Mặc định đề xuất: `false` theo chuẩn `ep01`/`ep02` gần nhất).*
  2. **Nhịp độ (`voiceRate` & `playbackSpeed`):** Dùng nhịp nhanh **`x1.6`** (`"voiceRate": "+60%"`, `"playbackSpeed": 1.6`, `"transitionFrames": 10` giống `ep01`/`ep02`) hay nhịp chuẩn (`"-5%"` / `1.0x`)? *(Mặc định đề xuất: `x1.6` đồng bộ toàn series Neural Signal).*
* **Ngoài phạm vi Giai đoạn 3 (Out-of-scope):**
  * Paid APIs / cloud TTS / cloud video generation bên thứ 3.
  * Sửa đổi hoặc refactor `EpisodeComposition.tsx` (ngoài `TEMPLATE_MAP`), `scripts/generate_assets.py`, `TechExplainer`, `CyberExplainer`, `NatureStats`, `TravelTimeline`, `CityUpdate`.
  * Tự động đăng bài lên mạng xã hội.

### Giai đoạn 2 (Đã nghiệm thu `AC-8`..`AC-17 PASS` — Tool Upgrades + `ep01` x1.6 + Tập 2 `ep02` Cyber AI Privacy)
* **Mục tiêu chính:**
  1. **Nâng cấp công cụ 100% Local:** Cài đặt `ffmpeg`, `uv`, `Blender` qua Homebrew và cấu hình **Blender MCP** (`mcp-for-blender`) trong `/Users/jr/.gemini/config/mcp_config.json` kèm addon Blender.
  2. **Hoàn tất tinh chỉnh `ep01` (`x1.6` + Tắt phụ đề):** Hoàn thành bước đồng bộ audio bị gián đoạn từ cuối Giai đoạn 1 (`generate_assets.py --episode ep01 --skip-sfx`) cho `src/data/episodes/ep01.json` (`showSubtitles: false`, `voiceRate: "+60%"`, `playbackSpeed: 1.6`, `transitionFrames: 10`) mà **không refactor core pipeline**.
  3. **Sản xuất Tập 2 (`ep02` — Cyber / Tech-Noir AI Privacy):** Tạo video dọc **`9:16` (`1080×1920`, `30fps`)** cho kênh **Neural Signal** với chủ đề **"Đoạn chat của bạn có đang dạy AI khôn hơn?"**, kết hợp **Blender 3D Cyber B-roll + hậu kỳ `ffmpeg`**, template **`CyberExplainer`** và **5 custom Cyber components**, xuất file MP4 sạch không watermark tại `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4`.
* **Quy tắc bất biến từ User:** **KHÔNG viết lại hoặc refactor** kiến trúc core pipeline đang chạy ổn định (`EpisodeComposition.tsx`, `scripts/generate_assets.py`, `EpisodeAudio.tsx`, `TechExplainer.tsx`, `NatureStats.tsx`, `TravelTimeline.tsx`, `CityUpdate.tsx`). Chỉ mở rộng tối thiểu ở các điểm cần thiết.
* **Bảng màu & Thẩm mỹ Cyber / Tech-Noir (`ep02`):**
  * Deep Black / Obsidian BG: `#050811` (accent nền `#070B12`)
  * Cyber Grid / Card Surface: `#0F172A`
  * Primary Neon Cyan: `#00F0FF` / `#00E5FF` (đồng bộ nhận diện logo & banner Neural Signal)
  * Warning Alert Neon Red/Pink: `#FF0055` (kèm điểm nhấn phụ `#FF6B2B` khi cần phân cấp cảnh báo)
  * Bright White Ink: `#F8FAFC`
  * Hiệu ứng & Typography: Digital grid, CRT scanlines tinh tế, góc khung HUD, hiệu ứng RGB split / glitch chuyển cảnh, âm thanh tech click/whoosh, font sans đậm (`Be Vietnam Pro` / `Montserrat` có neon glow) + monospace (`JetBrains Mono` subset `vietnamese`) cho tag terminal/HUD, **tuân thủ vùng an toàn `9:16`** (tránh mép phải chứa icon mạng xã hội và vùng `20%` đáy dưới).
* **Kịch bản 5 Scenes cho `ep02` (`src/data/episodes/ep02_ai_privacy.json`):**

| Scene | Section | Thời lượng mục tiêu | `visualComponent` | `onScreenText` | Ghi chú / Voiceover |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `Hook` | `0–5s` (+ sync VO) | `ChatToBrainFlow` | `"ĐOẠN CHAT CỦA BẠN = DỮ LIỆU DẠY AI?"` | Terminal chat tối giản (`"Viết email cho sếp"`, `"Tóm tắt hợp đồng"`, `"Tâm sự..."`) tan thành hạt dữ liệu cyan chảy vào bộ não AI 3D hologram xoay. |
| **2** | `Tin mới & Thực tế` | `5–15s` (+ sync VO) | `MissingToggleUI` | `"Nút tắt chia sẻ dữ liệu biến mất?"` | Security HUD Settings UI; con trỏ quét tới `"Cải thiện mô hình AI"`, nút gạt chớp đỏ `#FF0055`, glitch và biến mất hiện `[MISSING_OPTION]`. |
| **3** | `Giải thích dễ hiểu` | `15–38s` (+ sync VO) | `DataToServerStream` | `"Mặc định: AI có thể học từ chat của bạn"` | Bản đồ mạch node số; các gói tin phát sáng đỏ (`KEY`, `CONTRACT`, `BANK_ID`) chạy dọc mạch PCB từ smartphone lên lõi AI Server khổng lồ phía trên. |
| **4** | `Cách tự bảo vệ` | `38–55s` (+ sync VO) | `PrivacyChecklistAndRedact` | `"1. Tắt 'Cải thiện mô hình' • 2. Xóa thông tin nhạy cảm"` | Màn hình quét bảo mật: checklist gõ chữ terminal 2 bước ở trên, khung prompt mẫu bên dưới bị tia laser cyan quét qua và bôi đen tức thì (`[REDACTED]`) tên riêng & số điện thoại. |
| **5** | `Outro_CTA` | `55–65s` (+ sync VO) | `ToggleOffAndLogoOutro` | *(Đề xuất chờ User chốt)* `"Tắt ngay để bảo vệ dữ liệu 🔒"` | *(Đề xuất chờ User chốt vì tin nhắn gốc bị ngắt sau Scene 4)* VO đề xuất: `"Chỉ một thao tác gạt tắt đơn giản là bạn đã dựng lên lá chắn bảo vệ thông tin cá nhân. Lưu lại ngay và theo dõi Neural Signal để dùng AI an toàn hơn mỗi ngày!"` — Visual: nút gạt mượt sang `OFF`, khiên/ổ khóa hologram cyan khóa chặt kèm sóng radar, kết thúc bằng **Neural Signal** `logo.jpg` & `banner.jpg` cùng hiệu ứng cyber glitch nhẹ ở ~2s cuối. |

* **Ngoài phạm vi Giai đoạn 2 (Out-of-scope):**
  * Paid APIs / cloud TTS / cloud video generation bên thứ 3.
  * Viết lại hoặc thay đổi hành vi các template Giai đoạn 1 (`NatureStats`, `TravelTimeline`, `CityUpdate`, `TechExplainer`).
  * Tự động đăng video lên mạng xã hội (`socialMetadata` chỉ lưu trong JSON phục vụ xuất bản).

### Giai đoạn 1 (Đã nghiệm thu — Tập 1 `ep01` Neural Signal)
* **Mục tiêu chính:** Đánh dấu video **Neural Signal — "Tại sao RAM là 'vua' mới trong thời đại AI?"** là **Tập 1 (`ep01`) chính thức đầu tiên của series**, xóa bỏ hoàn toàn tập thử nghiệm Đỉnh Lảo Thẩn trong khi giữ nguyên nền tảng reusable (`NatureStats`, `TravelTimeline`, `CityUpdate`, `SmartBackground`, Python audio pipeline).
* **Tài nguyên Branding của User (đã lưu tại `public/media/ep01/`):**
  * `public/media/ep01/logo.jpg` & `public/media/ep01/banner.jpg`.
* **Bảng màu `ep01` (Light Editorial):** `#FEF3E9` / `#FFF7F0` / `#FDF4E9` / `#F67030` / `#FBC299` / `#282725`.

---

## 2. Yêu cầu đã thống nhất & Tiêu chí nghiệm thu (Agreed Requirements & Acceptance Criteria)

### Tiêu chí Giai đoạn 6 (`AC-37`..`AC-43` — Studio v3: Background Templates Động, 10 Graphic Effects, Auto-Apply JSON & Episode Manager — Đã `PASS`)
* [x] **AC-37 (6 Animated Background Templates trong `remotion-engine`):**
  * Tạo `neuralsignal-studio/remotion-engine/src/components/AnimatedBackground.tsx` hỗ trợ `style.bg_preset`: `minimal_grid`, `aurora_mesh`, `cyber_matrix`, `satin_waves`, `tactile_paper`, `bokeh_orbs`.
  * Tích hợp vào `VideoComposition.tsx` thay cho lớp grid tĩnh đơn lẻ; tất cả dùng hàm deterministic theo `useCurrentFrame()`.
* [x] **AC-38 (10 Graphic Card Effects theo ảnh tham chiếu & Áp Dụng Đồng Bộ Toàn Studio):**
  * Tạo `neuralsignal-studio/remotion-engine/src/lib/surfaceEffects.tsx` (`<SurfaceCard>` + `getSurfaceEffectStyle()`) triển khai đủ **10 hiệu ứng** (`glass`, `neumorphism`, `drop_shadow`, `glow`, `gradient_overlay`, `outer_glow`, `inner_shadow`, `bevel_emboss`, `satin`, `texture_overlay`) + `none`.
  * Áp dụng đồng bộ vào các card của toàn bộ 9 templates (`HookTitle`, `ComparisonSplit`, `BarChart`, `BulletList`, `PromptTerminal`, `StepFlow`, `StatHighlight`, `CodeDiff`, `OutroCta`) và `VisualMediaCard.tsx`.
  * Tạo `StudioVFX.tsx` hỗ trợ `vfx.preset` (`none`, `sakura`, `cyber_rain`, `bokeh_glow`, `film_grain`) tương thích ngược với `vfx.sakura`.
* [x] **AC-39 (Khoá Giọng Đọc Mặc Định, Nút Cập Nhật/Tải Internet & Tự Chủ Hình Ảnh Trong `NeuralSignalStudio.app`):**
  * **Khoá giọng `Nam Minh` (`lockVoiceProfile`, mặc định BẬT):** Lưu bền vững cấu hình giọng (`vi-VN-NamMinhNeural`, `natural`, `+60%`) qua `UserDefaults`; tự động giữ nguyên khi nạp/dán JSON, mở tập khác hoặc tạo mới.
  * **Nút `Cập nhật / Tải Internet` ngay kế bên `Nghe thử giọng`:** Gọi `PipelineService.updateAndSyncVoiceOnline()` để kiểm tra mạng, nâng cấp `edge-tts` trong `.venv-tts` (`uv`/`pip install -U edge-tts`), kiểm thử live `vi-VN-NamMinhNeural`, và pre-warm/tải mới toàn bộ scene hiện tại (`tts_engine.py` bổ sung `--force-refresh` & `3` lần retry Edge-TTS).
  * **Style Packs Dựng Sẵn + Auto-Apply + Tự Gán Icon/Media:** Mở rộng `NewVideoDraft.swift` (`BackgroundPreset`, `SurfaceEffectPreset`, `VfxPreset`, `StudioStylePack`), UI chọn 6 Background & 10 Graphic Effects trực quan, nút **`✨ Tự làm đẹp (Style + Hình)`**, và tự động áp Style + gán icon phù hợp (`autoAssignMediaIfMissing`) khi nạp/dán JSON; cập nhật `schema.json` và `types.ts`.
* [x] **AC-40 (Auto-Save JSON & Trình Quản Lý Tập `EpisodeManager`):**
  * `PipelineService.renderStudioVideo()` tự động lưu JSON vào `neuralsignal-studio/episodes/<id>.json` khi render thành công; sao lưu `ep09_cai_thien_ban_than_ai.json` từ `src/input.json`.
  * Thêm sheet **Quản lý Tập** (`EpisodeManagerView.swift`) mở từ header `ContentView.swift`: hiển thị danh sách tập, số scene, badge `MP4 ✓`, hỗ trợ **Mở**, **Nhân bản**, **Xoá JSON**, **Mở MP4 / Mở Finder**.
* [x] **AC-41 (Đồng bộ Preview & Không Chỉnh Timeline):**
  * Cập nhật nhẹ `TimelineCanvasPreview.swift` hiển thị màu/hiệu ứng background tương ứng để preview nhất quán mà **không thay đổi cấu trúc/chức năng Timeline**.
* [x] **AC-42 (Zero Regression & Tương thích Ngược):**
  * Legacy root `npx tsc --noEmit` exit `0`, `src/Root.tsx` (`Ep01`..`Ep03`) không bị ảnh hưởng.
  * `NeuralSignal-Studio` load sạch `input.json` (`995`f / `33.17s`).
* [x] **AC-43 (Build App, Typecheck & Kiểm chứng Render Thực Tế):**
  * `cd neuralsignal-studio/remotion-engine && npx tsc --noEmit` exit `0`.
  * `xcodebuild -project macos-app/NeuralSignalStudio.xcodeproj -scheme NeuralSignalStudio -configuration Release build` exit `0` và cập nhật `/Users/jr/Movies/VideoAntigravity/NeuralSignalStudio.app` (`codesign -v -v` hợp lệ).
  * Live TTS `--preview --force-refresh` (`vi-VN-NamMinhNeural`, `+60%`): `SYNTH_OK:0:edge:vi-VN-NamMinhNeural` (`2.205s`, `24,473` bytes).
  * Render test MP4 clip (`verify_stage6_clip.mp4`: `h264`, `1080×1920`, `30fps`, `aac 48000Hz stereo`) & inspect trực quan 4 PNG stills (`s1_glass_aurora.png`, `s2_glass_split.png`, `s3_glass_steps.png`, `s3_cyber_outerglow.png`).

### Tiêu chí Giai đoạn 5 (`AC-30`..`AC-36` — Studio Engine v2: TTS Multi-Voice + Cache, 9:16 Scale & Animation, macOS UI Spacing — Đã `PASS`)
* [x] **AC-30 (Môi trường `.venv-tts` Python 3.12 + Piper Offline Neural Models & `tts_engine.py`):**
  * Thiết lập môi trường `.venv-tts` (Python 3.12 via `uv`) cài thành công `piper-tts`, `onnxruntime` (và `edge-tts` fallback/cloud), tải về `neuralsignal-studio/models/piper/` tối thiểu 3 model tiếng Việt (`vi_VN-vais1000-medium`, `vi_VN-25hours_single-low`, `vi_VN-vivos-x_low`) + tối thiểu 2 model tiếng Anh (`en_US-lessac-medium`, `en_US-ryan-medium`).
  * Tạo `neuralsignal-studio/scripts/tts_engine.py` hỗ trợ:
    * Tổng hợp `edge-tts` luôn gọi ở `rate=+0%, pitch=+0Hz` (loại bỏ hoàn toàn lỗi `NoAudioReceived` do `+60%` và loại bỏ `sleep` tuần tự chậm chạp), chạy song song (`asyncio.Semaphore(3)`), áp dụng tốc độ (`atempo`) và sắc thái (`--tone`: `natural`, `podcast_warm`, `energetic`, `crisp`) cục bộ bằng `ffmpeg`.
    * Tổng hợp `piper` offline (`0.2–0.5s/scene`), làm cả lựa chọn chính lẫn **fallback tự động khi Edge-TTS lỗi/mất mạng** (chỉ rơi về macOS `Linh` khi thiếu cả `.venv-tts` lẫn mạng).
    * Hỗ trợ `--preview` (tạo sample ngắn) và `--prewarm-only` (chỉ điền cache, không cần ghép file đích).
* [x] **AC-31 (Scene-Level TTS Disk Cache & Giảm thời gian chờ về ~0s khi tái sử dụng):**
  * Lưu cache bền vững tại `neuralsignal-studio/cache/tts/<sha256>.mp3` theo khóa `(engine, voice_id, tone_preset, rate_pct, normalized_text)`.
  * Kiểm chứng đo thời gian trên kịch bản `ep07_dung_ai_tot_hon.json` (5 scenes):
    * Lần chạy 1 (cold cache) không xuất hiện chuỗi retry lỗi `rate=+60% NoAudioReceived` trong log và không rơi về giọng `Linh`.
    * Lần chạy 2 (warm cache / giữ nguyên text) đạt **5/5 cache hit** và hoàn thành ghép `voiceover.mp3` trong **`< 2.0 giây`**; sửa 1 scene chỉ tổng hợp lại đúng 1 scene đó.
* [x] **AC-32 (Mở rộng Kho Giọng Đọc & Điều khiển Voiceover trong `NeuralSignalStudio.app`):**
  * Mở rộng `TtsVoice` trong `NewVideoDraft.swift` lên **>= 13 giọng** (3+ Piper Offline Việt, 2 Piper Offline Anh, 2 Edge Việt `NamMinh`/`HoaiMy`, 8+ Edge `MultilingualNeural` nói tiếng Việt như `Andrew`, `Brian`, `Ava`, `Emma`, `William`, `Remy`, `Vivienne`, `Hyunsu`), vẫn tương thích ngược khi đọc JSON cũ (`ep06`, `ep07`).
  * Thêm `VoiceTonePreset` (`Tự nhiên`, `Podcast Trầm Ấm`, `Review Sôi Nổi`, `Tin Tức Sắc Nét`) và lưu trong `audio.voice_id` / `audio.voice_tone` của schema JSON.
  * `PipelineService.swift` chuyển sang gọi `tts_engine.py`, thêm nút **`Nghe thử giọng`** (`AVAudioPlayer`), nút **`Tải trước giọng (Pre-warm)`**, và badge hiển thị tỷ lệ cache (`X/Y scenes đã cache ⚡`).
* [x] **AC-33 (Nâng cấp Tỷ lệ `9:16`, Cân đối Không gian & SafeZone trong `remotion-engine`):**
  * Tạo `src/lib/layout.ts` cung cấp metric scale chuẩn cho `1080×1920` (`9:16`) so với `1920×1080`/`1080×1080`.
  * Cập nhật `SafeZone.tsx` & `SceneChrome.tsx`:
    * Trên `9:16`: lề ngang cân đối hơn (`left: 72px`, `right: 92px` vẫn chừa vùng icon phải), `paddingTop >= 120px` tách bạch dưới `SceneChrome` phóng to rõ nét (`16px` mono, progress bar `5px`), và `paddingBottom` thích ứng theo `input.subtitles?.enabled` (`280px` khi tắt phụ đề, `420px` khi bật phụ đề).
  * Cập nhật toàn bộ **9 templates** (`HookTitle`, `ComparisonSplit`, `PromptTerminal`, `StepFlow`, `BulletList`, `BarChart`, `StatHighlight`, `CodeDiff`, `OutroCta`) + `VisualMediaCard.tsx`:
    * `ComparisonSplit` hiển thị `scene.on_screen_text` thành tiêu đề lớn đậm (`44–50px`) phía trên 2 cột.
    * Tiêu đề `44–54px`, kicker `18–22px`, chữ thẻ/bullet `22–28px`, icon `96–136px`, card padding `24–32px`, khoảng cách thẻ `20–28px` — tổng khối nội dung chiếm **~60%–72%** chiều cao vùng an toàn, không nhỏ lọt thỏm, không lệch trái, không tràn safe zone.
* [x] **AC-34 (Nâng cấp Animation Xuyên Suốt trên Toàn Bộ 9 Templates & Transitions):**
  * `VideoComposition.tsx`: thay `fade()` đơn điệu bằng transition đa dạng (`slide` / `wipe` / `fade` mượt) + nền ambient grid trôi nhẹ / radial glow thở liên tục theo `useCurrentFrame()`.
  * Toàn bộ 9 templates + `VisualMediaCard.tsx`: mọi scene đều có entrance spring rõ lực + **chuyển động liên tục có chủ đích suốt thời lượng scene** (floating icon nhẹ, highlight quét tuần tự qua từng block/step/bullet theo tiến trình scene, bar shimmer, winner badge pulse, count-up + ring pulse ở `StatHighlight`, strikethrough + arrow ở `CodeDiff`), tất cả dùng hàm deterministic theo `frame`.
* [x] **AC-35 (Cải thiện Khoảng thở & Phân cấp Bố cục UI trong `NeuralSignalStudio.app` + Đồng bộ `TimelineCanvasPreview`):**
  * Cải tổ layout tại `NewVideoBuilderView.swift`, `ControlPane.swift`, `TimelineEditorView.swift`, `ScriptEditorPane.swift`, `ContentView.swift`:
    * Tăng container padding (`18–20px`), section spacing (`16–18px`), card padding (`14–16px`), tách hàng 5 ô chật trong `sceneEditorCard` thành 2 hàng rõ ràng có label, bọc `ScrollView` trong `ControlPane` để không chèn ép `LogView`, đảm bảo cửa sổ tối thiểu `1120×740` hiển thị thoáng, không cắt chữ hay đè control.
  * Cập nhật `TimelineCanvasPreview.swift` đồng bộ tỷ lệ `SafeZone`, tiêu đề `ComparisonSplit` và cỡ chữ `9:16` mới với Remotion.
* [x] **AC-36 (Build App, Typecheck & Kiểm chứng Trực quan MP4 Tập 7 + Zero Regression):**
  * `cd neuralsignal-studio/remotion-engine && npx tsc --noEmit` exit `0`.
  * `xcodebuild -project macos-app/NeuralSignalStudio.xcodeproj -scheme NeuralSignalStudio -configuration Release build` thành công (`exit 0`) và cập nhật `/Users/jr/Movies/VideoAntigravity/NeuralSignalStudio.app`.
  * Chạy `tts_engine.py` trên `ep07_dung_ai_tot_hon.json` (đo cold vs warm cache `< 2s`), render thử `NeuralSignal-Studio` từ `ep07_dung_ai_tot_hon.json` ra MP4 sạch, kiểm tra `ffprobe` (`1080×1920`, `30fps`, `h264 + aac`), và inspect trực quan tối thiểu **5 PNG stills** (Scene 1..5 của `ep07`, đặc biệt Scene 2 `ComparisonSplit`, Scene 3 `PromptTerminal`, Scene 4 `StepFlow`) xác nhận UI to rõ chiếm ~60–72% safe zone, cân đối, không đè chữ/safe zone, và legacy `Ep01`..`Ep03` (`src/Root.tsx`, `npx tsc --noEmit` ở root) không bị hồi quy.

### Tiêu chí Giai đoạn 1 (`AC-1`..`AC-7` — Đã `PASS` ở bản baseline `-5%`)
* [x] **AC-1 (Xóa tập cũ & Chuẩn hóa Tập 1 `ep01.json`):** Đã xóa tập Lảo Thẩn và chuẩn hóa `src/data/episodes/ep01.json` (`TechExplainer`, 5 scenes).
* [x] **AC-2 (Python Audio & Media Pipeline cho `ep01` — 100% Local):** Đã copy `logo.jpg` & `banner.jpg`, tạo 5 `.mp3` local, đồng bộ manifest.
* [x] **AC-3 (`TechExplainer` Template & 5 Custom Diagram Components):** Đã xây dựng `TechExplainer.tsx` và 5 components trong `src/components/tech/`.
* [x] **AC-4 (Composition Registration & TypeScript):** Đã đăng ký `Ep01-NeuralSignal-9x16` trong `src/Root.tsx`; `tsc --noEmit` exit `0`.
* [x] **AC-5 (Subtitles, SFX & Audio Ducking):** Đã triển khai `SubtitlesOverlay.tsx` (light theme) & `EpisodeAudio.tsx` (ducking + SFX).
* [x] **AC-6 (Zero Paid APIs & Reusable Platform Preserved):** 100% local, giữ nguyên các template reusable.
* [x] **AC-7 (Independent Render Verification & Live Studio):** Đã inspect 7 stills, render MP4 test clip và verify Studio `HTTP 200`.

### Tiêu chí Giai đoạn 2 (`AC-8`..`AC-17` — Đã `PASS`)
* [x] **AC-8 (Hoàn tất `ep01` tốc độ `x1.6` & Tắt Vietsub — Không refactor core):**
  * Xác nhận `src/data/episodes/ep01.json` giữ `"showSubtitles": false`, `"voiceRate": "+60%"`, `"playbackSpeed": 1.6`, `"transitionFrames": 10`.
  * Chạy `.venv/bin/python scripts/generate_assets.py --episode ep01 --skip-sfx` để tạo lại 5 file `.mp3` tốc độ `+60%` trong `public/audio/vo/ep01/` và đồng bộ lại `audioDurationSec` & `durationInFrames` (~`42–46s` @ `30fps`) trong `ep01.json`.
  * Kiểm chứng `Ep01-NeuralSignal-9x16`: `npx tsc --noEmit` exit `0`, render tối thiểu 2 PNG stills (giữa Scene 1 & 2s cuối Scene 5) + MP4 clip test ngắn xác nhận không hiển thị phụ đề, animation khớp `1.6x` và hiển thị trọn vẹn `logo.jpg` & `banner.jpg`.
* [x] **AC-9 (Cài đặt & Cấu hình công cụ Local: `ffmpeg`, `uv`, `Blender`, `Blender MCP`):**
  * Cài đặt thành công `ffmpeg` và `uv` qua Homebrew (`brew install ffmpeg uv`), xác minh `ffmpeg -version`, `uv --version`, `uvx --version` trả về exit `0`.
  * Cài đặt thành công `Blender` qua Homebrew Cask (`brew install --cask blender`), xác minh binary Blender CLI chạy được `--version`.
  * Ghi cấu hình **Blender MCP** vào `/Users/jr/.gemini/config/mcp_config.json` dưới dạng JSON hợp lệ:
    ```json
    {
      "mcpServers": {
        "blender": {
          "command": "uvx",
          "args": ["mcp-for-blender"]
        }
      }
    }
    ```
  * Chạy `uvx mcp-for-blender install-addon` thành công để cài Blender addon sẵn sàng cho session MCP tương tác tiếp theo.
* [x] **AC-10 (Tài sản Blender 3D Cyber B-Roll + Hậu kỳ FFmpeg cho `ep02`):**
  * Tạo script `scripts/render_cyber_3d.py` chạy headless qua Blender CLI (`blender --background --python scripts/render_cyber_3d.py`) để render asset 3D Cyber B-roll tối giản (tông `#050811` / `#00F0FF` / `#FF0055`, wireframe/hologram neural brain / data nodes / cyber backdrop) và hậu kỳ qua `ffmpeg` thành asset sạch tối ưu (`1080×1920`, không watermark, sẵn sàng layer nền opacity thấp trong `public/media/ep02/`).
  * Sao chép `logo.jpg` và `banner.jpg` của Neural Signal vào `public/media/ep02/` để `ep02` tự chủ branding manifest (`brandLogo`, `brandBanner`).
* [x] **AC-11 (Dữ liệu `src/data/episodes/ep02_ai_privacy.json` & Audio Pipeline `ep02`):**
  * Tạo `src/data/episodes/ep02_ai_privacy.json` với metadata: `id: "ep02"`, `episodeNumber: 2`, `channel: "Neural Signal"`, `title: "Đoạn chat của bạn có đang dạy AI khôn hơn?"`, `topic: "AI Privacy & Security"`, `aspectRatio: "9:16"`, `fps: 30`, `template: "CyberExplainer"`, `showSubtitles: true` (hoặc theo cấu hình chuẩn dễ đọc trên nền tối không chạm safe zone đáy 20%), bảng màu Cyber (`#050811`, `#0F172A`, `#00F0FF`, `#FF0055`, `#F8FAFC`), `socialMetadata`, và đủ 5 scenes (`Hook`, `Tin mới & Thực tế`, `Giải thích dễ hiểu`, `Cách tự bảo vệ`, `Outro_CTA`).
  * Chạy `.venv/bin/python scripts/generate_assets.py --episode ep02 --skip-sfx` (hoặc giữ SFX cục bộ hiện có) sinh 5 `.mp3` trong `public/audio/vo/ep02/` (`vi-VN-NamMinhNeural`), đo thời lượng chính xác bằng `/usr/bin/afinfo`, đồng bộ `durationInFrames`, `media` (Blender 3D B-roll), `brandLogo`, `brandBanner` vào `ep02_ai_privacy.json`.
* [x] **AC-12 (Mở rộng tối thiểu Core Pipeline — Không Refactor Kiến Trúc Cốt Lõi):**
  * Giữ nguyên cấu trúc lõi của `EpisodeComposition.tsx`, `EpisodeAudio.tsx`, `scripts/generate_assets.py`, `TechExplainer.tsx` và các template cũ (`NatureStats`, `TravelTimeline`, `CityUpdate`).
  * Chỉ thực hiện mở rộng tối thiểu:
    * `src/types/episode.ts`: thêm `'CyberExplainer'` vào `TemplateType`, thêm `CyberVisualComponent` (`ChatToBrainFlow`, `MissingToggleUI`, `DataToServerStream`, `PrivacyChecklistAndRedact`, `ToggleOffAndLogoOutro`) vào `SceneData.visualComponent`.
    * `src/EpisodeComposition.tsx`: load `JetBrains Mono` (subset `vietnamese`, `latin`) và thêm `CyberExplainer` vào `TEMPLATE_MAP`.
    * `scripts/generate_assets.py`: hỗ trợ fallback tìm `ep02_ai_privacy.json` khi truyền `--episode ep02` (hoặc dùng `episode["id"]` làm thư mục `public/audio/vo/<id>/` & `public/media/<id>/`).
    * `src/components/EpisodeAudio.tsx`: hỗ trợ `ToggleOffAndLogoOutro` cho `chimeOffset` ở ~2s cuối.
* [x] **AC-13 (`CyberExplainer` Template, 5 Cyber Components & 9:16 Safe Zones):**
  * Tạo `src/templates/CyberExplainer.tsx`: nền `#050811`/`#070B12`, digital grid + CRT scanlines nhẹ + HUD corner brackets + hiệu ứng RGB split/glitch nhẹ, badge `EP.02 • Neural Signal`, dùng `Be Vietnam Pro` / `Montserrat` + `JetBrains Mono`, layer B-roll 3D Blender ở opacity thấp không che chữ, và **đảm bảo mọi chữ/HUD chính nằm trong 9:16 safe zone** (chừa khoảng an toàn mép phải và 20% vùng đáy dưới).
  * Tạo đủ 5 components trong `src/components/cyber/`:
    1. `ChatToBrainFlow.tsx` (Scene 1 — `Hook`)
    2. `MissingToggleUI.tsx` (Scene 2 — `Tin mới & Thực tế`)
    3. `DataToServerStream.tsx` (Scene 3 — `Giải thích dễ hiểu`)
    4. `PrivacyChecklistAndRedact.tsx` (Scene 4 — `Cách tự bảo vệ`)
    5. `ToggleOffAndLogoOutro.tsx` (Scene 5 — `Outro_CTA`, gồm gạt `OFF`, khiên/ổ khóa hologram cyan với radar pulse, và `logo.jpg` + `banner.jpg` kèm glitch nhẹ ở ~2s cuối).
* [x] **AC-14 (Đăng ký Composition `Ep02` & TypeScript Clean):**
  * `src/Root.tsx` giữ `Ep01-NeuralSignal-9x16` và đăng ký thêm `Ep02-Cyber-AIPrivacy-9x16` (`1080×1920`, `30fps`, `durationInFrames` động từ `ep02_ai_privacy.json`).
  * `npx tsc --noEmit` thoát với `exit code 0`; `npx remotion compositions src/index.ts` hiển thị cả `Ep01-NeuralSignal-9x16` và `Ep02-Cyber-AIPrivacy-9x16`.
* [x] **AC-15 (Render Final Clean MP4 & Kiểm chứng Độc lập):**
  * Render sạch không watermark ra `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` bằng lệnh `npx remotion render src/index.ts Ep02-Cyber-AIPrivacy-9x16 output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` (`exit code 0`).
  * Kiểm tra stream video/audio của file MP4 bằng `ffprobe` (`1080×1920`, `30fps`, H.264 + AAC audio hợp lệ) và inspect trực quan tối thiểu 5 PNG stills đại diện 5 scenes của `ep02` (đúng dấu tiếng Việt, đúng bảng màu Cyber, không tràn vào vùng an toàn 9:16, Scene 5 hiển thị rõ `logo.jpg` & `banner.jpg`).

* [x] **AC-16 (Tinh chỉnh tốc độ `ep02` lên `x1.6` — Giọng đọc & Chuyển động):**
  * Cập nhật `src/data/episodes/ep02_ai_privacy.json`: `"voiceRate": "+60%"`, `"playbackSpeed": 1.6`, `"transitionFrames": 10` (giữ nguyên `showSubtitles: true` trong safe zone).
  * Cập nhật `CyberExplainer.tsx` truyền `playbackRate={speed}` vào `<OffthreadVideo>` B-roll Blender 3D và kiểm tra 5 Cyber components chạy khớp `speed = 1.6` không cắt khung/outro.
  * Chạy lại `.venv/bin/python scripts/generate_assets.py --episode ep02 --skip-sfx` sinh lại 5 VO `.mp3` tốc độ `+60%` và đồng bộ `durationInFrames` (~`36–40s @ 30fps`).
  * Render lại `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` (`exit code 0`), kiểm tra `ffprobe` & stills xác nhận tốc độ `1.6x`, phụ đề khớp VO, và `Ep01-NeuralSignal-9x16` không bị ảnh hưởng.

* [x] **AC-17 (Tắt Vietsub trên `ep02` & Xuất lại MP4):**
  * Cập nhật `src/data/episodes/ep02_ai_privacy.json`: đặt `"showSubtitles": false` (giữ nguyên `"voiceRate": "+60%"`, `"playbackSpeed": 1.6`, `"transitionFrames": 10`, `1121` frames / `37.37s`).
  * Xác nhận `CyberExplainer.tsx` tự động ẩn `<SubtitlesOverlay />` và mở rộng đáy stage lên `paddingBottom: 400px` (giữ an toàn vùng 20% đáy `9:16`).
  * Render lại `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` (`exit code 0`), kiểm tra `ffprobe` và stills xác nhận không còn phụ đề hiển thị.

### Tiêu chí Giai đoạn 3 (`AC-18`..`AC-23` — Tập 3 `ep03`: Designed-to-Scale AI PC Buying Guide — Đã `PASS`)
* [x] **AC-18 (Dữ liệu `ep03`, Bản sao Script, Branding Assets & Audio Pipeline):**
  * Lưu primary episode JSON tại `src/data/episodes/ep03_ai_pc_buying_guide.json` với đầy đủ metadata: `id: "ep03"`, `episodeNumber: 3`, `channel: "Neural Signal"`, `title: "Mua máy tính thời đại AI: Đừng tốn tiền oan vì mác 'AI PC'"`, `topic: "AI Hardware & Buying Guide"`, `aspectRatio: "9:16"`, `fps: 30`, `template: "ScaleEditorial"`, bảng màu Designed-to-Scale (`#F4EBE0`/`#F7EFE4`, `#F9F2E8`, `#DDD3C5`/`#E6DDD0`, `#1D1B18`, `#CFE3B2`/`#B2D491`, `#E7DDF5`, `#FCDBBD`/`#D0683A`), `socialMetadata`, cấu hình phụ đề & tốc độ đã chốt với User, và đủ 5 scenes (`Hook`, `CloudReality`, `LocalAiPriority`, `BuyingFormula`, `Outro_CTA`).
  * Lưu bản sao script nguồn tại `data/scripts/ep03_ai_pc_buying_guide.json`.
  * Sao chép `public/media/ep01/logo.jpg` và `public/media/ep01/banner.jpg` vào `public/media/ep03/` để `ep03` tự chủ branding manifest (`brandLogo`, `brandBanner`).
  * Chạy `.venv/bin/python scripts/generate_assets.py --episode ep03 --skip-sfx` (tự động phân giải qua `resolve_episode_path('ep03')` mà không chỉnh sửa `generate_assets.py`) sinh 5 `.mp3` trong `public/audio/vo/ep03/`, đo thời lượng bằng `/usr/bin/afinfo`, đồng bộ chính xác `audioDurationSec`, `durationInFrames`, `brandLogo`, `brandBanner`.
* [x] **AC-19 (Mở rộng tối thiểu Core Pipeline — Zero Refactor):**
  * Giữ nguyên 100% logic và cấu trúc của `scripts/generate_assets.py`, `TechExplainer.tsx`, `CyberExplainer.tsx`, `NatureStats.tsx`, `TravelTimeline.tsx`, `CityUpdate.tsx` và luồng `TransitionSeries` trong `EpisodeComposition.tsx`.
  * Chỉ thực hiện mở rộng cộng thêm tối thiểu tại:
    * `src/types/episode.ts`: thêm `'ScaleEditorial'` vào `TemplateType` và `ScaleVisualComponent = 'AiPcBadgeAudit' | 'CloudVsLocalLoadDiagram' | 'HardwarePriorityStack' | 'TwoTrackDecisionMatrix' | 'HypeFadeAndLogoOutro'` vào `SceneData.visualComponent`.
    * `src/EpisodeComposition.tsx`: đăng ký `ScaleEditorial` vào `TEMPLATE_MAP`.
    * `src/components/EpisodeAudio.tsx`: thêm `'HypeFadeAndLogoOutro'` vào kiểm tra `chimeOffset` cạnh `'ChecklistAndLogoOutro'` và `'ToggleOffAndLogoOutro'`.
* [x] **AC-20 (`ScaleEditorial` Template, Tactile Paper Texture & 9:16 Safe Zones):**
  * Tạo `src/templates/ScaleEditorial.tsx`: nền warm tactile paper `#F4EBE0` / `#F7EFE4`, card `#F9F2E8` / `#F8F0E6`, hiệu ứng paper grain SVG `feTurbulence` tinh tế, lưới Swiss hairline / `28×14` isometric diamond grid (`#DDD3C5` / `#E6DDD0`), viền ink `#1D1B18` với hard-offset tactile shadow (`1.5px 2.5px 0 #1D1B18`), badge `EP.03 • NEURAL SIGNAL`, nhãn monospace `JetBrains Mono` + chữ tiếng Việt `Be Vietnam Pro`, đồng bộ `playbackSpeed` & `showSubtitles` (nếu bật, dùng light tactile subtitle card tránh vùng đáy 20%).
  * Tuân thủ nghiêm ngặt **9:16 safe zones** (`paddingRight >= 104px` tránh cột icon phải, vùng đáy `>= 384px` / `paddingBottom >= 400px` khi tắt phụ đề để không bị che bởi UI mạng xã hội).
* [x] **AC-21 (5 Custom Designed-to-Scale Visual Components trong `src/components/scale/`):**
  * Tạo đủ 5 components trong `src/components/scale/`:
    1. `AiPcBadgeAudit.tsx` (Scene 1 — `Hook`): Card laptop tối giản trên lưới Swiss hairline với badge `AI PC`; đường gạch ngang sắc nét + badge tactile `[AUDIT: HYPE]` animate mượt.
    2. `CloudVsLocalLoadDiagram.tsx` (Scene 2 — `CloudReality`): Sơ đồ kiến trúc vector 1px nối `BROWSER (LOCAL)` (thanh tải `CPU: 5%`) qua mũi tên luồng dữ liệu hairline lên `CLOUD SERVER` (100% workload tính toán).
    3. `HardwarePriorityStack.tsx` (Scene 3 — `LocalAiPriority`): 3 bento-card xếp dọc đánh số monospace `01`, `02`, `03` ease-in tuần tự: `01 RAM / VRAM` (thanh trọng số lớn nhất), `02 GPU`, `03 NVMe SSD`.
    4. `TwoTrackDecisionMatrix.tsx` (Scene 4 — `BuyingFormula`): Ma trận so sánh 2 cột hairline: Trái `WEB AI` / `CLOUD AI` (`Mỏng nhẹ · Pin trâu · Màn hình đẹp`) vs Phải `LOCAL AI / PRO` (`RAM 24–32GB+ · GPU mạnh · SSD nhanh`).
    5. `HypeFadeAndLogoOutro.tsx` (Scene 5 — `Outro_CTA`): Badge `AI PC HYPE` thu nhỏ/mờ dần; câu hỏi CTA trung tâm `"Bạn mua máy để làm gì?"` hiện sắc nét, sau đó trong ~2 giây cuối hiện logo lockup **Neural Signal** tối giản (`logo.jpg` đóng khung viền `#1D1B18` + hard-offset shadow + `EP.03 • NEURAL SIGNAL`).
* [x] **AC-22 (Đăng ký Composition `Ep03-DesignedToScale-9x16` & TypeScript Clean):**
  * `src/Root.tsx` giữ nguyên `Ep01-NeuralSignal-9x16` và `Ep02-Cyber-AIPrivacy-9x16`, đăng ký thêm `Ep03-DesignedToScale-9x16` (`1080×1920`, `30fps`, `durationInFrames` động từ `ep03_ai_pc_buying_guide.json`).
  * `npx tsc --noEmit` exit `0`; `npx remotion compositions src/index.ts` hiển thị đầy đủ cả 3 compositions (`Ep01-NeuralSignal-9x16`, `Ep02-Cyber-AIPrivacy-9x16`, `Ep03-DesignedToScale-9x16`).
* [x] **AC-23 (Render Final Clean MP4 & Kiểm chứng Độc lập `ep03`):**
  * Render MP4 sạch không watermark ra `output/NeuralSignal_EP03_AI_PC_Buying_Guide.mp4` (`npx remotion render src/index.ts Ep03-DesignedToScale-9x16 output/NeuralSignal_EP03_AI_PC_Buying_Guide.mp4`, `exit code 0`).
  * Kiểm tra `ffprobe` (`h264`, `1080×1920`, `30fps`, `aac 48000Hz stereo`) và render/inspect trực quan tối thiểu 5 PNG stills đại diện 5 scenes của `ep03` (đúng dấu tiếng Việt, đúng bảng màu Designed-to-Scale, không tràn safe zones 9:16, Scene 5 hiển thị rõ logo lockup `Neural Signal`, và xác nhận `Ep01`/`Ep02` không hồi quy).

### Tiêu chí Giai đoạn 4 (`AC-24`..`AC-29` — Tập 4 `ep04`: Mac mini vs. Build PC — Chờ User duyệt)
* [ ] **AC-24 (`ep04` JSON, Bản sao Script, Branding Assets & Audio Pipeline):**
  * Lưu primary episode JSON tại `src/data/episodes/ep04_mac_mini_vs_pc.json` với đầy đủ metadata: `id: "ep04"`, `episodeNumber: 4`, `channel: "Neural Signal"`, `title: "Tại sao thời điểm này nên mua Mac mini thay vì tự build PC?"`, `aspectRatio: "9:16"`, `fps: 30`, `template: "ScaleEditorial"`, bảng màu Designed-to-Scale (`#F4EBE0`, `#F9F2E8`, `#F6EFE4`, `#D0683A`, `#CFE3B2`, `#1D1B18`), `socialMetadata`, cấu hình `showSubtitles` & `voiceRate`/`playbackSpeed` theo chốt của User, và đủ 5 scenes (`Hook`, `Lý do 1: Giá & Bộ nhớ thời AI`, `Lý do 2: Kiến trúc & Điện năng`, `Góc nhìn công bằng`, `Kết luận & CTA`).
  * Lưu bản sao script nguồn tại `data/scripts/ep04_mac_mini_vs_pc.json`.
  * Sao chép `public/media/ep01/logo.jpg` và `public/media/ep01/banner.jpg` sang `public/media/ep04/` để `ep04` tự chủ `brandLogo` và `brandBanner`.
  * Chạy `.venv/bin/python scripts/generate_assets.py --episode ep04 --skip-sfx` (tự động phân giải qua `resolve_episode_path('ep04')` mà không chỉnh sửa `scripts/generate_assets.py`) sinh 5 `.mp3` trong `public/audio/vo/ep04/`, đo thời lượng bằng `/usr/bin/afinfo`, đồng bộ chính xác `audioDurationSec`, `durationInFrames`, `brandLogo`, `brandBanner`.
* [ ] **AC-25 (Mở rộng cộng thêm tối thiểu — Zero Refactor Rule):**
  * Giữ nguyên 100% logic và nội dung của `src/EpisodeComposition.tsx`, `scripts/generate_assets.py`, `ep01`, `ep02`, `ep03` (JSON & 5 components của `ep03`), cùng toàn bộ các template khác (`TechExplainer.tsx`, `CyberExplainer.tsx`, `NatureStats.tsx`, `TravelTimeline.tsx`, `CityUpdate.tsx`).
  * Chỉ thực hiện mở rộng cộng thêm tối thiểu tại:
    * `src/types/episode.ts`: thêm `Ep04ScaleVisualComponent = 'MacMiniVsTowerScale' | 'PcVramCostBar' | 'UnifiedMemoryAndPowerBento' | 'PcVsMacDecisionMatrix' | 'ChoiceToggleAndLogoOutro'` vào `SceneData.visualComponent` (giữ nguyên `ScaleVisualComponent`).
    * `src/templates/ScaleEditorial.tsx`: thêm 5 `case` cho `ep04` trong `renderScaleVisual()` (giữ nguyên toàn bộ 5 `case` của `ep03`).
    * `src/components/EpisodeAudio.tsx`: thêm `'ChoiceToggleAndLogoOutro'` vào điều kiện `chimeOffset` cạnh `'HypeFadeAndLogoOutro'`, `'ChecklistAndLogoOutro'`, `'ToggleOffAndLogoOutro'`.
  * Không sử dụng API trả phí (`NO_PAID_API_MATCHES`).
* [ ] **AC-26 (5 Custom Designed-to-Scale Components cho `ep04` trong `src/components/scale/`):**
  * Tạo đủ 5 components mới:
    1. `MacMiniVsTowerScale.tsx` (Scene 1 — `Hook`): Khối vuông gọn `Mac mini` đối chiếu silhouette `PC Tower` nét đứt khổng lồ trên lưới hairline (`"15 TRIỆU: MAC MINI vs. BUILD PC"`).
    2. `PcVramCostBar.tsx` (Scene 2 — `Lý do 1: Giá & Bộ nhớ thời AI`): Biểu đồ cột chi phí xếp chồng (`Build PC` cộng `CPU` + `Main` + `RAM` + khối coral/đỏ lớn `GPU (VRAM)`) vs baseline `Mac mini (~15M)` (`"Card đồ họa nhiều VRAM = Quá đắt"`).
    3. `UnifiedMemoryAndPowerBento.tsx` (Scene 3 — `Lý do 2: Kiến trúc & Điện năng`): 3 bento cards đánh số `[01] Unified Memory` (sơ đồ pool dùng chung CPU+GPU), `[02] Silent & Compact`, `[03] Power Draw` (so sánh watt meter Mac mini vs PC Tower).
    4. `PcVsMacDecisionMatrix.tsx` (Scene 4 — `Góc nhìn công bằng`): Ma trận 2 cột Designed-to-Scale: `BUILD PC` (Gaming, Nâng cấp, 3D CUDA) vs `MAC MINI` (Work, Code, Edit, Local AI 24/7).
    5. `ChoiceToggleAndLogoOutro.tsx` (Scene 5 — `Kết luận & CTA`): Hai nút chọn tactile `[ MAC MINI ]` vs `[ BUILD PC ]` pulse nhẹ, tiếp nối ở ~2 giây cuối (`outroLen = 52` khớp `chimeOffset`) bằng logo lockup **Neural Signal** (`logo.jpg`, `EP.04 • NEURAL SIGNAL`).
  * Tất cả 5 components dùng `f = frame * speed`, tiếng Việt đúng dấu, viền `#1D1B18` + hard-offset shadow, bảng màu Designed-to-Scale, không tràn safe zones `9:16`.
* [ ] **AC-27 (Tái sử dụng `ScaleEditorial` sạch, 9:16 Safe Zones & Zero Regression cho `ep03`):**
  * Xác nhận `ScaleEditorial.tsx` hiển thị đúng `EP.04 • NEURAL SIGNAL`, tuân thủ nghiêm ngặt **9:16 safe zones** (`paddingRight >= 104px`, `paddingBottom >= 400px` khi tắt phụ đề hoặc `>= 496px` nếu bật phụ đề), đồng thời bảo toàn nguyên vẹn hành vi & giao diện của `ep03`.
* [ ] **AC-28 (Đăng ký Composition `Ep04-MacMiniVsPC-9x16` & TypeScript Zero Regression):**
  * `src/Root.tsx` giữ nguyên `Ep01-NeuralSignal-9x16`, `Ep02-Cyber-AIPrivacy-9x16`, `Ep03-DesignedToScale-9x16`, và đăng ký thêm `Ep04-MacMiniVsPC-9x16` (`1080×1920`, `30fps`, `durationInFrames` động từ `ep04_mac_mini_vs_pc.json`).
  * `npx tsc --noEmit` exit `0`; `npx remotion compositions src/index.ts` hiển thị đầy đủ cả 4 compositions.
* [ ] **AC-29 (Render Final Clean MP4 & Kiểm chứng Độc lập `ep04`):**
  * Render MP4 sạch không watermark ra `output/NeuralSignal_EP04_Mac_Mini_Vs_PC.mp4` (`npx remotion render src/index.ts Ep04-MacMiniVsPC-9x16 output/NeuralSignal_EP04_Mac_Mini_Vs_PC.mp4`, `exit code 0`).
  * Kiểm tra `ffprobe` (`h264`, `1080×1920`, `30fps`, `aac 48000Hz stereo`) và trích xuất/inspect trực quan tối thiểu 6 PNG stills đại diện 5 scenes + outro của `ep04` (đúng dấu tiếng Việt, đúng bảng màu Designed-to-Scale, không tràn safe zones `9:16`, Scene 5 hiển thị rõ `[ MAC MINI ]` vs `[ BUILD PC ]` và logo lockup `EP.04 • NEURAL SIGNAL`, đồng thời xác nhận `Ep01`/`Ep02`/`Ep03` không hồi quy).

---

## 3. Cơ cấu Team & Quyết định kiến trúc (Team Roster & Decisions)
* **Nesting Depth:** `1` (Tất cả vai trò Tier-1 báo cáo trực tiếp cho Coordinator).
* **Tầng 0:** Coordinator
* **Tầng 1 (Chủ đạo — Giai đoạn 5):**
  * `project-planner` — Điều tra lỗi `edge-tts 7.3.1` (`rate=+60%` `NoAudioReceived`), thiết kế kiến trúc Hybrid TTS + Disk Cache + Piper Offline Neural + 13+ giọng, chuẩn hoá tỷ lệ `9:16` (`1080×1920`) & motion xuyên suốt trên `remotion-engine`, và tinh gọn spacing UI trên `NeuralSignalStudio.app` (`AC-30`..`AC-36`).
  * `project-executor` — Thiết lập `.venv-tts` (Python 3.12 via `uv`) + Piper models, tạo `neuralsignal-studio/scripts/tts_engine.py`, nâng cấp `remotion-engine` (`layout.ts`, `SafeZone.tsx`, `SceneChrome.tsx`, `VisualMediaCard.tsx`, `VideoComposition.tsx`, 9 templates), nâng cấp SwiftUI (`NewVideoDraft.swift`, `StudioProject.swift`, `PipelineService.swift`, `NewVideoBuilderView.swift`, `ControlPane.swift`, `TimelineEditorView.swift`, `TimelineCanvasPreview.swift`, `ContentView.swift`, `ScriptEditorPane.swift`), build lại `NeuralSignalStudio.app`, và render kiểm thử `ep07_dung_ai_tot_hon`.
  * `project-verifier` — Kiểm chứng độc lập theo `AC-30`..`AC-36` (cold vs warm cache `< 2.0s`, không lỗi `rate=+60%` fallback `Linh`, `tsc --noEmit`, `xcodebuild`, `ffprobe` + inspect tối thiểu 5 PNG stills của `ep07`, và zero regression legacy `Ep01`..`Ep03`).
  * *Không cần thêm specialist phụ (3 vai trò cốt lõi đủ bao phủ Python TTS, Remotion/React motion & macOS SwiftUI).*

### Quyết định kỹ thuật & Kiến trúc (Giai đoạn 5 — Studio Engine v2)
1. **TTS Hybrid Engine (`tts_engine.py` + `.venv-tts` Python 3.12 + Disk Cache):**
   * Vì `.venv` dùng Python 3.15.2 chưa có wheel `onnxruntime`, tạo môi trường tách biệt `.venv-tts` dùng sẵn Python 3.12.16 của `uv` (`uv venv .venv-tts --python 3.12`) để chạy `piper-tts` + `onnxruntime` cục bộ siêu nhanh (~0.2–0.5s/scene), giữ nguyên `.venv` và `.venv-whisper`.
   * Với `edge-tts`: không gửi `rate != '+0%'` hoặc `pitch != '+0Hz'` vào SSML Edge (vốn gây `NoAudioReceived` trên `vi-VN-*`); luôn tổng hợp ở `rate='+0%', pitch='+0Hz'` đồng thời giới hạn concurrency (`Semaphore(3)`), sau đó dùng `ffmpeg` chỉnh `atempo` & `VoiceTonePreset` cục bộ. Nếu Edge lỗi/mất mạng -> fallback sang **Piper Local Neural** trước khi tới macOS `Linh`.
   * Cache tại `neuralsignal-studio/cache/tts/<sha256>.mp3` + metadata `.json` (duration); chỉ xoá/tổng hợp lại đúng scene bị đổi text/giọng/tốc độ.
2. **Responsive `9:16` Scale & Motion System (`remotion-engine`):**
   * Tạo `src/lib/layout.ts` cung cấp metric scale cho `9:16` (`1080×1920`) vs `16:9`/`1:1` để mọi template có tiêu đề `44–54px`, body `22–28px`, padding `24–32px`, chiếm `60%–72%` chiều cao vùng an toàn dọc.
   * `SafeZone.tsx` nhận `subtitlesEnabled` để điều chỉnh `paddingBottom` (`280px` khi tắt phụ đề, `420px` khi bật), cân bằng lề ngang (`left: 72px`, `right: 92px`) và chừa đỉnh `124px` cho `SceneChrome`.
   * Motion xuyên suốt bằng hàm deterministic theo `useCurrentFrame()` (grid drift, floating icon, progressive highlight/step focus, count-up, pulse badge) kết hợp `@remotion/transitions/slide` & `fade` trong `VideoComposition.tsx`.
3. **macOS App UI Spacing & WYSIWYG Sync:**
   * Giãn padding/spacing và tách row quá tải trong `NewVideoBuilderView.swift`, bọc `ScrollView` trong `ControlPane.swift`, đồng bộ tỷ lệ preview trong `TimelineCanvasPreview.swift` với Remotion `9:16`.
   * Bảo toàn 100% legacy episodes `ep01`..`ep03` (`src/Root.tsx`, `scripts/generate_assets.py`, `src/templates/TechExplainer.tsx`, `CyberExplainer.tsx`, `ScaleEditorial.tsx`).

### Quyết định kỹ thuật & Kiến trúc (Giai đoạn 4 — `ep04` Mac mini vs. Build PC trên `ScaleEditorial`)
1. **Bảo toàn Core Pipeline & Zero Refactor (`ep01`..`ep03` bất biến):**
   * Không sửa `src/EpisodeComposition.tsx` (đã có `ScaleEditorial` trong `TEMPLATE_MAP` và font `Be Vietnam Pro` + `JetBrains Mono`) và không sửa `scripts/generate_assets.py` (hàm `resolve_episode_path('ep04')` tự động tìm `src/data/episodes/ep04_mac_mini_vs_pc.json` và dùng `episode["id"] === "ep04"` cho `public/audio/vo/ep04/` & `public/media/ep04/`).
   * Không sửa `ep01`, `ep02`, `ep03` JSON hoặc 5 visual components của `ep03` trong `src/components/scale/`.
   * Chỉ mở rộng cộng thêm tại:
     * `src/types/episode.ts`: thêm `Ep04ScaleVisualComponent = 'MacMiniVsTowerScale' | 'PcVramCostBar' | 'UnifiedMemoryAndPowerBento' | 'PcVsMacDecisionMatrix' | 'ChoiceToggleAndLogoOutro'` vào `SceneData.visualComponent`.
     * `src/templates/ScaleEditorial.tsx`: thêm 5 `case` mới cho `ep04` trong `renderScaleVisual()` (giữ nguyên toàn bộ 5 `case` của `ep03`).
     * `src/components/EpisodeAudio.tsx`: thêm `'ChoiceToggleAndLogoOutro'` vào kiểm tra `chimeOffset` cạnh `'HypeFadeAndLogoOutro'`, `'ChecklistAndLogoOutro'`, `'ToggleOffAndLogoOutro'`.
     * `src/Root.tsx`: đăng ký thêm `Ep04-MacMiniVsPC-9x16` (`1080×1920`, `30fps`, `durationInFrames` động).
2. **Tái sử dụng Sạch `ScaleEditorial` & Thiết kế 5 Scenes `ep04`:**
   * Giữ nguyên bảng màu Designed-to-Scale (`#F4EBE0`, `#F9F2E8`, `#F6EFE4`, `#D0683A`, `#CFE3B2`, `#1D1B18`), paper grain, `28×14` isometric diamond hairline grid, viền `#1D1B18` + hard-offset shadow, và badge `EP.04 • NEURAL SIGNAL`.
   * Tuân thủ 9:16 safe zones (`paddingRight >= 104px`, `paddingBottom >= 400px` khi tắt phụ đề hoặc `>= 496px` nếu bật phụ đề).

### Quyết định kỹ thuật & Kiến trúc đã nghiệm thu (Giai đoạn 3 — `ep03` Designed-to-Scale)
1. **Bảo toàn Core Pipeline (Zero Refactor):**
   * Không sửa `scripts/generate_assets.py` — hàm `resolve_episode_path('ep03')` tự động tìm thấy `src/data/episodes/ep03_ai_pc_buying_guide.json` và dùng `episode["id"] === "ep03"` để ghi VO vào `public/audio/vo/ep03/` và quét branding trong `public/media/ep03/`.
   * Không chỉnh sửa `TechExplainer.tsx`, `CyberExplainer.tsx`, `NatureStats.tsx`, `TravelTimeline.tsx`, `CityUpdate.tsx` hay luồng `TransitionSeries` cốt lõi của `EpisodeComposition.tsx`.
   * Chỉ mở rộng cộng thêm tại: `src/types/episode.ts` (`'ScaleEditorial'` + `ScaleVisualComponent`), `src/EpisodeComposition.tsx` (`TEMPLATE_MAP`), `src/components/EpisodeAudio.tsx` (`chimeOffset` hỗ trợ `'HypeFadeAndLogoOutro'`), và `src/Root.tsx` (`Ep03-DesignedToScale-9x16`).
2. **Ngôn ngữ thị giác Designed-to-Scale Editorial (`ScaleEditorial`):**
   * Warm tactile paper `#F4EBE0`/`#F7EFE4` kết hợp `feTurbulence` paper grain nhẹ và lưới Swiss hairline / `28×14` isometric diamond `#DDD3C5`/`#E6DDD0`.
   * Card `#F9F2E8`/`#F8F0E6` có viền ink `1.5px solid #1D1B18` và hard-offset shadow `1.5px 2.5px 0 #1D1B18`; mảng nhấn pastel phân cấp ngữ nghĩa: sage/mint `#CFE3B2`/`#B2D491` (lựa chọn tối ưu/an toàn), violet `#E7DDF5`/`#EBE3F1` (Cloud / Kiến trúc), warm peach/orange `#FCDBBD`/`#D0683A` (cảnh báo hype / trọng số phần cứng).
   * Tận dụng `JetBrains Mono` & `Be Vietnam Pro` đã load sẵn trong `src/EpisodeComposition.tsx` cho nhãn kỹ thuật `[01]`, `[CLOUD]`, `[LOCAL]`, `[AUDIT: HYPE]` và nội dung tiếng Việt sắc nét.
3. **9:16 Safe Zones (`1080×1920`, `30fps`):**
   * Giữ lề phải `>= 104px` để tránh cột icon mạng xã hội và vùng đáy `>= 384px` (`20%` chiều cao `1920px`) không chứa nội dung/card trọng yếu.

### Quyết định kỹ thuật & Kiến trúc đã nghiệm thu (Giai đoạn 2 — Tools, `ep01` Sync & `ep02` Cyber)
1. **Ranh giới Blender MCP vs. Blender CLI trong session hiện tại (Quan trọng):**
   * Các MCP server mới thêm vào `/Users/jr/.gemini/config/mcp_config.json` (như `blender` dùng `uvx mcp-for-blender`) chỉ trở thành MCP tool live **sau khi Antigravity reload hoặc khởi động một session mới**.
   * Do đó, trong **chính session thực thi này**, `Executor` sẽ:
     1. Cài `ffmpeg`, `uv`, `Blender` và cấu hình sẵn `mcp_config.json` + `uvx mcp-for-blender install-addon` để Blender MCP sẵn sàng cho các session tương tác về sau.
     2. Render trực tiếp các asset 3D Cyber B-roll ở chế độ **headless qua Blender CLI** (`blender --background --python scripts/render_cyber_3d.py`) rồi hậu kỳ bằng `ffmpeg` vào `public/media/ep02/`.
2. **Bảo toàn Core Pipeline (Zero Refactor):**
   * Không sửa cấu trúc tổng thể của `EpisodeComposition.tsx`, `EpisodeAudio.tsx`, `scripts/generate_assets.py` hay `TechExplainer.tsx`.
   * Trong `scripts/generate_assets.py`, chỉ thêm logic fallback nhẹ để `--episode ep02` tìm được `src/data/episodes/ep02_ai_privacy.json` (khi không có `ep02.json`) và dùng `episode.get("id", episode_id)` cho đường dẫn `public/audio/vo/ep02/` và `public/media/ep02/`.
3. **Thẩm mỹ Cyber / Tech-Noir & 9:16 Safe Zones (`CyberExplainer`):**
   * Load thêm `JetBrains Mono` (`vietnamese`, `latin`) trong `src/EpisodeComposition.tsx` cho nhãn terminal/HUD (`[MISSING_OPTION]`, `[REDACTED]`, `KEY`, `BANK_ID`).
   * Tuân thủ **9:16 safe zones** cho Shorts/Reels/TikTok: toàn bộ nội dung chính, HUD và phụ đề (nếu bật) giữ padding phải rộng (`>= 96px` tại vùng dưới-phải) và không đặt thông tin quan trọng ở `20%` đáy dưới (`bottom >= 384px` cho card/HUD chính).
   * B-roll 3D Blender đặt ở lớp nền (`opacity ~0.22–0.35`) phía sau khung HUD SVG/React sắc nét để không bao giờ làm mờ chữ.

### Quyết định kỹ thuật đã khóa từ Giai đoạn 1 (`ep01` — Giữ nguyên)
1. Xóa sạch tập Đỉnh Lảo Thẩn, thay `ep01.json` thành Tập 1 **Neural Signal**, bảo toàn `NatureStats.tsx`, `TravelTimeline.tsx`, `CityUpdate.tsx`, `SmartBackground.tsx`.
2. Schema `BrandLogo`/`BrandBanner` & Manifest `scripts/generate_assets.py` tự động scan `logo.*`/`banner.*` và tính `durationInFrames = ceil(audioDurationSec * fps) + transitionFrames`.
3. `TechExplainer.tsx` dùng Light Editorial `#FEF3E9` + 5 components trong `src/components/tech/`, `EpisodeAudio.tsx` ducking `0.12`/`0.24` + SFX `whoosh`/`tick`/`chime`.

---

## 4. Kế hoạch thực thi (Implementation Plan — Giai đoạn 5)

1. **Bước 1 — Môi trường `.venv-tts` + Piper Models & `tts_engine.py` (`AC-30`, `AC-31`):**
   * Tạo `.venv-tts` bằng `uv venv .venv-tts --python 3.12`, cài `piper-tts`, `onnxruntime`, `edge-tts`, và tải các model `piper-voices` (`vi_VN-vais1000-medium`, `vi_VN-25hours_single-low`, `vi_VN-vivos-x_low`, `en_US-lessac-medium`, `en_US-ryan-medium`) vào `neuralsignal-studio/models/piper/`.
   * Viết `neuralsignal-studio/scripts/tts_engine.py`: cache theo scene tại `neuralsignal-studio/cache/tts/`, Edge-TTS luôn gọi `rate=+0%` + `ffmpeg atempo`/tone preset, concurrent synthesis (`Semaphore(3)`), fallback sang Piper local neural thay cho `Linh`, hỗ trợ `--preview` và `--prewarm-only`.
2. **Bước 2 — Nâng cấp `remotion-engine`: Tỷ lệ `9:16`, Khoảng thở & Motion xuyên suốt (`AC-33`, `AC-34`):**
   * Tạo `neuralsignal-studio/remotion-engine/src/lib/layout.ts` với responsive scale tokens cho `9:16` vs `16:9`/`1:1`.
   * Cập nhật `SafeZone.tsx`, `SceneChrome.tsx`, `VisualMediaCard.tsx`, `SubtitleOverlay.tsx`, `VideoComposition.tsx` (transitions đa dạng + ambient grid/glow + truyền `subtitlesEnabled`).
   * Nâng cấp cả 9 templates (`HookTitle.tsx`, `ComparisonSplit.tsx`, `PromptTerminal.tsx`, `StepFlow.tsx`, `BulletList.tsx`, `BarChart.tsx`, `StatHighlight.tsx`, `CodeDiff.tsx`, `OutroCta.tsx`) để UI to rõ (`60–72%` safe zone), cân đối (thêm header `on_screen_text` đậm rõ cho `ComparisonSplit`), và chuyển động liên tục có chủ đích suốt thời lượng scene.
3. **Bước 3 — Nâng cấp SwiftUI App: Kho giọng đọc, Cache/Pre-warm/Preview & Thoáng bố cục (`AC-32`, `AC-35`):**
   * `NewVideoDraft.swift`: mở rộng `TtsVoice` (>= 13 giọng Piper + Edge Việt + Edge Multilingual) & thêm `VoiceTonePreset`, giữ tương thích ngược JSON cũ.
   * `StudioProject.swift` & `PipelineService.swift`: gọi `tts_engine.py`, đếm trạng thái cache theo draft, thêm hàm `previewVoiceSample()` và `prewarmVoiceCache()`.
   * `NewVideoBuilderView.swift`, `ControlPane.swift`, `TimelineEditorView.swift`, `TimelineCanvasPreview.swift`, `ContentView.swift`, `ScriptEditorPane.swift`, `AudioSubtitleCheckView.swift`: giãn padding/spacing, tách hàng chật trong `sceneEditorCard`, thêm UI chọn giọng/tone/Nghe thử/Pre-warm/Cache badge, đồng bộ `TimelineCanvasPreview` với tỷ lệ `9:16` mới.
4. **Bước 4 — Build `NeuralSignalStudio.app`, Test TTS Cache & Render Kiểm chứng Tập 7 (`AC-36`):**
   * Chạy `npx tsc --noEmit` tại `neuralsignal-studio/remotion-engine/` và root.
   * Build `Release` app qua `xcodebuild` và cập nhật `NeuralSignalStudio.app`.
   * Test `tts_engine.py` cold vs warm cache (`< 2.0s`) trên `ep07_dung_ai_tot_hon.json`, render MP4 `NeuralSignal-Studio`, kiểm tra `ffprobe` và inspect tối thiểu 5 PNG stills của `ep07`.

*(Tham chiếu Kế hoạch Giai đoạn 4 — Hồ sơ `ep04` Mac mini vs. Build PC trên `ScaleEditorial` được lưu giữ ở Mục 1–3 cho `AC-24`..`AC-29`.)*

*(Tham chiếu Kế hoạch Giai đoạn 3 — Đã hoàn tất: Tạo `ep03_ai_pc_buying_guide.json` -> Dựng `ScaleEditorial.tsx` + 5 components `ep03` -> Đăng ký `Ep03-DesignedToScale-9x16` -> Xuất `output/NeuralSignal_EP03_AI_PC_Buying_Guide.mp4` `1.6x` tắt vietsub (`AC-18`..`AC-23 PASS`).)*

*(Tham chiếu Kế hoạch Giai đoạn 2 — Đã hoàn tất: Cài `ffmpeg`/`uv`/`Blender`/`Blender MCP` -> Đồng bộ `ep01` `x1.6` -> Render 3D Blender B-roll + Dựng `ep02` `CyberExplainer` + 5 Cyber components -> Xuất `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` `1.6x` tắt vietsub (`AC-8`..`AC-17 PASS`).)*

*(Tham chiếu Kế hoạch Giai đoạn 1 — Đã hoàn tất: Dọn tập Lảo Thẩn -> Mở rộng schema `TechExplainer` -> Tạo `ep01.json` & VO -> Dựng `TechExplainer` + 5 diagrams -> Đăng ký `Ep01-NeuralSignal-9x16` & verify (`AC-1`..`AC-7 PASS`).)*

---

## 5. Nhật ký thực thi (Execution Log — do `Executor` cập nhật)

### Giai đoạn 5 (Hoàn tất thực thi `2026-11-30` — Chờ `Verifier` kiểm tra độc lập `AC-30`..`AC-36`)
* **Bước 1 — Môi trường `.venv-tts` (Python 3.12 via `uv`), Piper Models & `tts_engine.py` (`AC-30`, `AC-31`):**
  * Tạo môi trường `neuralsignal-studio/.venv-tts` bằng `uv venv neuralsignal-studio/.venv-tts --python 3.12` (CPython `3.12.16`), cài thành công `piper-tts==1.8.0`, `onnxruntime==1.32.0`, `edge-tts==7.4.1`, `pathvalidate==3.3.1`.
  * Tải đủ 5 models Piper vào `neuralsignal-studio/models/piper/` (`.onnx` + `.onnx.json`): `vi_VN-vais1000-medium`, `vi_VN-25hours_single-low`, `vi_VN-vivos-x_low`, `en_US-lessac-medium`, `en_US-ryan-medium`; test tổng hợp thành công cả 5 model (`0.198s`–`0.335s`/câu).
  * Tạo `neuralsignal-studio/scripts/tts_engine.py`: hỗ trợ batch JSON, `--preview`, `--prewarm-only`, `--cache-status`; disk cache `neuralsignal-studio/cache/tts/<sha256>.mp3` + `.json` theo `(engine, voice_id, tone_preset, rate_pct, normalized_text)`; `edge-tts` luôn gọi `rate="+0%", pitch="+0Hz"` kèm `asyncio.Semaphore(3)` và xử lý `atempo` + `--tone` (`natural`, `podcast_warm`, `energetic`, `crisp`) cục bộ bằng `ffmpeg`, tự fallback sang Piper local neural (`vi_VN-vais1000-medium`) trước `say`.
  * Kiểm chứng trên `neuralsignal-studio/episodes/ep07_dung_ai_tot_hon.json` (5 scenes, `vi-VN-NamMinhNeural`, `+60%`, `natural`):
    * Cold run (`0/5` cache): `1.801s`, 5/5 scene tổng hợp sạch qua Edge (`ZERO` lỗi `rate=+60% NoAudioReceived`, `ZERO` fallback `Linh`).
    * Warm run (`5/5` cache): `0.247s` (`0.306s` wall time, `< 2.0s`), `TOTAL_DUR: 34.420s`.
    * Single-scene edit test: `4/5` cache hit (`CACHE_HIT: 1..4`), chỉ tổng hợp lại đúng scene `0`.
* **Bước 2 — Nâng cấp `remotion-engine`: Tỷ lệ `9:16`, SafeZone, SceneChrome & Motion liên tục (`AC-33`, `AC-34`):**
  * Tạo `neuralsignal-studio/remotion-engine/src/lib/layout.ts` (`useResponsiveMetrics`, `StudioLayoutProvider`, `SceneFramesProvider`, `useSceneDurationFrames`, `floatY`, `breathe`, `activeFocusIndex`, `focusGlow`).
  * Cập nhật `src/types.ts`, `src/components/SafeZone.tsx` (9:16 `left: 72px`, `right: 92px`, `top: 124px`, `bottom: 280px` khi tắt phụ đề / `420px` khi bật), `src/components/SceneChrome.tsx` (`16px` mono, progress bar `5px`, đọc đúng local `useSceneDurationFrames()`), `src/components/VisualMediaCard.tsx` (size `96/128/216px` + levitation + glow), `src/components/SubtitleOverlay.tsx` (`left: 72, right: 92`, `34px`), `src/VideoComposition.tsx` (transition luân phiên `slide` / `wipe` / `fade`, ambient grid trôi + radial glow thở, truyền `subtitlesEnabled` & `SceneFramesProvider`).
  * Nâng cấp cả 9 templates trong `neuralsignal-studio/remotion-engine/src/templates/`: `HookTitle.tsx`, `ComparisonSplit.tsx` (hiển thị `scene.on_screen_text` đậm `46px` phía trên 2 cột cao + badge `★ KHUYÊN DÙNG` pulse), `PromptTerminal.tsx`, `StepFlow.tsx`, `BulletList.tsx`, `BarChart.tsx`, `StatHighlight.tsx`, `CodeDiff.tsx`, `OutroCta.tsx` (dùng `useSceneDurationFrames()` hiển thị logo lockup ở ~56f cuối).
  * Cập nhật `neuralsignal-studio/schema.json` bổ sung `audio.voice_id`, `audio.voice_tone`, `scenes[].voice_override`.
* **Bước 3 — Nâng cấp macOS SwiftUI App (`NeuralSignalStudio.app`) (`AC-32`, `AC-35`):**
  * `macos-app/NeuralSignalStudio/Models/NewVideoDraft.swift`: mở rộng `TtsVoice` lên **15 giọng** (3 Piper Việt, 2 Piper Anh, 2 Edge Việt, 8 Edge `MultilingualNeural`), thêm `VoiceTonePreset` (`natural`, `podcast_warm`, `energetic`, `crisp`), giữ tương thích ngược JSON cũ (`ep06`/`ep07`).
  * `macos-app/NeuralSignalStudio/Models/StudioProject.swift` & `macos-app/NeuralSignalStudio/Services/PipelineService.swift`: tích hợp `.venv-tts/bin/python neuralsignal-studio/scripts/tts_engine.py`, đếm trạng thái cache SHA256 (`refreshTtsCacheStatus()`), thêm `previewVoiceSample()` (`AVAudioPlayer`) và `prewarmVoiceCache()`.
  * Nâng cấp spacing/hierarchy & controls tại `NewVideoBuilderView.swift`, `ControlPane.swift` (`ScrollView`, badge cache, `Nghe thử`, `Pre-warm`), `ContentView.swift` (`minWidth: 1120, minHeight: 740`), `ScriptEditorPane.swift`, `AudioSubtitleCheckView.swift`, `TimelineEditorView.swift`, và đồng bộ `TimelineCanvasPreview.swift` với layout `9:16` + header `ComparisonSplit`.
* **Bước 4 — Build, Typecheck, Render & Kiểm chứng EP07 (`AC-36`):**
  * `(cd neuralsignal-studio/remotion-engine && npx tsc --noEmit)` và `npx tsc --noEmit` tại root đều thoát `exit 0`.
  * `xcodebuild -project macos-app/NeuralSignalStudio.xcodeproj -scheme NeuralSignalStudio -configuration Release -derivedDataPath macos-app/build build`: `** BUILD SUCCEEDED **`; cập nhật & khởi chạy `/Users/jr/Movies/VideoAntigravity/NeuralSignalStudio.app`.
  * Đồng bộ `neuralsignal-studio/episodes/ep07_dung_ai_tot_hon.json`, `neuralsignal-studio/remotion-engine/src/input.json`, `src/subtitles.json` và render `output/NeuralSignal_EP07_AI_Prompting.mp4` (`5,507,042` bytes, `ffprobe`: `h264 1080x1920 30/1 fps`, `aac 48000 Hz stereo`, `35.541s`).
  * Trích xuất & inspect trực quan 6 PNG stills tại `/Users/jr/.gemini/antigravity/brain/a1e14d82-99f1-4b46-a03a-d5276f1e8ecc/scratch/` (`ep07_s1.png`, `ep07_s2_comp.png`, `ep07_s3_term.png`, `ep07_s4_step.png`, `ep07_s5_cta.png`, `ep07_s5_logo.png`): UI cân đối, to rõ, highlight tuần tự, logo lockup rõ ràng.
  * Xác nhận legacy `Ep01-NeuralSignal-9x16`, `Ep02-Cyber-AIPrivacy-9x16`, `Ep03-DesignedToScale-9x16` (`src/Root.tsx`, `src/EpisodeComposition.tsx`, `scripts/generate_assets.py`, `TechExplainer.tsx`, `CyberExplainer.tsx`, `ScaleEditorial.tsx`) nguyên vẹn, không hồi quy.

### Giai đoạn 1 (Hoàn tất `2026-11-27`)
* **Bước 1 — Dọn tập cũ (Đỉnh Lảo Thẩn) & Staging Branding Media:**
  * Xóa toàn bộ `.mp3` cũ trong `public/audio/vo/ep01/` và media cũ trong `public/media/ep01/`.
  * Sao chép ảnh User vào `public/media/ep01/logo.jpg` và `public/media/ep01/banner.jpg`.
* **Bước 2 — Mở rộng Schema, Composition, Subtitles & Audio (bảo toàn templates dùng chung):**
  * `src/types/episode.ts`: Bổ sung `'TechExplainer'` vào `TemplateType`, thêm `TechVisualComponent`, `EpisodeTheme`, `SocialMetadata`, cùng các trường mở rộng cho `EpisodeData` và `SceneData`.
  * `src/EpisodeComposition.tsx`: Đăng ký `TechExplainer` vào `TEMPLATE_MAP` (giữ nguyên `NatureStats`, `TravelTimeline`, `CityUpdate`), dùng `episode.theme?.background ?? '#070B10'`.
  * `src/components/SubtitlesOverlay.tsx`: Hỗ trợ `theme.mode === 'light'` đồng thời giữ nguyên dark glassmorphism mặc định.
  * `src/components/EpisodeAudio.tsx`: Giữ `loop` trên `ambient_pad.wav`, ducking `0.12` khi có VO / `0.24` lúc idle, và kích hoạt `whoosh.wav`, `tick.wav`, `chime.wav` theo `sfxCue`.
* **Bước 3 — Chuẩn hóa `src/data/episodes/ep01.json` & Chạy Pipeline Python Cục Bộ (`-5%` baseline):**
  * `scene_1.mp3`: `5.54s` (`182`f), `scene_2.mp3`: `11.69s` (`366`f), `scene_3.mp3`: `22.01s` (`676`f), `scene_4.mp3`: `16.34s` (`506`f), `scene_5.mp3`: `13.06s` (`407`f) -> Tổng `2077` frames (`69.23s @ 30fps`).
* **Bước 4 & 5 — Xây dựng `TechExplainer` + 5 components & Đăng ký `Ep01-NeuralSignal-9x16`:**
  * `npx tsc --noEmit`: `exit code 0`; `npx remotion compositions src/index.ts` chỉ liệt kê `Ep01-NeuralSignal-9x16`.
  * Tinh chỉnh dở dang cuối Giai đoạn 1 (`2026-11-27`): Đã cập nhật `ep01.json` (`showSubtitles: false`, `voiceRate: "+60%"`, `playbackSpeed: 1.6`, `transitionFrames: 10`) và `TechExplainer.tsx`, nhưng chưa chạy lại `generate_assets.py --episode ep01 --skip-sfx` (được chuyển sang `AC-8` Giai đoạn 2).

### Giai đoạn 2 (Hoàn tất thực thi `2026-11-28` — Chờ `Verifier` kiểm tra độc lập)
* **Bước 1 — Hoàn tất `ep01` `x1.6` & Tắt Vietsub (`AC-8`):**
  * Chạy `.venv/bin/python scripts/generate_assets.py --episode ep01 --skip-sfx`: sinh lại 5 file `.mp3` tốc độ `+60%` (`public/audio/vo/ep01/scene_1..5.mp3`) và đồng bộ `src/data/episodes/ep01.json` (`showSubtitles: false`, `voiceRate: "+60%"`, `playbackSpeed: 1.6`, `transitionFrames: 10`).
  * Thời lượng đồng bộ: Scene 1=`3.31s` (`110`f), Scene 2=`6.94s` (`219`f), Scene 3=`13.06s` (`402`f), Scene 4=`9.72s` (`302`f), Scene 5=`7.75s` (`243`f) -> Tổng cộng gộp `1276` frames (`42.53s`), timeline hiệu dụng `1236` frames (`41.20s @ 30fps`).
  * Đã render kiểm tra 2 PNG stills (`ep01_x16_s1.png`, `ep01_x16_s5.png`): không hiển thị phụ đề, hiển thị trọn vẹn `logo.jpg` & `banner.jpg`.
* **Bước 2 — Mở rộng tối thiểu Core Pipeline (`AC-12` — Zero Refactor):**
  * `src/types/episode.ts`: Bổ sung `'CyberExplainer'` vào `TemplateType`, thêm `CyberVisualComponent`, mở rộng `SceneData.visualComponent`, và thêm tùy chọn `subtitlesSafeBottom` / `cyberTheme`.
  * `src/EpisodeComposition.tsx`: Load `@remotion/google-fonts/JetBrainsMono` (`500`, `700`, `800`, subsets `vietnamese`, `latin`) và đăng ký `CyberExplainer` vào `TEMPLATE_MAP` (giữ nguyên `TransitionSeries` và các template Giai đoạn 1).
  * `src/components/EpisodeAudio.tsx`: Bổ sung `ToggleOffAndLogoOutro` cạnh `ChecklistAndLogoOutro` cho `chimeOffset`.
  * `src/components/SubtitlesOverlay.tsx`: Bổ sung props tùy chọn `bottomOffsetPx` và `cyberVariant` (nền `#0F172A`, viền `#00F0FF`, lề phải `112px`, `bottom: 390px` tránh vùng an toàn đáy `20%` khi bật cho `ep02`), giữ nguyên hành vi mặc định của `ep01` và các template cũ.
  * `scripts/generate_assets.py`: Thêm `resolve_episode_path()` fallback tìm `<episode_id>_*.json`, dùng `episode.get("id")` làm thư mục asset, và thêm tùy chọn `--skip-tts` để đồng bộ lại media/durations offline.
* **Bước 3 — Tài sản Blender 3D Cyber B-Roll & Branding `ep02` (`AC-10`):**
  * Sao chép `public/media/ep01/logo.jpg` & `public/media/ep01/banner.jpg` sang `public/media/ep02/`.
  * Tạo `scripts/render_cyber_3d.py` và chạy `blender --background --python scripts/render_cyber_3d.py` (Blender 5.3.0 EEVEE + FFmpeg 9.1 post-processing bloom/loop) tạo `public/media/ep02/scene1_cyber_brain.mp4` (`23M`) và `public/media/ep02/scene3_server_core.mp4` (`5.4M`, `1080×1920 @ 30fps`, ~`21s` loop sạch).
* **Bước 4 — Dữ liệu `ep02_ai_privacy.json` & Audio Pipeline `ep02` (`AC-11`):**
  * Tạo `src/data/episodes/ep02_ai_privacy.json` (`id: "ep02"`, `CyberExplainer`, `showSubtitles: true`, `subtitlesSafeBottom: 390`, bảng màu `#050811`/`#0F172A`/`#00F0FF`/`#FF0055`/`#F8FAFC`, `socialMetadata`, đủ 5 scenes).
  * Chạy `.venv/bin/python scripts/generate_assets.py --episode ep02 --skip-sfx` và `--skip-tts` sau khi render 3D B-roll: Scene 1=`6.77s` (`216`f, `scene1_cyber_brain.mp4`), Scene 2=`10.46s` (`326`f), Scene 3=`18.58s` (`570`f, `scene3_server_core.mp4`), Scene 4=`15.38s` (`474`f), Scene 5=`10.90s` (`339`f) -> Timeline hiệu dụng `1877` frames (`62.57s @ 30fps`).
* **Bước 5 — `CyberExplainer` & 5 Cyber Components (`AC-13`):**
  * Tạo `src/templates/CyberExplainer.tsx` (lưới tọa độ động, CRT scanlines, HUD corner brackets, glitch entry flash, lớp nền Blender 3D B-roll opacity `0.28`, tuân thủ vùng an toàn `9:16` lề phải `104px` và đáy `>= 384px`).
  * Tạo 5 components trong `src/components/cyber/`: `ChatToBrainFlow.tsx`, `MissingToggleUI.tsx`, `DataToServerStream.tsx`, `PrivacyChecklistAndRedact.tsx`, `ToggleOffAndLogoOutro.tsx`.
* **Bước 6 — Đăng ký Composition, Typecheck & Render Final MP4 (`AC-14`, `AC-15`):**
  * Cập nhật `src/Root.tsx` giữ `Ep01-NeuralSignal-9x16` (`1236`f) và đăng ký `Ep02-Cyber-AIPrivacy-9x16` (`1877`f).
  * `npx tsc --noEmit`: `exit code 0`; `npx remotion compositions src/index.ts` hiển thị cả 2 compositions.
  * Render kiểm tra 6 PNG stills của `ep02` (`ep02_s1.png`, `ep02_s2.png`, `ep02_s3.png`, `ep02_s4.png`, `ep02_s5_shield.png`, `ep02_s5_outro.png`) vào scratch và inspect trực quan.
  * Render final MP4: `npx remotion render src/index.ts Ep02-Cyber-AIPrivacy-9x16 output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` (`exit code 0`, `18.5 MB`, `ffprobe`: `h264 1080×1920 30fps` + `aac 48000Hz stereo`, `62.571s`).
* **Bước 7 — Tinh chỉnh tốc độ `ep02` lên `x1.6` (`AC-16` — `2026-11-28`):**
  * `src/data/episodes/ep02_ai_privacy.json`: Cập nhật `"voiceRate": "+60%"`, thêm `"playbackSpeed": 1.6`, đổi `"transitionFrames": 10`, giữ nguyên `"showSubtitles": true` và `"subtitlesSafeBottom": 390`.
  * `src/templates/CyberExplainer.tsx`: Truyền `playbackRate={speed}` vào `<OffthreadVideo>` cho B-roll 3D Blender và cập nhật `gridDrift = (frame * 0.6 * speed) % 48`.
  * `src/components/cyber/ChatToBrainFlow.tsx` & `ToggleOffAndLogoOutro.tsx` (kiểm tra cả `MissingToggleUI.tsx`, `DataToServerStream.tsx`, `PrivacyChecklistAndRedact.tsx` & `src/components/EpisodeAudio.tsx`): cập nhật `dissolvePhase` dùng `f = frame * speed` trong `ChatToBrainFlow.tsx` và `outroLen = 52` trong `ToggleOffAndLogoOutro.tsx` khớp `chimeOffset = win.scene.durationInFrames - 52` trong `EpisodeAudio.tsx`; toàn bộ key reveals hoàn thành gọn trước khi kết thúc từng scene ngắn hơn.
  * Chạy `.venv/bin/python scripts/generate_assets.py --episode ep02 --skip-sfx`: sinh lại 5 `.mp3` tốc độ `+60%` (`public/audio/vo/ep02/scene_1..5.mp3`), xác nhận `/usr/bin/afinfo`: Scene 1=`4.032s` (`131`f), Scene 2=`6.240s` (`198`f), Scene 3=`11.040s` (`342`f), Scene 4=`9.144s` (`285`f), Scene 5=`6.480s` (`205`f) -> Tổng gộp `1161` frames (`38.70s`), timeline hiệu dụng `1121` frames (`37.37s @ 30fps`).
  * `npx tsc --noEmit`: `exit code 0`; `npx remotion compositions src/index.ts`: giữ nguyên `Ep01-NeuralSignal-9x16` (`1236`f / `41.20 sec`) và cập nhật `Ep02-Cyber-AIPrivacy-9x16` (`1121`f / `37.37 sec`).
  * Render final MP4 `1.6x`: `npx remotion render src/index.ts Ep02-Cyber-AIPrivacy-9x16 output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` (`exit code 0`, `12,786,819` bytes / `12.8 MB`, `ffprobe`: `h264 (High) 1080x1920 30/1 fps`, `1121` frames / `37.366667s` + `aac (LC) 48000 Hz stereo` / `37.376000s`).
* **Bước 8 — Tắt Vietsub trên `ep02` & Xuất lại MP4 (`AC-17` — `2026-11-28`):**
  * `src/data/episodes/ep02_ai_privacy.json`: Cập nhật `"showSubtitles": false` (giữ nguyên `"voiceRate": "+60%"`, `"playbackSpeed": 1.6`, `"transitionFrames": 10`, và toàn bộ thời lượng audio/scene hiện tại — không chạy lại TTS).
  * `src/templates/CyberExplainer.tsx`: Xác nhận cơ chế tự động ẩn `<SubtitlesOverlay />` khi `showSubtitles === false` và mở rộng đáy stage `9:16` lên `padding: '56px 104px 400px 52px'` (bảo toàn vùng an toàn 20% đáy dưới).
  * `npx tsc --noEmit`: `exit code 0`.
  * Render lại MP4 không vietsub: `npx remotion render src/index.ts Ep02-Cyber-AIPrivacy-9x16 output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` (`exit code 0`, `12,012,341` bytes).
  * Kiểm tra `ffprobe` trên `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4`: video `h264 (High)`, `1080x1920`, `yuv420p`, `30/1 fps`, `nb_frames=1121`, `duration=37.366667s`; audio `aac (LC)`, `48000 Hz`, `2` channels (`stereo`), `duration=37.376000s`.

### Giai đoạn 3 (Hoàn tất thực thi `2026-11-28` — Chờ `Verifier` kiểm tra độc lập)
* **Bước 1 — Dữ liệu `ep03`, Bản sao Script, Branding & Audio Pipeline (`AC-18`):**
  * Lưu script nguồn tại `data/scripts/ep03_ai_pc_buying_guide.json`.
  * Tạo `src/data/episodes/ep03_ai_pc_buying_guide.json` (`id: "ep03"`, `episodeNumber: 3`, `channel: "Neural Signal"`, `template: "ScaleEditorial"`, `showSubtitles: false`, `voiceRate: "+60%"`, `playbackSpeed: 1.6`, `transitionFrames: 10`, bảng màu Designed-to-Scale `#F4EBE0`/`#F9F2E8`/`#F6EFE4`/`#D0683A`/`#CFE3B2`/`#1D1B18`, `socialMetadata`, đủ 5 scenes).
  * Sao chép `public/media/ep01/logo.jpg` và `public/media/ep01/banner.jpg` sang `public/media/ep03/`.
  * Chạy `.venv/bin/python scripts/generate_assets.py --episode ep03 --skip-sfx` (không chỉnh sửa `scripts/generate_assets.py`) sinh 5 `.mp3` trong `public/audio/vo/ep03/` và đồng bộ qua `/usr/bin/afinfo`: Scene 1=`3.096s` (`103`f), Scene 2=`9.720s` (`302`f), Scene 3=`14.232s` (`437`f), Scene 4=`10.128s` (`314`f), Scene 5=`5.832s` (`185`f) -> Tổng cộng gộp `1341` frames (`44.70s`), timeline hiệu dụng `1301` frames (`43.37s @ 30fps`).
* **Bước 2 — Mở rộng tối thiểu Core Pipeline (`AC-19` — Zero Refactor):**
  * `src/types/episode.ts`: Bổ sung `'ScaleEditorial'` vào `TemplateType`, thêm `ScaleVisualComponent` (`AiPcBadgeAudit`, `CloudVsLocalLoadDiagram`, `HardwarePriorityStack`, `TwoTrackDecisionMatrix`, `HypeFadeAndLogoOutro`), mở rộng `SceneData.visualComponent`.
  * `src/EpisodeComposition.tsx`: Import `ScaleEditorial` và đăng ký vào `TEMPLATE_MAP` (giữ nguyên `TransitionSeries` và các template cũ).
  * `src/components/EpisodeAudio.tsx`: Bổ sung `win.scene.visualComponent === 'HypeFadeAndLogoOutro'` vào kiểm tra `chimeOffset` cạnh `ChecklistAndLogoOutro` và `ToggleOffAndLogoOutro`.
  * Bảo toàn nguyên vẹn `scripts/generate_assets.py`, `TechExplainer.tsx`, `CyberExplainer.tsx`, `NatureStats.tsx`, `TravelTimeline.tsx`, `CityUpdate.tsx`.
* **Bước 3 — Template `ScaleEditorial` & 5 Visual Components (`AC-20`, `AC-21`):**
  * Tạo `src/templates/ScaleEditorial.tsx`: nền warm tactile paper `#F4EBE0`, SVG `feTurbulence` paper grain (`opacity: 0.045`), `28×14` isometric diamond hairline grid (`#A8916F` at `0.18`), viền `#1D1B18` + hard-offset shadow, badge `EP.03 • NEURAL SIGNAL`, font `Be Vietnam Pro` + `JetBrains Mono`, đồng bộ `playbackSpeed: 1.6`, tuân thủ 9:16 safe zones (`padding: '56px 104px 400px 52px'`, `showSubtitles: false`).
  * Tạo 5 components trong `src/components/scale/`: `AiPcBadgeAudit.tsx`, `CloudVsLocalLoadDiagram.tsx`, `HardwarePriorityStack.tsx`, `TwoTrackDecisionMatrix.tsx`, `HypeFadeAndLogoOutro.tsx`.
* **Bước 4 — Đăng ký Composition `Ep03-DesignedToScale-9x16`, Typecheck & Render Final MP4 (`AC-22`, `AC-23`):**
  * `src/Root.tsx`: Giữ nguyên `Ep01-NeuralSignal-9x16` (`1236`f) và `Ep02-Cyber-AIPrivacy-9x16` (`1121`f), đăng ký thêm `Ep03-DesignedToScale-9x16` (`1080×1920`, `30fps`, `1301` frames).
  * `npx tsc --noEmit`: `exit code 0`; `npx remotion compositions src/index.ts` hiển thị đầy đủ cả 3 compositions.
  * Render MP4 sạch không watermark: `npx remotion render src/index.ts Ep03-DesignedToScale-9x16 output/NeuralSignal_EP03_AI_PC_Buying_Guide.mp4` (`exit code 0`, `4,599,764` bytes).
  * Kiểm tra `ffprobe`: video `h264 (High)`, `1080x1920`, `yuv420p`, `30/1 fps`, `nb_frames=1301`, `duration=43.366667s`; audio `aac (LC)`, `48000 Hz`, `stereo`, `duration=43.371000s`.
  * Trích xuất & inspect trực quan 6 PNG stills từ MP4 tại `/Users/jr/.gemini/antigravity/brain/31bcb0e5-8fb2-40c4-b65e-b2c359d68d90/scratch/` (`ep03_s1_f65.png`, `ep03_s2_f220.png`, `ep03_s3_f600.png`, `ep03_s4_f960.png`, `ep03_s5_cta_f1185.png`, `ep03_s5_outro_f1275.png`): đúng dấu tiếng Việt, đúng bảng màu Designed-to-Scale, tuân thủ safe zones `9:16`, Scene 5 hiển thị rõ logo lockup `Neural Signal`.

---

## 6. Báo cáo kiểm tra độc lập (Verification Report — do `Verifier` cập nhật)

### Báo cáo Giai đoạn 6 (`AC-37`..`AC-43` — Studio v3: Background Động, 10 Graphic Effects, Voice Lock/Internet Updater & Episode Manager)
* **Trạng thái:** **`PASS`** (7/7 tiêu chí `AC-37`..`AC-43` đạt toàn diện; zero regression trên `Ep01`..`Ep03`)
* **Thời điểm kiểm tra:** `2026-12-04 13:42`
1. **TypeScript & Remotion Compositions:** `PASS`
   * Root `npx tsc --noEmit`: `exit 0`; `npx remotion compositions src/index.ts`: `Ep01-NeuralSignal-9x16` (`1236f`), `Ep02-Cyber-AIPrivacy-9x16` (`1121f`), `Ep03-DesignedToScale-9x16` (`1301f`).
   * Studio `cd neuralsignal-studio/remotion-engine && npx tsc --noEmit`: `exit 0`; `npx remotion compositions src/index.ts`: `NeuralSignal-Studio` (`995f` / `33.17s`).
2. **macOS App Build & Sign:** `PASS`
   * `xcodegen generate` + `xcodebuild -project NeuralSignalStudio.xcodeproj -scheme NeuralSignalStudio -configuration Release -derivedDataPath build build`: **`BUILD SUCCEEDED`**.
   * `/Users/jr/Movies/VideoAntigravity/NeuralSignalStudio.app`: `codesign -v -v` (`valid on disk`, `satisfies its Designated Requirement`).
3. **Live Edge-TTS (`--force-refresh`) & Episode Snapshot:** `PASS`
   * `tts_engine.py --preview --force-refresh --voice vi-VN-NamMinhNeural --tone natural --rate +60%`: `SYNTH_OK:0:edge:vi-VN-NamMinhNeural` (`2.205s`, `24,473` bytes).
   * `neuralsignal-studio/episodes/` lưu đủ `ep06_ai_free.json`, `ep07_dung_ai_tot_hon.json`, `ep09_cai_thien_ban_than_ai.json`.
4. **Render & Inspect Trực Quan:** `PASS`
   * `ffprobe` trên `verify_stage6_clip.mp4`: `h264`, `1080×1920`, `30/1 fps`, `aac`, `48000 Hz`, `2 channels`.
   * Inspect 4 PNG stills (`s1_glass_aurora.png`, `s2_glass_split.png`, `s3_glass_steps.png`, `s3_cyber_outerglow.png`): hiển thị sắc nét `aurora_mesh + glass + bokeh_glow` và `cyber_matrix + outer_glow + cyber_rain`, đúng safe zone `9:16`.

### Báo cáo Giai đoạn 5 (`AC-30`..`AC-36` — Studio Engine v2)
* **Trạng thái:** **`PASS`** (7/7 tiêu chí `AC-30`..`AC-36` đạt toàn diện; zero regression trên `Ep01`..`Ep03`)
* **Thời điểm kiểm tra:** `2026-11-30 00:34`
1. **AC-30 (`.venv-tts` Python 3.12 + Piper Models & `tts_engine.py`):** `PASS`
   * Kiểm tra trực tiếp `neuralsignal-studio/.venv-tts/bin/python`: Python `3.12.16`, `piper` installed, `onnxruntime 1.32.0`, `edge_tts 7.4.1`.
   * Kiểm tra `neuralsignal-studio/models/piper/`: đủ cả 5 cặp `.onnx` + `.onnx.json` (`vi_VN-vais1000-medium`, `vi_VN-25hours_single-low`, `vi_VN-vivos-x_low`, `en_US-lessac-medium`, `en_US-ryan-medium`).
   * Inspect `neuralsignal-studio/scripts/tts_engine.py`: xác nhận `synth_edge_raw()` luôn gọi `edge_tts.Communicate(..., rate="+0%", pitch="+0Hz")`, dùng `asyncio.Semaphore(max(1, args.concurrency))` (mặc định `3`), xử lý `atempo` & `--tone` (`natural`, `podcast_warm`, `energetic`, `crisp`) cục bộ qua `ffmpeg`, fallback tự động sang Piper (`vi_VN-vais1000-medium` / `en_US-lessac-medium`) trước `say`, và hỗ trợ `--preview`, `--prewarm-only`, `--cache-status`.
2. **AC-31 (Scene-Level TTS Disk Cache & Warm Run `< 2.0s` + `--preview`):** `PASS`
   * Cache lưu tại `neuralsignal-studio/cache/tts/<sha256>.mp3` + `.json` theo `(engine, voice_id, tone_preset, rate_pct, normalized_text)`.
   * Chạy độc lập `tts_engine.py` trên `neuralsignal-studio/episodes/ep07_dung_ai_tot_hon.json`:
     * `--cache-status`: `CACHE_STATUS:5/5`.
     * `--prewarm-only`: `PREWARM_DONE:5/5:0:0.002`.
     * Batch warm run (`--output /tmp/verify_ep07_vo.mp3`): `CACHE_HIT:0..4` (`5/5`), `CACHE_SUMMARY:5/5:0.305` (`real 0.37s` `< 2.0s`), `TOTAL_DUR:34.420`.
   * Chạy `--preview`:
     * Piper (`piper:vi_VN-vais1000-medium`, `--tone podcast_warm`, `--rate +20%`): `SYNTH_OK:0:piper:vi_VN-vais1000-medium`, `duration=2.418912s`, `size=29404` bytes.
     * Edge (`vi-VN-NamMinhNeural`, `--tone crisp`, `--rate +60%`): `SYNTH_OK:0:edge:vi-VN-NamMinhNeural`, `duration=3.380658s`, `size=35838` bytes (không có lỗi `rate=+60% NoAudioReceived`).
3. **AC-32 (Mở rộng Kho Giọng Đọc & Điều khiển Voiceover trong `NeuralSignalStudio.app`):** `PASS`
   * Inspect `macos-app/NeuralSignalStudio/Models/NewVideoDraft.swift`: `TtsVoice` có **15 giọng** (5 Piper offline + 2 Edge Việt + 8 Edge `MultilingualNeural`), `VoiceTonePreset` có 4 sắc thái, đọc/ghi `audio.voice_id`, `audio.voice_tone`, `scenes[].voice_override` tương thích ngược JSON cũ.
   * Inspect `StudioProject.swift` & `PipelineService.swift`: gọi `.venv-tts/bin/python neuralsignal-studio/scripts/tts_engine.py`, có `refreshTtsCacheStatus()`, `previewVoiceSample()` (`AVAudioPlayer`), `prewarmVoiceCache()` (`--prewarm-only`), và badge cache trong UI (`X/Y scenes đã cache ⚡`).
4. **AC-33 (Responsive `9:16` Scale, Cân đối Lề & SafeZone trong `remotion-engine`):** `PASS`
   * Inspect `neuralsignal-studio/remotion-engine/src/lib/layout.ts`, `SafeZone.tsx`, `SceneChrome.tsx`, `VisualMediaCard.tsx`, và toàn bộ 9 templates:
     * `9:16` metrics: `padLeft: 72`, `padRight: 92`, `padTop: 124`, `padBottom: subtitlesEnabled ? 420 : 280`, `chromeBarHeight: 5`, `chromeFontSize: 16`, `kickerSize: 20`, `headingSize: 46`, `hookTitleSize: 68`, `comparisonTitleSize: 46`, `cardTitleSize: 26`, `cardBodySize: 23`, `iconSm/Md/Lg: 96/128/216`, `cardPad: 28`, `gap: 22`.
     * `ComparisonSplit.tsx` render `scene.on_screen_text` làm tiêu đề đậm (`46px`) phía trên 2 cột cao `minHeight: 540`.
5. **AC-34 (Animation Xuyên Suốt trên Toàn Bộ 9 Templates & Transitions):** `PASS`
   * Inspect `VideoComposition.tsx`: dùng `getTransitionPresentation(idx)` luân phiên `slide({ direction: 'from-right' })`, `wipe({ direction: 'from-bottom-left' })`, `fade()`, kèm ambient grid drift (`gridDriftX/Y`) và radial glow (`breathe`) liên tục.
   * Inspect toàn bộ 9 templates + `VisualMediaCard.tsx`: tất cả dùng helper deterministic (`floatY`, `breathe`, `activeFocusIndex`, `focusGlow`, `useSceneDurationFrames`) — levitation icon, spotlight tuần tự ở `ComparisonSplit`/`PromptTerminal`/`StepFlow`/`BulletList`/`BarChart`, shimmer sweep ở `BarChart`, count-up + concentric rings ở `StatHighlight`, strikethrough + bouncing arrow ở `CodeDiff`, và outro logo lockup ở `OutroCta`.
6. **AC-35 (Khoảng thở UI macOS App & Đồng bộ `TimelineCanvasPreview`):** `PASS`
   * Inspect `NewVideoBuilderView.swift`, `ControlPane.swift`, `TimelineEditorView.swift`, `ScriptEditorPane.swift`, `AudioSubtitleCheckView.swift`, `ContentView.swift`, `TimelineCanvasPreview.swift`:
     * Container padding `18px`, section spacing `18px`, card padding `14px`, `sceneEditorCard` tách 2 hàng rõ ràng, `ControlPane` bọc `ScrollView` phía trên `LogView`, cửa sổ tối thiểu `1120×740`.
     * `TimelineCanvasPreview.swift` khớp tỷ lệ `SafeZone` (`72/92/124/280|420`), hiển thị `onScreenText` ở `ComparisonSplit` (`46 * scale`) và cỡ chữ `9:16` mới.
7. **AC-36 (Build, Typecheck, MP4 EP07 & Zero Regression):** `PASS`
   * `(cd neuralsignal-studio/remotion-engine && npx tsc --noEmit)`: `exit 0`.
   * `npx tsc --noEmit` tại root: `exit 0`.
   * `npx remotion compositions src/index.ts`: load sạch `Ep01-NeuralSignal-9x16` (`1236f`), `Ep02-Cyber-AIPrivacy-9x16` (`1121f`), `Ep03-DesignedToScale-9x16` (`1301f`); các file legacy (`src/Root.tsx`, `src/EpisodeComposition.tsx`, `scripts/generate_assets.py`, `TechExplainer.tsx`, `CyberExplainer.tsx`, `ScaleEditorial.tsx`) giữ nguyên mtime cũ (`Nov 27–28`).
   * `/Users/jr/Movies/VideoAntigravity/NeuralSignalStudio.app/Contents/MacOS/NeuralSignalStudio`: `5.5M`, mtime `Nov 30 00:26`, `codesign -v -v` `valid on disk` & `satisfies its Designated Requirement`, đang chạy (`PID 11109`).
   * `ffprobe` trên `/Users/jr/Movies/VideoAntigravity/output/NeuralSignal_EP07_AI_Prompting.mp4` (`5,507,042` bytes): `h264`, `1080x1920`, `30/1 fps`, `aac`, `48000 Hz`, `2 channels`, `duration=35.541000s`.
   * Trích xuất & inspect trực quan 6 PNG stills vào `/Users/jr/.gemini/antigravity/brain/31bcb0e5-8fb2-40c4-b65e-b2c359d68d90/`:
     * `verify_ep07_s1.png` (`2.5s`, `HookTitle`): icon lớn + pill kicker + title đậm + accent bar cân đối.
     * `verify_ep07_s2.png` (`9.5s`, `ComparisonSplit`): tiêu đề `"Hỏi cộc lốc vs Giao việc rõ ràng"` + 2 cột cao cân đối + badge `★ KHUYÊN DÙNG`, chiếm ~60–70% safe zone, không lệch trái, không tràn lề.
     * `verify_ep07_s3.png` (`17.5s`, `PromptTerminal`): 4 khối `PROMPT_BUILDER // v1.0`, spotlight viền cam + con trỏ `▌` ở khối `02 [BỐI CẢNH]`.
     * `verify_ep07_s4.png` (`24.5s`, `StepFlow`): `QUY TRÌNH 3 BƯỚC TỐI ƯU`, thanh nối dọc + spotlight bước `02`.
     * `verify_ep07_s5.png` (`30.5s`) & `verify_ep07_s5_logo.png` (`34.8s`, `OutroCta`): CTA card + pill xanh + logo Neural Signal & `EP.07 • NEURAL SIGNAL` rõ nét, không cắt/đè chữ.

### Báo cáo Giai đoạn 1 (`AC-1`..`AC-7` — Baseline `-5%`)
* **Trạng thái:** **`PASS`** (7/7 tiêu chí `AC-1`..`AC-7` đạt toàn diện)
* **Thời điểm kiểm tra:** `2026-11-27 18:54`
1. **AC-1 (`ep01.json` & xóa Lảo Thẩn):** `PASS` (`NO_OLD_REFS`).
2. **AC-2 (Audio & Media Pipeline):** `PASS` (`afinfo` khớp `2077` frames; `logo.jpg` & `banner.jpg` hợp lệ).
3. **AC-3 (`TechExplainer` & 5 Diagrams):** `PASS`.
4. **AC-4 (`Root.tsx` & `tsc --noEmit`):** `PASS` (`exit code 0`).
5. **AC-5 (Subtitles, SFX & Ducking):** `PASS`.
6. **AC-6 (Zero Paid APIs & Reusable Platform):** `PASS` (`NO_PAID_API_MATCHES`).
7. **AC-7 (Render Stills, MP4 Clip & Live Studio):** `PASS` (7 stills inspect trực quan, `verify_ep01_clip.mp4`, `http://localhost:3100` `HTTP 200`).

### Báo cáo Giai đoạn 2 (`AC-8`..`AC-15`)
* **Trạng thái:** **`PASS`** (8/8 tiêu chí `AC-8`..`AC-15` đạt toàn diện)
* **Thời điểm kiểm tra:** `2026-11-28 16:30`
1. **AC-8 (`ep01` `x1.6` & Tắt Vietsub):** `PASS`
   * `src/data/episodes/ep01.json` xác nhận `"showSubtitles": false`, `"voiceRate": "+60%"`, `"playbackSpeed": 1.6`, `"transitionFrames": 10`.
   * Đo `/usr/bin/afinfo` trên `public/audio/vo/ep01/scene_1..5.mp3`: `3.312s` (`110`f), `6.936s` (`219`f), `13.056s` (`402`f), `9.720s` (`302`f), `7.752s` (`243`f) — khớp tuyệt đối `audioDurationSec` & `durationInFrames`, tổng hiệu dụng `1236` frames (`41.20s @ 30fps`).
   * Render độc lập `verify_ep01_s1.png` (frame `65`), `verify_ep01_s5.png` (frame `1215`) và `verify_ep01_clip.mp4` (`--frames=0-60`, `h264 1080x1920 30fps`, `61` frames): xác nhận không hiển thị phụ đề, light theme `#FEF3E9` chuẩn, Scene 5 hiển thị trọn vẹn `logo.jpg` & `banner.jpg`.
2. **AC-9 (Công cụ Local & Cấu hình Blender MCP):** `PASS`
   * CLI check: `ffmpeg version 9.1`, `ffprobe version 9.1`, `uv 0.13.10`, `uvx 0.13.10`, `Blender 5.3.0`.
   * `/Users/jr/.gemini/config/mcp_config.json` hợp lệ qua `python3 -m json.tool` với `"blender": {"command": "uvx", "args": ["mcp-for-blender"]}`.
   * Addon `/Users/jr/Library/Application Support/Blender/5.3/scripts/addons/blender_mcp.py` (`336,944` bytes) tồn tại; kiểm tra Blender CLI `addon_utils.check('blender_mcp')` trả về `ADDON_CHECK: (True, True)`.
3. **AC-10 (Tài sản Blender 3D Cyber B-Roll + FFmpeg + Branding `ep02`):** `PASS`
   * Inspect `scripts/render_cyber_3d.py` (Blender EEVEE + FFmpeg glow/loop) và kiểm tra `ffprobe`: `public/media/ep02/scene1_cyber_brain.mp4` (`23M`) & `public/media/ep02/scene3_server_core.mp4` (`5.4M`) đều là `h264`, `1080x1920`, `30/1 fps`, `630` frames (`21.0s`).
   * `public/media/ep02/logo.jpg` (`58K`) & `public/media/ep02/banner.jpg` (`63K`) sẵn sàng.
4. **AC-11 (`ep02_ai_privacy.json` & Audio Sync):** `PASS`
   * `src/data/episodes/ep02_ai_privacy.json` đầy đủ metadata (`id: "ep02"`, `episodeNumber: 2`, `channel: "Neural Signal"`, `template: "CyberExplainer"`, bảng màu `#050811`/`#0F172A`/`#00F0FF`/`#FF0055`/`#F8FAFC`, `socialMetadata`, `brandLogo`, `brandBanner`, 5 scenes, `media` trỏ `scene1_cyber_brain.mp4` & `scene3_server_core.mp4`).
   * Đo `afinfo` trên `public/audio/vo/ep02/scene_1..5.mp3`: `6.768s` (`216`f), `10.464s` (`326`f), `18.576s` (`570`f), `15.384s` (`474`f), `10.896s` (`339`f) — khớp tuyệt đối JSON, tổng hiệu dụng `1877` frames (`62.57s @ 30fps`).
5. **AC-12 (Mở rộng tối thiểu Core — Zero Refactor):** `PASS`
   * Inspect `src/types/episode.ts`, `src/EpisodeComposition.tsx`, `src/components/EpisodeAudio.tsx`, `src/components/SubtitlesOverlay.tsx`, `scripts/generate_assets.py` và kiểm tra các template cũ (`TechExplainer.tsx`, `NatureStats.tsx`, `TravelTimeline.tsx`, `CityUpdate.tsx` không bị sửa trong Giai đoạn 2): chỉ mở rộng tối thiểu đúng phạm vi quy định.
   * `grep -rnE` tìm API key trả phí trên `src/` & `scripts/`: `NO_PAID_API_MATCHES`.
6. **AC-13 (`CyberExplainer`, 5 Cyber Components & 9:16 Safe Zones):** `PASS`
   * Inspect `src/templates/CyberExplainer.tsx` và đủ 5 components trong `src/components/cyber/` (`ChatToBrainFlow.tsx`, `MissingToggleUI.tsx`, `DataToServerStream.tsx`, `PrivacyChecklistAndRedact.tsx`, `ToggleOffAndLogoOutro.tsx`): có cyber grid, CRT scanlines, HUD brackets, glitch entry flash, `JetBrains Mono` + `Be Vietnam Pro` + `Montserrat`, B-roll opacity `0.28`, safe-zone lề phải `104px` (`SubtitlesOverlay` right `112px`) và đáy `496px` (`SubtitlesOverlay` bottom `390px` > `20%` đáy `384px`).
7. **AC-14 (`src/Root.tsx` & TypeScript):** `PASS`
   * `npx tsc --noEmit` thoát `exit code 0`.
   * `npx remotion compositions src/index.ts` đăng ký sạch cả `Ep01-NeuralSignal-9x16` (`1080x1920`, `30fps`, `1236` frames / `41.20 sec`) và `Ep02-Cyber-AIPrivacy-9x16` (`1080x1920`, `30fps`, `1877` frames / `62.57 sec`).
8. **AC-15 (Final Clean MP4 & Kiểm chứng Trực quan):** `PASS`
   * `ffprobe` trên `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` (`18,489,442` bytes): video `h264 (High)`, `1080x1920`, `30/1 fps`, `1877` frames (`62.566667s`); audio `aac (LC)`, `48000 Hz`, `stereo` (`62.571000s`).
   * Render độc lập & inspect trực quan 6 PNG stills của `ep02` (`verify_ep02_s1.png`, `verify_ep02_s2.png`, `verify_ep02_s3.png`, `verify_ep02_s4.png`, `verify_ep02_s5_shield.png`, `verify_ep02_s5_outro.png`) tại `/Users/jr/.gemini/antigravity/brain/31bcb0e5-8fb2-40c4-b65e-b2c359d68d90/scratch/`: đúng dấu tiếng Việt, đúng bảng màu Cyber, không tràn vào vùng an toàn `9:16`, không đè/cắt chữ, Scene 5 hiển thị rõ `logo.jpg` & `banner.jpg`.

### Báo cáo Tinh chỉnh `ep02` `x1.6` (`AC-16`)
* **Trạng thái:** **`PASS`** (`AC-16` đạt toàn diện; zero regression trên `Ep01-NeuralSignal-9x16`)
* **Thời điểm kiểm tra:** `2026-11-28 16:43`
1. **Cấu hình `src/data/episodes/ep02_ai_privacy.json`:** `PASS`
   * Xác nhận `"voiceRate": "+60%"`, `"playbackSpeed": 1.6`, `"transitionFrames": 10`, `"showSubtitles": true`, `"subtitlesSafeBottom": 390`.
   * Các scene đồng bộ `audioDurationSec` & `durationInFrames`: Scene 1=`4.032s` (`131`f), Scene 2=`6.24s` (`198`f), Scene 3=`11.04s` (`342`f), Scene 4=`9.144s` (`285`f), Scene 5=`6.48s` (`205`f).
2. **Template & Components `x1.6` (`CyberExplainer`, `ChatToBrainFlow`, `ToggleOffAndLogoOutro`):** `PASS`
   * `src/templates/CyberExplainer.tsx`: `speed = episode.playbackSpeed ?? 1`, truyền `playbackRate={speed}` vào `<OffthreadVideo>` B-roll Blender 3D, `gridDrift = (frame * 0.6 * speed) % 48`, truyền `speed={speed}` xuống cả 5 Cyber components và `bottomOffsetPx={isVertical ? episode.subtitlesSafeBottom ?? 390 : 44}` cho `SubtitlesOverlay`.
   * `src/components/cyber/ChatToBrainFlow.tsx`: dùng `const f = frame * speed`, `dissolvePhase = interpolate(f, [bubble.delay + 28, bubble.delay + 72], [0, 1], ...)`, particle conduit & brain wireframe chạy theo `f`.
   * `src/components/cyber/ToggleOffAndLogoOutro.tsx`: dùng `const f = frame * speed` cho toggle/shield/radar và `const outroLen = 52` khớp `chimeOffset = win.scene.durationInFrames - 52` trong `src/components/EpisodeAudio.tsx`.
3. **Audio VO `+60%` (`public/audio/vo/ep02/scene_1..5.mp3` via `/usr/bin/afinfo`):** `PASS`
   * `scene_1.mp3`: `4.032000 sec` (`131`f), `scene_2.mp3`: `6.240000 sec` (`198`f), `scene_3.mp3`: `11.040000 sec` (`342`f), `scene_4.mp3`: `9.144000 sec` (`285`f), `scene_5.mp3`: `6.480000 sec` (`205`f).
   * Tổng gộp `1161` frames; với `4 × transitionFrames (10)` = `40`f chồng lấn -> timeline hiệu dụng `1121` frames (`37.37s @ 30fps`), khớp tuyệt đối `ep02_ai_privacy.json`.
4. **TypeScript & Compositions (`Ep01` Zero Regression + `Ep02` `1.6x`):** `PASS`
   * `npx tsc --noEmit`: `exit code 0`.
   * `npx remotion compositions src/index.ts`:
     * `Ep01-NeuralSignal-9x16`: `30` fps, `1080x1920`, `1236` frames (`41.20 sec`) — giữ nguyên không đổi.
     * `Ep02-Cyber-AIPrivacy-9x16`: `30` fps, `1080x1920`, `1121` frames (`37.37 sec`).
5. **Final MP4 `ffprobe` (`output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4`):** `PASS`
   * File size: `12,786,819` bytes (`12.8 MB`).
   * Stream 0 (Video): `h264 (High)`, `1080x1920`, `yuv420p`, `30/1 fps`, `nb_frames=1121`, `duration=37.366667s`.
   * Stream 1 (Audio): `aac (LC)`, `48000 Hz`, `stereo`, `duration=37.376000s`.
6. **Render & Inspect Trực Quan 3 Stills `1.6x`:** `PASS`
   * `verify_ep02_x16_s1_f70.png` (Scene 1, frame `70`): Terminal chat `MSG_01`/`DOC_02`/`LOG_03` đang dissolve, hạt dữ liệu chảy vào bộ não AI 3D hologram trên nền B-roll Blender, phụ đề `"hay tài liệu bạn gửi cho AI..."` nằm gọn trong vùng an toàn (`bottom: 390px`).
   * `verify_ep02_x16_s4_f740.png` (Scene 4, frame `740`): `DEFENSE_PROTOCOL // 2_STEPS` hiển thị đủ 2 bước `[OK]`, tia laser cyan quét qua `PROMPT_SANITIZER` bôi đen 3 mục `[REDACTED]`, status `SAFE`, phụ đề `"Kiểm soát dữ liệu trên app AI bạn"` sắc nét trong safe zone.
   * `verify_ep02_x16_s5_f1095.png` (Scene 5, frame `1095`): `ToggleOffAndLogoOutro` Phase 2 hiển thị trọn vẹn `logo.jpg`, `banner.jpg`, badge `EP.02 • NEURAL SIGNAL`, `"Neural Signal"`, CTA tiếng Việt có dấu chuẩn và phụ đề `"để dùng AI an toàn hơn mỗi ngày!"` không đè HUD.

### Báo cáo Tắt Vietsub `ep02` (`AC-17`)
* **Trạng thái:** **`PASS`** (`AC-17` đạt toàn diện)
* **Thời điểm kiểm tra:** `2026-11-28 16:56`
1. **Cấu hình `src/data/episodes/ep02_ai_privacy.json` (dòng 1–30):** `PASS`
   * Xác nhận `"showSubtitles": false`, `"voiceRate": "+60%"`, `"playbackSpeed": 1.6`, `"transitionFrames": 10`.
2. **Template `src/templates/CyberExplainer.tsx`:** `PASS`
   * Xác nhận `showSubtitles = episode.showSubtitles !== false` (trả về `false`), mở rộng đáy stage `9:16` lên `padding: '56px 104px 400px 52px'` (`paddingBottom: 400px` > vùng 20% đáy `384px`) và `{showSubtitles ? <SubtitlesOverlay ... /> : null}` ẩn hoàn toàn phụ đề.
3. **TypeScript (`npx tsc --noEmit`):** `PASS` (`exit code 0`, không lỗi).
4. **Final MP4 `ffprobe` (`output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4`):** `PASS`
   * File size: `12,012,341` bytes (`Nov 28 16:54`).
   * Stream 0 (Video): `h264 (High)`, `1080x1920` (`9:16`), `yuv420p`, `30/1 fps`, `nb_frames=1121`, `duration=37.366667s`.
   * Stream 1 (Audio): `aac (LC)`, `48000 Hz`, `stereo` (`2` channels), `duration=37.376000s`.
5. **Trích xuất & Inspect Trực Quan 3 Frames từ MP4 Final:** `PASS`
   * Trích xuất trực tiếp từ `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` vào `/Users/jr/.gemini/antigravity/brain/31bcb0e5-8fb2-40c4-b65e-b2c359d68d90/scratch/`:
     * `ep02_verify_f70.png` (frame `70`, Scene 1): `ChatToBrainFlow` (`MSG_01`/`DOC_02`/`LOG_03` + AI wireframe + B-roll Blender) sắc nét, **không có phụ đề tiếng Việt**, vùng an toàn đáy `400px` sạch.
     * `ep02_verify_f450.png` (frame `450`, Scene 3): `DataToServerStream` (`AI TRAINING SERVER`, `BANK_ID`/`CONTRACT`/`KEY`, `CLIENT_APP // FREE_TIER`) hiển thị rõ ràng, **không có phụ đề tiếng Việt**, vùng an toàn đáy `400px` sạch.
     * `ep02_verify_f1095.png` (frame `1095`, Scene 5 outro): `ToggleOffAndLogoOutro` hiển thị trọn vẹn `logo.jpg`, badge `EP.02 • NEURAL SIGNAL`, `"Neural Signal"` và CTA tiếng Việt có dấu chuẩn, **không có phụ đề tiếng Việt**, khung HUD và vùng an toàn `400px` sạch đẹp.

### Báo cáo Giai đoạn 3 (`AC-18`..`AC-23` — Tập 3 `ep03` Designed-to-Scale)
* **Trạng thái:** **`PASS`** (6/6 tiêu chí `AC-18`..`AC-23` đạt toàn diện; zero regression trên `Ep01` & `Ep02`)
* **Thời điểm kiểm tra:** `2026-11-28 17:49`
1. **AC-18 (`ep03` JSON, Script Copy, Branding & Audio Sync):** `PASS`
   * Inspect `src/data/episodes/ep03_ai_pc_buying_guide.json` & `data/scripts/ep03_ai_pc_buying_guide.json`: xác nhận `id: "ep03"`, `episodeNumber: 3`, `channel: "Neural Signal"`, `template: "ScaleEditorial"`, `showSubtitles: false`, `voiceRate: "+60%"`, `playbackSpeed: 1.6`, `transitionFrames: 10`, bảng màu Designed-to-Scale (`#F4EBE0`, `#F9F2E8`, `#F6EFE4`, `#D0683A`, `#CFE3B2`, `#1D1B18`), `socialMetadata` (`hashtags` + `pinnedComment`), `brandLogo: "media/ep03/logo.jpg"`, `brandBanner: "media/ep03/banner.jpg"`, đủ 5 scenes (`Hook`, `CloudReality`, `LocalAiPriority`, `BuyingFormula`, `Outro_CTA`).
   * Kiểm tra `public/media/ep03/`: `logo.jpg` (`58K`) và `banner.jpg` (`63K`) tồn tại hợp lệ.
   * Đo `/usr/bin/afinfo` trên `public/audio/vo/ep03/scene_1..5.mp3`: `scene_1.mp3`=`3.096000 sec` (`103`f), `scene_2.mp3`=`9.720000 sec` (`302`f), `scene_3.mp3`=`14.232000 sec` (`437`f), `scene_4.mp3`=`10.128000 sec` (`314`f), `scene_5.mp3`=`5.832000 sec` (`185`f). Tổng gộp `1341` frames, trừ `4 × 10 = 40`f transition overlap -> `1301` effective frames (`43.37s @ 30fps`), khớp tuyệt đối JSON.
2. **AC-19 (Mở rộng tối thiểu Core Pipeline — Zero Refactor):** `PASS`
   * Inspect `src/types/episode.ts` (bổ sung `'ScaleEditorial'` + `ScaleVisualComponent`), `src/EpisodeComposition.tsx` (đăng ký `ScaleEditorial` vào `TEMPLATE_MAP`, giữ nguyên `TransitionSeries`), và `src/components/EpisodeAudio.tsx` (thêm `'HypeFadeAndLogoOutro'` vào `chimeOffset`).
   * Xác nhận `scripts/generate_assets.py` (mtime `Nov 28 16:21`, `resolve_episode_path` giữ nguyên) và toàn bộ templates cũ (`TechExplainer.tsx`, `CyberExplainer.tsx`, `NatureStats.tsx`, `TravelTimeline.tsx`, `CityUpdate.tsx`) không bị sửa đổi/refactor.
   * `grep -rnE` kiểm tra API key trả phí trên `src/` & `scripts/`: `NO_PAID_API_MATCHES`.
3. **AC-20 (`ScaleEditorial` Template, Texture & 9:16 Safe Zones):** `PASS`
   * Inspect `src/templates/ScaleEditorial.tsx`: nền warm tactile paper `#F4EBE0`, SVG `feTurbulence` paper grain (`opacity="0.045"`), lưới `28×14` isometric diamond hairline (`#A8916F`, `strokeOpacity="0.18"`), viền `#1D1B18` + hard-offset shadow (không neon glow, không glitch), font `Be Vietnam Pro` + `JetBrains Mono`, đồng bộ `speed = episode.playbackSpeed ?? 1`, `showSubtitles` tắt khi `false`, 9:16 safe zones (`padding: '56px 104px 400px 52px'`).
4. **AC-21 (5 Custom Designed-to-Scale Components trong `src/components/scale/`):** `PASS`
   * Inspect đủ 5 files: `AiPcBadgeAudit.tsx`, `CloudVsLocalLoadDiagram.tsx`, `HardwarePriorityStack.tsx`, `TwoTrackDecisionMatrix.tsx`, `HypeFadeAndLogoOutro.tsx`. Tất cả đều nhân tốc độ `f = frame * speed`, tiếng Việt đúng dấu, viền `#1D1B18` + hard-offset shadows, pastel fills (`#CFE3B2`, `#E7DDF5`, `#FCDBBD`), và `HypeFadeAndLogoOutro.tsx` đóng khung `logo.jpg` (`148x148`) trong ~`52` frames cuối khớp `chimeOffset`.
5. **AC-22 (`src/Root.tsx` & TypeScript Zero Regression):** `PASS`
   * `npx tsc --noEmit`: thoát `exit code 0`.
   * `npx remotion compositions src/index.ts`: liệt kê sạch cả 3 compositions: `Ep01-NeuralSignal-9x16` (`1080x1920`, `30fps`, `1236` frames / `41.20 sec`), `Ep02-Cyber-AIPrivacy-9x16` (`1080x1920`, `30fps`, `1121` frames / `37.37 sec`), và `Ep03-DesignedToScale-9x16` (`1080x1920`, `30fps`, `1301` frames / `43.37 sec`).
6. **AC-23 (Final Clean MP4 & Visual Stills Verification):** `PASS`
   * `ffprobe` trên `/Users/jr/Movies/VideoAntigravity/output/NeuralSignal_EP03_AI_PC_Buying_Guide.mp4` (`4,599,764` bytes): Stream 0 `h264 (High)`, `1080x1920` (`9:16`), `yuv420p`, `30/1 fps`, `nb_frames=1301`, `duration=43.366667s`; Stream 1 `aac (LC)`, `48000 Hz`, `stereo`, `duration=43.371000s`.
   * Trích xuất độc lập bằng `ffmpeg` & inspect trực quan 6 PNG stills vào `/Users/jr/.gemini/antigravity/brain/31bcb0e5-8fb2-40c4-b65e-b2c359d68d90/scratch/`:
     * `verify_ep03_still_1.png` (frame `65`, Scene 1 `AiPcBadgeAudit`): Card laptop vector + nhãn `AI PC` gạch ngang cam `#D0683A` + pill `[AUDIT: HYPE]` + bảng `MARKUP`/`WEB AI GAIN`/`VERDICT`, chữ tiếng Việt có dấu sắc nét, không phụ đề, đúng safe zones.
     * `verify_ep03_still_2.png` (frame `240`, Scene 2 `CloudVsLocalLoadDiagram`): `[CLOUD SERVER]` `100% COMPUTE // LLM INFERENCE`, đường vector 1px + `PROMPT TEXT ↑` / `↓ STREAM REPLY`, `BROWSER (LOCAL)` `CPU: 5% · NPU: 0%`.
     * `verify_ep03_still_3.png` (frame `620`, Scene 3 `HardwarePriorityStack`): 3 bento-card `01 RAM / VRAM` (`#CFE3B2`), `02 GPU` (`#FCDBBD`), `03 NVMe SSD` (`#E7DDF5`) với thanh trọng số phân tầng rõ ràng.
     * `verify_ep03_still_4.png` (frame `980`, Scene 4 `TwoTrackDecisionMatrix`): Ma trận 2 cột hairline `WEB AI` vs `LOCAL AI / PRO` đầy đủ nội dung tiếng Việt sắc nét.
     * `verify_ep03_still_5.png` (frame `1180`, Scene 5 `HypeFadeAndLogoOutro` CTA): Nhãn `AI PC HYPE` thu nhỏ/mờ dần, card CTA `"Bạn mua máy để làm gì?"` sắc nét.
     * `verify_ep03_still_6.png` (frame `1275`, Scene 5 `HypeFadeAndLogoOutro` Outro): `logo.jpg` đóng khung viền `#1D1B18` + hard-offset shadow, `EP.03 • NEURAL SIGNAL`, `"Neural Signal"`, `"Hiểu đúng phần cứng · Chọn máy đúng nhu cầu"`, không phụ đề, safe zones `9:16` sạch đẹp.

---

## 7. Lịch sử thay đổi & Quyết định (Decision Log)
| Ngày | Hạng mục | Nội dung thay đổi / Lý do | Người xác nhận |
| :--- | :--- | :--- | :--- |
| `2026-11-27` | Giai đoạn 1 — Khởi tạo | Chốt phạm vi ban đầu, kiến trúc Smart Media Manifest, môi trường Python `.venv`, và hệ thống 100% local. | Planner |
| `2026-11-27` | Giai đoạn 1 — Nghiệm thu thử nghiệm | Hoàn thành và kiểm thử bản thử nghiệm Đỉnh Lảo Thẩn (`Ep01-Vertical-9x16`, `Ep01-Horizontal-16x9`). | User & Verifier |
| `2026-11-27` | Giai đoạn 2 — Đề xuất `ep02` | Đề xuất kế hoạch ban đầu cho video Neural Signal làm `ep02`. | Planner |
| `2026-11-27` | Chuyển đổi Tập 1 Series | Xóa tập Đỉnh Lảo Thẩn; đánh dấu video Neural Signal (RAM & AI) làm Tập 1 chính thức (`ep01`) kèm logo & banner từ User. | Planner & User |
| `2026-11-27` | Duyệt triển khai Giai đoạn 1 | User duyệt bắt đầu thực thi Tập 1 `ep01` Neural Signal. | User |
| `2026-11-27` | Tinh chỉnh tốc độ & phụ đề `ep01` | User yêu cầu tắt vietsub (`showSubtitles: false`) và tăng tốc độ clip lên `x1.6` (`voiceRate: "+60%"`, `transitionFrames: 10`, animation speed `1.6x`). | User |
| `2026-11-28` | Kế hoạch Giai đoạn 2 (`ep02` + Tools) | Cài `ffmpeg`/`uv`/`Blender`/`Blender MCP`; hoàn tất đồng bộ `ep01` `x1.6`; dựng Tập 2 `ep02` Cyber / Tech-Noir AI Privacy (`CyberExplainer` + Blender 3D B-roll + 5 Cyber components) xuất `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` với `AC-8`..`AC-15`. | User đã duyệt Giai đoạn 2 |
| `2026-11-28` | Tăng tốc `ep02` lên `x1.6` | User yêu cầu tăng tốc độ giọng đọc (`voiceRate: "+60%"`) và toàn bộ clip `ep02` lên `x1.6` (`playbackSpeed: 1.6`, `transitionFrames: 10`), giữ nguyên phụ đề safe zone và xuất lại `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` (`AC-16`). | User |
| `2026-11-28` | Tắt vietsub `ep02` | User yêu cầu tắt phụ đề trên `ep02` (`"showSubtitles": false`) và xuất lại `output/NeuralSignal_EP02_AI_Privacy_Cyber.mp4` (`AC-17`). | User |
| `2026-11-28` | Kế hoạch Giai đoạn 3 (`ep03` Designed-to-Scale) | Lập kế hoạch Tập 3 `"Mua máy tính thời đại AI: Đừng tốn tiền oan vì mác 'AI PC'"` với template `ScaleEditorial`, 5 components tại `src/components/scale/`, zero refactor core pipeline, tiêu chí `AC-18`..`AC-23`. | Planner & User (`showSubtitles=false`, `x1.6`) |
| `2026-11-28` | Duyệt thực thi Giai đoạn 3 (`ep03`) | User chốt cấu hình `showSubtitles: false`, `voiceRate: "+60%"`, `playbackSpeed: 1.6`, `transitionFrames: 10` và duyệt thực thi `AC-18`..`AC-23`. | User |
| `2026-11-28` | Kế hoạch Giai đoạn 4 (`ep04` Mac mini vs. Build PC) | Lập kế hoạch Tập 4 `"Tại sao thời điểm này nên mua Mac mini thay vì tự build PC?"` tái sử dụng sạch `ScaleEditorial.tsx`, thêm 5 components mới trong `src/components/scale/`, zero refactor `EpisodeComposition.tsx`/`scripts/generate_assets.py`/`ep01`..`ep03`, tiêu chí `AC-24`..`AC-29`. | Planner (`Pending User Approval`) |
| `2026-11-28` | Duyệt thực thi Giai đoạn 4 (`ep04`) | User chốt cấu hình `showSubtitles: false`, `voiceRate: "+60%"`, `playbackSpeed: 1.6`, `transitionFrames: 10` và duyệt thực thi `AC-24`..`AC-29`. | User |
| `2026-11-30` | Kế hoạch Giai đoạn 5 (Studio Engine v2) | Chẩn đoán lỗi `edge-tts 7.3.1` (`rate=+60% NoAudioReceived`) & tỷ lệ UI `9:16` quá nhỏ/lệch trái/animation yếu trên `ep07`; lập kế hoạch Hybrid TTS (Piper offline + Edge 13+ giọng + scene disk cache + pre-warm), responsive `9:16` scale + motion xuyên suốt cho 9 templates, và giãn spacing `NeuralSignalStudio.app` (`AC-30`..`AC-36`). | Planner (`Pending User Approval`) |
| `2026-12-04` | Kế hoạch Giai đoạn 6 (Studio v3 — Tự chủ Giọng đọc & Hình ảnh) | Cập nhật bổ sung theo yêu cầu User: giữ cố định giọng `Nam Minh` (`+60%`, `natural`) cho mọi tình huống (`lockVoiceProfile`), thêm nút `Cập nhật / Tải Internet` (`edge-tts` updater + `--force-refresh`) ngay cạnh `Nghe thử giọng`, và tự động gán icon/media + áp Style Pack (6 Background động + 10 Graphic Effects) khi nạp/dán JSON (`AC-37`..`AC-43`). | Planner (`Pending User Approval`) |
| `2026-12-07` | Giai đoạn 7 — Nâng cấp chất lượng App/Engine & Tập 17–26 | Fix dứt điểm trộn giọng (`--strict-voice`, `aresample=44100`, `loudnorm` `-16 LUFS` trong `tts_engine.py`), đồng bộ frame lũy tiến không trôi & nút 1-chạm **Tạo Audio + Render** tại `JSON Studio` (`PipelineService.swift`, `NewVideoDraft.swift`, `StudioProject.swift`, `ControlPane.swift`), thêm BGM Dynamic Ducking (`VideoComposition.tsx`), tia sáng `HookTitle`, huy hiệu `VS` ở `ComparisonSplit`, tương phản dark theme `OutroCta`, hỗ trợ `pitch_deck` + build `NeuralSignalStudio.app`; sản xuất trọn bộ 10 tập `ai_learn_ep17_vector_db` → `ai_learn_ep26_observability` (kèm khôi phục `ep19` và sơ đồ `diagram_flow`). | User & Agent (`PASS`) |
| `2026-12-08` | Giai đoạn 8 — Series Antigravity Masterclass (`Orbital HUD`, `45–60s`) | Thiết kế Style Pack mới `Antigravity Orbital HUD` (`orbital_antigravity` bg, `orbital_hud` surface effect, `antigravity_float` VFX bay ngược lên, bảng màu `#060913` / `#38BDF8` / `#A7F3D0`) tích hợp đồng bộ vào `Remotion` và `NeuralSignalStudio.app` (`NewVideoDraft.swift`, build `BUILD SUCCEEDED` + `codesign` hợp lệ); giữ tốc độ `+60%` (`100% Nam Minh`) và mở rộng 10 tập `agy_ep01_goal` → `agy_ep10_custom_workflow` thành 6 scenes (`~44–50s`), render & kiểm chứng đủ `10/10` MP4. | User & Agent (`PASS`) |
| `2026-12-08` | Giai đoạn 8b — Hoàn thiện Series Antigravity (`agy_ep11` → `agy_ep15`) | Bổ sung 5 tập cuối (`agy_ep11_model`, `agy_ep12_rewind`, `agy_ep13_context`, `agy_ep14_diff`, `agy_ep15_rules`) theo cùng phong cách `Orbital HUD`, 6 scenes (`46.20s–50.90s`), tốc độ `+60%`, 100% giọng `vi-VN-NamMinhNeural`, render & kiểm chứng `ffprobe` + ảnh trực quan `5/5`. | User & Agent (`PASS`) |
