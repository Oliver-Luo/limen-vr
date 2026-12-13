# 阈界 · LIMEN

<p align="center">
  <img src="docs/preview/icon.jpg" width="96" alt="LIMEN 3D App Icon" />
</p>

> **v5.0.0 · PICO Space Program 2026（沉浸内容 / OpenXR 赛道）** · Unity 6 (`6000.3.25f1`) + URP + PICO OpenXR (`SinglePassMultiview`)  
> [中文](#中文) · [English](#english) · [3 分钟评审导览](#3-分钟评审体验指南)

![阈界 LIMEN v5.0 温暖阁楼、三世界冷暖局域光与 9,982 面雪花石膏巨手](docs/preview/cover.jpg)

---

## 中文

故事始于一间暮色微尘飞舞、铺着波斯基里姆羊毛地毯与维多利亚黄铜油灯的温暖木质阁楼，三扇矗立的真立体 Stencil 传送门同时敞开，通向三个反规则微世界——你带进另一扇门的每一件实雕 3D 信物都会改写那个世界，并点亮阁楼墙上的 3×2 无字黄铜徽章墙。

### v5.0.0 核心特性
- **5 件全精度雕刻 3D 英雄模型（SinglePassMultiview 真立体着色）**：全新升级 **9,982 面博物馆级雪花石膏雕塑巨手**（三尺度共享单一 Mesh、指尖蜂蜜暖色背光 SSS、终章食指精准对齐台灯开关），搭配阁楼桌案**维多利亚黄铜油灯**（`11,830` 面）与三件实雕跨门信物——门一**砂岩塔灯**（`10,980` 面）、门二**黑曜石星镜浑天仪**（`11,616` 面）、门三**青铜紫晶机械方盒**（`10,594` 面）。
- **零新增 Renderer 阁楼局部光影 + 门框身份与展柜浮雕**：在 `LIMEN_TriTone.shader` 中以零渲染器解析光照亮油灯暖池、门一暖日洒地毯、门二冷蓝边光、门三品红漏光与对齐微尘的天窗斜光斑；三扇门框按世界风格差异化雕琢，展柜下层以三枚雕刻石浮雕取代占位块。
- **门一巨城轮廓重塑 + 门二静海灯塔真倒影与扫海光带**：重塑 4 座巨城近景地标（拱洞塔、悬挑观景台、双塔天桥、纵槽尖顶）并同步镜像至修复比例后的微缩沙盘；为静海 12 面花岗岩灯塔与八角灯室合入水下简化镜像几何、灯塔扫海暖光带、星镜合拢仪式感与月梁分离构图。
- **终章封神节拍 · 「那只手就是你」**：四面阁楼墙 90° 放平后，你抬手时头顶 **3 尺度雪花石膏巨手**会在 200 ms 后实时镜像；关灯瞬间按 ±1 帧确定性时序执行：**台灯咔哒熄灭 → 200 ms 悬停 → 0.50 s 绝对漆黑与完全寂静 → 星夜展开、金色星尘复燃、`Dmaj9` 终曲与巨手升空**。
- **三大反规则传送门 + 6 大跨门隐藏剧场**：巨城拔塔（百米亮灯巨塔，约 `160 m`）、静海（原地真正静止 8 秒化作黑曜石星镜）、门三背面（胶合板片场与随真实数据刷新的动态统计便签）。

### 实机 / 模拟器截图（v5.0.0，16:9 实拍）

| | |
| --- | --- |
| ![阁楼信物展柜与三枚雕刻浅浮雕](docs/preview/shot-1.jpg)<br>阁楼展柜 · 4 件实雕 3D 信物、油灯暖光与下层雕刻浮雕 | ![门一巨城 4 大近景地标与 9,982 面雪花石膏巨手](docs/preview/shot-2.jpg)<br>门一 · 巨城拔起百米巨塔、4 大地标与 9,982 面雪花石膏天空巨手 |
| ![门二静海海岸灯塔水下真倒影与扫海光锥](docs/preview/shot-3.jpg)<br>门二 · 静海星镜、灯塔与灯室水下真倒影及金色星座拱门 | ![门三背面胶合板片场与缺失着色器洋红方块](docs/preview/shot-4.jpg)<br>门三 · 背面片场后台、动态开发者便签与洋红缺失着色器立方体 |
| ![终章关灯黑屏后星尘复燃与升空雪花石膏巨手](docs/preview/shot-5.jpg)<br>终章星夜 · 台灯熄灭、星尘复燃与完整三尺度雪花石膏巨手 | ![温暖阁楼封面与三扇传送门冷暖光影](docs/preview/cover.jpg)<br>封面主视觉 · 阁楼三扇传送门冷暖局域光与穿门可见的雪花石膏巨手 |

### 3 分钟评审体验指南
- **90 秒全自动导演路演（含完整关灯 → 200 ms → 0.50 s 全黑静默 → 星夜复燃终章）**：双持同时按住 Grip + Primary 1.8 s，或运行：
  ```bash
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --ez roadshow true
  ```
- **直达核心 v5.0 招牌机位**：
  ```bash
  # 封面主视觉（阁楼三门冷暖光 + 巨手穿门）
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_cover
  # Vig3 螺旋石砌灯塔 + 水下真倒影 + 扫海光锥
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_vig3
  # 门三片场后台特写
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_backside_detail
  # 终章星夜复燃 + 熄灭台灯 + 升空雪花石膏巨手
  adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_finale_stars
  ```

### 工程验证与权限合规
- **18 个定制单通道立体 HLSL 着色器**（`SinglePassMultiview`、MSAA 4x、关闭 HDR 防色阶断层），`130` 个全程序化倒角几何（`0` 裸方块）。
- **自动化验证**：原 18 态 + 真实连续通关全路径 + 存档重载回归全绿，峰值活跃渲染器 **`93 / 96`**，终幕 72 Hz × 10 次连续时序最大漂移 **`0.646 <= 1.0` 帧**，`9/9` 持久化与损坏 JSON 容错测试通过。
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
