# 阈界 · LIMEN

<p align="center">
  <img src="docs/preview/icon.jpg" width="96" alt="LIMEN 3D App Icon" />
</p>

> **v4.0.0 · PICO Space Program 2026（沉浸内容 / OpenXR 赛道）** · Unity 6 (`6000.3.25f1`) + URP + PICO OpenXR (`SinglePassMultiview`)  
> [中文](#中文) · [English](#english) · [3 分钟评审导览](#3-分钟评审体验指南)

![阈界 LIMEN v4.0 温暖阁楼、波斯羊毛地毯与 4 件实雕 3D PBR 英雄模型](docs/preview/cover.jpg)

---

## 中文

故事始于一间暮色微尘飞舞、铺着波斯基里姆羊毛地毯与维多利亚黄铜油灯的温暖木质阁楼，三扇矗立的真立体 Stencil 传送门同时敞开，通向三个反规则微世界——你带进另一扇门的每一件实雕 3D 信物都会改写那个世界，并点亮阁楼墙上的 3×2 无字黄铜徽章墙。

### v4.0.0 核心特性
- **4 件全精度雕刻 3D PBR 英雄模型（SinglePassMultiview TBN 立体 PBR）**：阁楼桌面长驻**维多利亚黄铜油灯**（`11,830` 面），三大跨门信物全面替换为实雕高模——门一**砂岩塔灯**（`10,980` 面）、门二**黑曜石星镜浑天仪**（`11,616` 面）、门三**青铜紫晶机械方盒**（`10,594` 面），全线运行于单通道真立体自定义 TBN PBR 着色器（`18/18` 立体着色器，`18/18` 自动化状态全绿，峰值活跃渲染器 `93 <= 96`）。
- **全世界石材与织物 PBR 重构**：阁楼铺设波斯基里姆手工羊毛地毯，门一巨城升级雕琢洞石砂岩、门二静海升级湿润玄武岩星海、Vig3 灯塔升级风化海岸花岗岩砌石与海岸礁基。
- **Vig3 螺旋石砌海岸灯塔重建 + 12 秒体积扫海光锥**：12 面收分石砌塔身、22 级 310° 外旋石阶、挑出观景廊道与八角玻璃灯室，配单渲染器单通道立体滚动噪点体积光锥（`LIMEN_LighthouseBeam.shader`），每 12 秒优雅扫过夜海与镜头，彻底消除右下角高光过曝（全帧纯白裁剪区 < 1%）。
- **阁楼无字 3×2 胡桃木黄铜徽章墙（Keepsake Plaque）**：挂载在阁楼开放北墙，**0 文本组件**，以 6 枚雕刻浮雕徽章对应 3 世界 × 2 跨门异变剧场；每发现一个跨门剧场便伴随钟声点亮一枚温润古铜金徽章并持久化留存。
- **终章封神节拍 · 「那只手就是你」**：四面阁楼墙 90° 放平后，你抬手时头顶 **3 尺度精雕温润雪花石膏巨手**（`LIMEN_SkyHand.shader`）会在 200 ms 后实时镜像；点击关灯瞬间按 ±1 帧确定性时序执行：**台灯咔哒熄灭 → 200 ms 悬停 → 0.50 s 绝对漆黑与完全寂静 → 深午夜靛蓝星夜展开、88 颗悬浮微尘化作金色星群、`Dmaj9` 终曲绽放、雪花石膏巨手优雅升空**。
- **三大反规则传送门 + 6 大跨门隐藏剧场**：巨城拔塔（300 m 亮灯摩天楼）、静海（原地真正静止 8 秒化作黑曜石星镜）、门三背面（灰盒片场与随真实数据刷新的动态统计便签）。

### 实机 / 模拟器截图（v3.0.0，16:9 实拍）

| | |
| --- | --- |
| ![Vig3 螺旋石砌海岸灯塔与 12s 扫海体积光锥](docs/preview/shot-1.jpg)<br>Vig3 海岸灯塔 · 12 面螺旋石塔与扫海体积光锥（零过曝） | ![阁楼无字 3×2 胡桃木黄铜信物徽章墙](docs/preview/shot-2.jpg)<br>无字 3×2 胡桃木黄铜徽章墙 · 零文字直觉记录 6 隐藏剧场 |
| ![门一巨城 300m 高塔与天空巨手](docs/preview/shot-3.jpg)<br>门一 · 巨城拔起 300 m 摩天楼与天空巨手 | ![跨门剧场 Vig2 洋红立方全息蓝图](docs/preview/shot-4.jpg)<br>跨门剧场 Vig2 · 洋红立方全息建筑蓝图 |
| ![温暖阁楼 Hub 与点亮徽章墙及三传送门](docs/preview/shot-5.jpg)<br>阁楼 Hub · 墙面点亮黄铜徽章墙与实时立体传送门 | ![终章关灯黑屏后星尘复燃与升空象牙白巨手](docs/preview/cover.jpg)<br>终章星夜 · 台灯熄灭、星尘复燃与完整升空雪花石膏巨手 |

### 3 分钟评审体验指南
- **90 秒全自动导演路演（含完整关灯 → 200 ms → 0.50 s 全黑静默 → 星夜复燃终章）**：双持同时按住 Grip + Primary 1.8 s，或运行：
  ```bash
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --ez roadshow true
  ```
- **直达核心 v3.0 招牌机位**：
  ```bash
  # 终章星夜复燃 + 熄灭台灯 + 完整升空雪花石膏巨手
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_finale_stars
  # Vig3 螺旋石砌灯塔 + 12 秒扫海光锥
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_vig3
  # 阁楼无字 3×2 黄铜徽章墙特写
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_plaque
  ```

### 工程验证与权限合规
- **15 个定制单通道立体 HLSL 着色器**（`SinglePassMultiview`、MSAA 4x、关闭 HDR 防色阶断层），`127` 个全程序化倒角几何（`0` 裸方块）。
- **自动化验证**：`14/14` 状态验收全绿，峰值活跃渲染器 **`92 / 96`**，终幕 72 Hz × 10 次连续时序最大漂移 **`0.646 <= 1.0` 帧**，`9/9` 持久化与损坏 JSON 容错测试通过，实测 **`60/60 FPS`（`FrmLate = 0`）**。
- **零弹窗权限**：`AndroidManifest` 仅声明 `android.permission.INTERNET`；本仓库为预验证的 VibeLab Android Gradle 工程，可直接 `:launcher:assembleRelease`。

---

## English

An original atmospheric VR threshold narrative and spatial puzzle built with **Unity 6 (`6000.3.25f1`) URP + PICO OpenXR (`SinglePassMultiview`)**.

Begin inside a twilight timber attic where three standing stereo stencil doors open simultaneously into three anti-rule miniature worlds — and every relic carried across thresholds rewrites the destination world and lights up a wordless 3×2 brass medallion plaque on your attic wall.

### Highlights (v3.0.0)
- **Rebuilt Vig3 Coastal Lighthouse & 12 s Sweeping Beam**: 12-sided spiral stone tower with 22 winding exterior steps, gallery cupola, and a 1-renderer stereo scrolling-noise volumetric beam (`LIMEN_LighthouseBeam.shader`) sweeping every 12 s — zero clipped-white hotspots (`< 1%` frame area).
- **Wordless 3×2 Carved Walnut & Brass Keepsake Wall Plaque**: Zero text components; 6 sculptural bronze-to-gold medallions light up with harmonic chimes as you discover all 6 cross-world vignettes, persisting atomically across restarts.
- **Frame-Accurate Starlight Finale Beat**: Lamp-click → `200 ms` hold → `0.50 s` total blackout and complete silence → midnight indigo starlight sky where 88 suspended dust motes relight as golden constellations while the sculpted warm-ivory alabaster hand ascends (`max drift 0.646 <= 1.0 frame` across 10 runs).
- **Verified VR Engineering**: `15` Single-Pass Instanced Stereo shaders, `peakActiveRenderers = 92 <= 96`, `14/14` automated states passing, `60/60 FPS`, and `android.permission.INTERNET` only.

---

## PICO Space Program 2026 四部曲 · Project Portfolio

| 作品 / App | 赛道 / Track | 技术栈 / Stack | 一句话介绍 / Summary |
| --- | --- | --- | --- |
| [《穿窗》ChuanChuang](https://github.com/Oliver-Luo/chuanchuang) | PICO Spatial | Kotlin · Spatial SDK 6.3.4 | 1.3 m 三八度金属框 9 窗卡农光琴、3D 跨窗彗星光带、32 关谜题与风铃/古琴双音色 |
| **《阈界 LIMEN》** *(本仓)* | 沉浸内容 / OpenXR | Unity 6 · URP · SinglePassMultiview | 螺旋石砌灯塔扫海光锥、无字 3×2 黄铜徽章墙、6 大跨门剧场与星夜升空巨手终章 |
| [《时空果冻》TimeJelly](https://github.com/Oliver-Luo/timejelly) | Unity Spatial | Unity 6 · SpatialAdapter | 四章色板精雕道具、24 关 72 结局全息图鉴墙、24,000 次全确定性与 L24 跨时空击掌 |
| [《榫卯》SunMao](https://github.com/Oliver-Luo/sunmao) | PICO Spatial | Kotlin · Spatial SDK 6.3.4 | 18 卡真 Typed DAG、胡桃木落地展台 2.6× 鲁班锁 15s 循环、双实用模板与可复用鲁班块 |

## License
Released under the [MIT License](LICENSE).
