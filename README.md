# 阈界 · LIMEN

<p align="center">
  <img src="docs/preview/icon.jpg" width="96" alt="LIMEN 3D App Icon" />
</p>

> **v2.0.0 · PICO Space Program 2026（沉浸内容 / OpenXR 赛道）** · Unity 6 (`6000.3.25f1`) + URP + PICO OpenXR (`SinglePassMultiview`)  
> [中文](#中文) · [English](#english) · [3 分钟评审导览](#3-分钟评审体验指南)

![阈界 LIMEN v2.0 终章「那只手就是你」](docs/preview/cover.jpg)

---

## 中文

故事始于一间暮色微尘飞舞的温暖木质阁楼，三扇矗立的真立体 Stencil 传送门同时敞开，通向三个反规则微世界——而你带进另一扇门的每一件信物，都会彻底改写那个世界，并留在阁楼记忆里。

### v2.0.0 核心特性
- **三扇反规则立体传送门**：
  1. **门一 · 巨城**：露台陈列着 1.5 米城市微缩浮雕，伸手拔起发光微缩高塔，远方雾海中的雪花石膏天空巨手随之将 300 米亮灯摩天楼逐层拉升。
  2. **门二 · 静海**：夜海波涛涌动，唯有在原地**真正静止 8 秒**（读取头部静止速度，零按钮），海面才归零化作黑曜石星镜，浮现金色踏石通向信物。
  3. **门三 · 背面**：绕到门框背后，闯进未完工的灰盒片场后台——胶合板斜撑、**随你真实游玩数据动态刷新的开发者便签**、三轴 Gizmo 与品红缺失着色器立方体。
- **3×2 跨门信物联动 6 大隐藏剧场**：把任意一扇门的信物带进另两扇门，将触发 6 个独立定制场景——如把灯塔提灯带进静海，点亮 **8 米海岸灯塔穹顶与满月**（`Vig3`）；把品红立方带进巨城，展开**全息建筑蓝图**（`Vig2`）。
- **终章反转 · 「那只手就是你」**：集齐信物放回阁楼书架，四面木墙向外 90° 放平，展露整间阁楼原是巨型书架上的 1:20 微缩模型；当你抬起手柄，头顶的 **3 尺度精雕雪花石膏巨手**（`LIMEN_SkyHand.shader`，16 边放样手掌与舒展五指）会在 **200 ms 延迟后实时镜像你的手势**，4 世界三声部自适应弦乐随之推向 `Dmaj9` 终曲。
- **持久化阁楼记忆与章节微缩跳转**：原子化 JSON 存档（通过 9 组损坏 JSON 容错单测），重开游戏可保留已收集信物并从微缩模型自由重玩任意章节。

### 实机 / 模拟器截图（v2.0.0，16:9 实拍）

| | |
| --- | --- |
| ![跨门剧场 Vig3 8m 海岸灯塔与满月](docs/preview/shot-1.jpg)<br>跨门信物剧场 Vig3 · 8 m 海岸灯塔穹顶与满月 | ![门一巨城 300m 高塔与天空巨手](docs/preview/shot-2.jpg)<br>门一 · 巨城拔起 300 m 摩天楼与天空巨手 |
| ![跨门剧场 Vig2 洋红立方全息蓝图](docs/preview/shot-3.jpg)<br>跨门信物剧场 Vig2 · 洋红立方全息建筑蓝图 | ![门二静海黑曜石星镜](docs/preview/shot-4.jpg)<br>门二 · 原地静止 8 秒化作黑曜石星镜 |
| ![门三背面片场后台与动态统计便签](docs/preview/shot-5.jpg)<br>门三 · 绕至门背的灰盒片场与动态便签 | ![终章书架翻折与造物主之手](docs/preview/cover.jpg)<br>终章 · 阁楼翻折与 200 ms 延迟镜像巨手 |

### 3 分钟评审体验指南
- **90 秒全自动导演路演（一键串联阁楼 → 巨城 → 静海 → 背面 → 终章巨手）**：在头显中同时按住双手 Grip + Primary 键 1.8 秒，或通过 ADB 启动：
  ```bash
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --ez roadshow true
  ```
- **直达核心定格机位（便于逐个检查终章与 6 大跨门剧场）**：
  ```bash
  # 终章「那只手就是你」3 尺度雪花石膏巨手
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_finale_hand
  # 跨门剧场 Vig3：8 m 海岸灯塔穹顶 + 满月
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_vig3
  # 跨门剧场 Vig2：洋红立方全息蓝图
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_vig2
  ```

### 工程验证与权限合规
- **13 个定制单通道立体 HLSL 着色器**（`SinglePassMultiview`、MSAA 4x、关闭 HDR 防色阶断层），全程序化倒角几何与离线合成自适应弦乐。
- **自动化验证**：`11/11` 场景状态验收全通过，峰值活跃渲染器 `84 <= 96`；实测路演稳锁 **`60/60 FPS`（`FrmTime = 4.75 ms`, `FrmLate = 0`, PSS `298 MB`）**。
- **零弹窗权限**：`AndroidManifest` 仅声明 `android.permission.INTERNET`，启动无任何权限弹窗；本仓库为预验证的 VibeLab Android Gradle 工程，可直接 `:launcher:assembleRelease`。

---

## English

An original atmospheric VR threshold narrative and spatial puzzle built with **Unity 6 (`6000.3.25f1`) URP + PICO OpenXR (`SinglePassMultiview`)**.

Begin inside a twilight timber attic drifting with dust motes, where three standing stereo stencil doors open simultaneously into three anti-rule miniature worlds — and every keepsake you carry across doors rewrites the destination world and persists in your attic.

### Highlights (v2.0.0)
- **Three Anti-Rule Threshold Worlds**: **Colossus City** (pull a glowing 1.5 m tabletop tower to raise a 300 m lit skyscraper), **Still Sea** (stand physically motionless for 8 seconds to turn waves into an obsidian star-mirror), and **The Backside** (step behind Door 3 into the unfinished backstage studio with live session-stats sticky notes).
- **6 Keepsake Cross-Vignettes (3×2 Matrix)**: Carry any relic into another door to trigger 6 bespoke cross-world scenes, including the **8 m Coastal Lighthouse Lantern Cupola & Full Moon** (`Vig3`) and **Magenta Cube Holographic Blueprint** (`Vig2`).
- **Signature Finale — *"It Was Your Hand"***: Four attic walls fold outward `90°` to reveal the 1:20 miniature diorama on a giant bookshelf; raising your controller is mirrored `200 ms` later by a 3-scale sculpted warm-ivory alabaster sky-hand (`LIMEN_SkyHand.shader`), resolving a 4-world 3-stem head-speed reactive score into Dmaj9.
- **Verified VR Engineering**: `13` single-pass instanced stereo shaders, `peakActiveRenderers = 84 <= 96`, `11/11` automated state checks passing, `60/60 FPS` (`4.75 ms` frame time, `0` late frames), and `android.permission.INTERNET` only (zero permission popups).

---

## PICO Space Program 2026 四部曲 · Project Portfolio

| 作品 / App | 赛道 / Track | 技术栈 / Stack | 一句话介绍 / Summary |
| --- | --- | --- | --- |
| [《穿窗》ChuanChuang](https://github.com/Oliver-Luo/chuanchuang) | PICO Spatial | Kotlin · Spatial SDK 6.3.4 | 摆动、旋转、叠放与缩放玻璃窗，32 关谜题与 9 窗 240° 剧场卡农环 |
| **《阈界 LIMEN》** *(本仓)* | 沉浸内容 / OpenXR | Unity 6 · URP · SinglePassMultiview | 温暖阁楼三扇立体传送门、3×2 跨门信物 6 大隐藏剧场与「那只手就是你」终章 |
| [《时空果冻》TimeJelly](https://github.com/Oliver-Luo/timejelly) | Unity Spatial | Unity 6 · SpatialAdapter | 冻结 8 秒因果的房间青色果冻，4 章 24 关 72 重结局与过去自己跨时空击掌 |
| [《榫卯》SunMao](https://github.com/Oliver-Luo/sunmao) | PICO Spatial | Kotlin · Spatial SDK 6.3.4 | 传统木作凹凸榫卯拼装 18 卡真 Typed DAG，一键折成桌案 2.6× 立体鲁班锁驱动客厅壁画 |

## License
Released under the [MIT License](LICENSE).
