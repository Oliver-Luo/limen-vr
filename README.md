# 阈界 · LIMEN

<p align="center">
  <img src="docs/preview/icon.jpg" width="96" alt="LIMEN 3D App Icon" />
</p>

### 穿过这扇门，空间不再成立。

> **v5.0.0 · PICO Space Program 2026（沉浸内容 / OpenXR 赛道）** · Unity 6 (`6000.3.25f1`) + URP + PICO OpenXR (`SinglePassMultiview`)  
> [中文](#中文) · [3 分钟评委体验指南](#3-分钟评委体验指南) · [100 分评审证据索引](#官方-100-分评审细则--可核验证据索引表) · [实拍画廊](#实拍与功能展示画廊) · [English](#english-executive-summary)

![阈界 LIMEN 主视觉海报](docs/preview/landscape.png)

> **🔓 完整 MIT Unity 6 开源源码与 18 套双目立体 Shader 直达（强烈推荐评委查阅）**  
> 本仓库（`Oliver-Luo/limen-vr`）为 **Vibe Lab Method B 云构建 Android Gradle 导出发布仓**（含预编译 `libil2cpp.so` 与实拍媒体，可直接云端/本地 `:launcher:assembleRelease`）。  
> 《阈界 LIMEN》的**全部 Unity 6 (`6000.3.25f1`) 工程源码**——包含 **16 个原创 C# 脚本（共 18 个 `.cs`）、18 枚单通道立体 URP 着色器（`.shader`）+ `LimenCommon.hlsl`、程序化几何生成器、场景构建器与自动化验证套件**——已全部以 **MIT 协议** 开源于伴生源码仓：**[github.com/Oliver-Luo/limen-vr-unity](https://github.com/Oliver-Luo/limen-vr-unity)**（附 [`SECONDARY_DEVELOPMENT_GUIDE.md`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/SECONDARY_DEVELOPMENT_GUIDE.md) 与 [`THIRD_PARTY_ASSETS.md`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/THIRD_PARTY_ASSETS.md)）。

### 核心可复用开源模块直达（Permanent Source Permalinks）

| 开源模块 / Module | 一键直达源码 / Permalink | 工程实现要点 |
| --- | --- | --- |
| **1. 非欧立体 Stencil 传送门控制器** | [`LimenPortalController.cs`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Scripts/LimenPortalController.cs) | 零 `RenderTexture` 离屏开销的 `SinglePassMultiview` 双目独立模板传送门；实时检测 HMD 穿门平面并自动将身后门洞翻转为 `Stencil Ref = 4` 回望阁楼门 |
| **2. 18 枚单通道立体 URP 着色器核心** | [`LIMEN_TriTone.shader`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Shaders/LIMEN_TriTone.shader) | 18 枚立体 `.shader`（配套 `LimenCommon.hlsl`、`LIMEN_PortalMask.shader`、`LIMEN_LighthouseBeam.shader`、`LIMEN_WaterMirror.shader`），含零新增 Renderer 阁楼冷暖解析局域光、切线空间 PBR 与 IGN 防色带抖动 |
| **3. 零裸方块程序化倒角几何与字形生成器** | [`ProceduralGeometry.cs`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Scripts/ProceduralGeometry.cs) | 114 个带烘焙顶点 AO 的倒角建筑/灯塔/水下镜像倒影几何与原创位图字形贴图光栅器（0 外部字体，配套 `LimenSceneBuilder.cs` 与 `extract_hero_glbs.py`） |
| **4. Schema v2 原子存档与损坏容错状态机** | [`LimenPersistence.cs`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Scripts/LimenPersistence.cs) | 跨门信物与 6 剧场原子落盘持久化，支持损坏 JSON 自动降级恢复（`9/9` 回归用例全通过） |
| **5. Unity Batchmode 自动化验证套件** | [`LimenV2Verifier.cs`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Editor/LimenV2Verifier.cs) | 无头校验 18 枚立体着色器宏、`<= 96` 峰值活跃渲染器预算、`9/9` 存档容错与 72 Hz × 10 次终章时序漂移（最大 `0.646 <= 1.0` 帧） |

---

## 中文

故事始于一间暮色微尘飞舞、铺着波斯基里姆羊毛地毯与维多利亚黄铜油灯的温暖木质阁楼。三扇矗立的真立体 Stencil 传送门**同时敞开**，通向三个反规则微世界——不需要切换加载黑屏，左右眼独立视差望入三座截然不同的天地。你带进另一扇门的每一件实雕 3D 信物，都会改写那个世界的规则，并点亮阁楼墙上的无字 `3×2` 黄铜徽章墙。

### v5.0.0 核心亮点
- **三扇同帧双目立体非欧传送门（零 RenderTexture）**：基于 `SinglePassMultiview` 硬件模板缓冲同帧渲染阁楼与三世界；左门冷蓝星海、中门白昼巨城、右门胶合板片场同时呈现在你眼前，穿门后转身即见 `Stencil Ref = 4` 回望阁楼门。
- **5 件全精度雕刻 3D 英雄模型（含 9,982 面雪花石膏天空之手）**：三尺度共享单一 Mesh 的 **9,982 面博物馆级雪花石膏雕塑巨手**（新增指尖蜂蜜暖色背光 SSS 与终章食指按灯精准接触），搭配阁楼**维多利亚黄铜油灯**（`11,830` 面）与三件实雕跨门信物——门一**砂岩塔灯**（`10,980` 面）、门二**黑曜石星镜浑天仪**（`11,616` 面）、门三**青铜紫晶机械方盒**（`10,594` 面），由 **PICO AI Generation Service** 辅助创作原创新模型并全量绑定单通道立体 PBR 着色器。
- **零新增 Renderer 阁楼局域光影 + 门一巨城重塑 + 门二静海灯塔水下真倒影**：在 `LIMEN_TriTone.shader` 中以纯解析光点亮油灯暖池、门一暖日、门二冷蓝边光、门三品红漏光与天窗斜光斑；重塑 4 座巨城近景地标并同步至微缩沙盘；为 12 面花岗岩灯塔与八角灯室合入水下镜像倒影几何与 12 秒扫海暖光锥。
- **终章尺度反转 ·「那只手就是你」**：四面阁楼墙 `90°` 放平后，你走出最后一扇门才发现刚才身处的整座阁楼不过是巨物书桌上的掌心微缩模型；抬手触发 `200 ms` 实时镜像天空巨手，关灯瞬间按确定性节拍完成：**台灯咔哒熄灭 → `200 ms` 悬停 → `0.50 s` 绝对漆黑与寂静 → 漫天星尘复燃、`Dmaj9` 终曲与巨手升空**。
- **64 MB 极净包体 + `INTERNET`-Only 零弹窗 + 零眩晕舒适度**：0 外部字体、0 外部音频文件（全部由 `ProceduralAudioSynth.cs` 运行时合成）、无强制摇杆人工加速度，冷启动即刻进入流畅高帧率非欧奇观。

---

## 3 分钟评委体验指南

| 时段 | 体验路径与核心观察点 | 评委直观收获 |
| --- | --- | --- |
| **0 – 10 秒** | **初见阁楼 · 三门同帧**：佩戴头显环视温暖木质阁楼，同时凝视三扇敞开的真立体传送门（左门夜海、中门云中天手城、右门片场），观察油灯暖光、展柜 4 件实雕英雄器物、三联雕刻石浮雕与墙面无字 `3×2` 黄铜徽章墙 | 一眼辨识「非欧立体模板传送门」的真视差深度与 0 切屏加载体验；**64 MB 极净包体**、**仅声明 `INTERNET` 权限**零弹窗直达主场景 |
| **10 – 60 秒** | **穿行三界 · 体验反规则交互**：<br>1. 走入 **门一·云中天手城**：拔起沙盘微缩塔尖，仰望 **9,982 面雪花石膏天空之手**随手势将百米亮灯巨塔逐层拉升；回头穿过门洞直望温暖阁楼。<br>2. 走入 **门二·星夜镜湖灯塔**：在夜海前原地静止 8 秒，海面归零化为黑曜石星镜，映出 12 面螺旋石砌灯塔水下真倒影与 12 秒扫海光锥，踏上延展悬空石桥。<br>3. 走入 **门三·镜面片场后台**：绕至门背胶合板片场，查看随真实游玩数据刷新的动态便签，修复品红缺失着色器立方体，并将任一异界信物带入他门触发 **6 大跨门隐藏剧场** | 完整体验三个视觉与机制迥异的非欧世界，全程自然步入与定距舒适视线，**无人工移动眩晕** |
| **60 – 180 秒** | **终章尺度反转 · 一键导演路演**：体验四墙 `90°` 放平后的巨物书桌回望（阁楼化作掌心微缩模型）、抬手 `200 ms` 镜像天空巨手，以及食指按熄台灯后的 `0.50 s` 全黑静默 → 漫天星尘复燃与 `Dmaj9` 终曲升空；或双持长按 `Grip + Primary` 1.8 s 触发 **90 秒全自动导演路演** | 亲历从「穿门探索」到「尺度反转收束」的完整叙事弧线 |

### ADB 快捷评审命令（PICO 真机 / 模拟器）
```bash
# 90 秒全自动导演路演（含完整三界穿门 + 关灯 → 200ms → 0.50s 静默 → 星夜复燃终章）
adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --ez roadshow true

# 直达核心 v5.0 招牌机位
adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_cover
adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_vig3
adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_backside_detail
adb shell am start -n com.oliverluo.limen/com.unity3d.player.UnityPlayerActivity --es limen_mode snap_finale_stars
```

---

## 官方 100 分评审细则 · 可核验证据索引表

> 以下仅列出可由评委直接点击核验的源码路径、架构事实、实测数据与运行证据，不含任何主观自评分数。

| 官方评审维度 | 本作可核验证据与索引 |
| --- | --- |
| **创新（25 分）** | • **零 RenderTexture 非欧三门同框**：[`LimenPortalController.cs`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Scripts/LimenPortalController.cs) + [`LIMEN_PortalMask.shader`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Shaders/LIMEN_PortalMask.shader) 在单通道立体渲染中同时敞开三扇异界门并支持穿门回望翻转（`Stencil Ref = 4`）。<br>• **反规则跨门信物叙事 + 终章尺度反转**：3 件跨门信物改写他界触发 6 大隐藏剧场；终章四墙放平揭示阁楼位于巨物书桌之上，天空巨手 `200 ms` 实时镜像玩家抬手。 |
| **功能设计（25 分）** | • **完整叙事解谜闭环**：阁楼枢纽 + 3 个可步行探索的非欧世界 + 6 个跨门隐藏剧场 + 无字 `3×2` 黄铜徽章墙进度系统 + 确定性终章。<br>• **原子存档与容错**：[`LimenPersistence.cs`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Scripts/LimenPersistence.cs) 实现 Schema v2 原子落盘，`9/9` 损坏 JSON 自动降级恢复测试通过。 |
| **界面视觉（15 分）** | • **18 枚原创单通道立体 URP 着色器**：[`LIMEN_TriTone.shader`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Shaders/LIMEN_TriTone.shader) 含零新增 Renderer 阁楼冷暖解析光、三平面/UV 切线 PBR、关闭 HDR + MSAA 4x 下的 IGN 防色带抖动。<br>• **5 件实雕英雄模型 + 0 裸方块程序化建筑**：`9,982` 面雪花石膏天空之手（蜂蜜暖色背光 SSS）、`11,830` 面油灯、3 件 `10.6k–11.6k` 面信物，配合 114 个带烘焙顶点 AO 的倒角建筑/灯塔/水下镜像几何（[`ProceduralGeometry.cs`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Scripts/ProceduralGeometry.cs)）。<br>• **佩戴舒适度**：无强制摇杆人工移动，峰值活跃渲染器 `93 <= 96`，终章 72 Hz × 10 次连续时序最大漂移 `0.646 <= 1.0` 帧。 |
| **交互体验（15 分）** | • **赛道与空间架构诚实说明**：本作属于 **Track 3（沉浸内容 / OpenXR 全沉浸 VR 赛道）**，采用 Unity 6 + PICO OpenXR (`SinglePassMultiview`) 全沉浸立体视野（不以 Shared Space 多窗冒充），通过三扇同帧可交互立体传送门构建多世界并行空间视窗。<br>• **手势 / 手柄双支持 + 空间程序化音频**：支持手柄与手势抓取跨门信物、拔塔、静止触发星镜、抬手镜像巨手；[`ProceduralAudioSynth.cs`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Scripts/ProceduralAudioSynth.cs) 0 外部采样实时合成互质周期音轨、风铃与 `Dmaj9` 终曲。 |
| **完成度与开源（10 分）** | • **双仓完整 MIT 开源**：发布仓 `Oliver-Luo/limen-vr` 直接可 `:launcher:assembleRelease`；伴生 Unity 6 完整源码仓 **[`Oliver-Luo/limen-vr-unity`](https://github.com/Oliver-Luo/limen-vr-unity)** 公开全部 18 `.cs`、18 `.shader` + `1` `.hlsl`、[`SECONDARY_DEVELOPMENT_GUIDE.md`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/SECONDARY_DEVELOPMENT_GUIDE.md) 与 [`THIRD_PARTY_ASSETS.md`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/THIRD_PARTY_ASSETS.md)。<br>• **极净合规与自动化验证**：`64 MB` 轻包体、`AndroidManifest` 仅申请 `android.permission.INTERNET`（零弹窗）、[`LimenV2Verifier.cs`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Editor/LimenV2Verifier.cs) 覆盖全部 18 枚着色器、预算、存档与连续通关回归。 |
| **路演表现（10 分）** | • 内置 **90 秒全自动导演路演**（双持 `Grip + Primary` 1.8 s 或 `--ez roadshow true`）与 4 枚直达机位 Intent；商店配备 16:9 实机演示视频 `assets/demo.mp4` 与 5 张高辨识度功能/实拍图。 |

---

## 实拍与功能展示画廊

> 以下画面均取自 **PICO OS 6 模拟器真实运行截屏**（`v5.0.0`）：

| | |
| --- | --- |
| ![三扇实景传送门总览](docs/preview/detail-1.png)<br>**一室三门 · 三界同屏**：云中天手城（9,982 面巨手）、星夜镜湖灯塔与终章巨物书桌回望 | ![四件英雄器物与第三界片场后台](docs/preview/detail-2.png)<br>**英雄器物与镜面后台**：4 件实雕英雄器物、三联石浮雕与门三胶合板片场动态便签 |
| ![18 套开源双目立体着色器架构](docs/preview/detail-3.png)<br>**18 枚开源立体 Shader 与极净合规**：左右眼独立视差门框、`64 MB` 包体与 `INTERNET`-Only 零弹窗 | ![模拟器实拍：门一云中天手城](docs/preview/detail-4.png)<br>**PICO OS 6 实拍 · 门一云中天手城**：拔起微缩石城沙盘塔尖，唤醒百米巨塔与雪花石膏天空之手 |

![模拟器实拍：门二星夜镜湖与螺旋灯塔水下真倒影](docs/preview/detail-5.png)
*PICO OS 6 实拍 · 门二星夜镜湖：静止 8 秒海面归零化作星镜，呈现 12 面花岗岩灯塔水下真倒影、扫海光锥与悬空石桥。*

---

## English Executive Summary

### Step through this door, and space stops obeying the rules.

**LIMEN (`《阈界》`, v5.0.0)** is an original atmospheric non-Euclidean VR narrative and spatial puzzle built for **PICO Space Program 2026 (Track 3: Immersive Content / OpenXR)** with **Unity 6 (`6000.3.25f1`) URP + PICO OpenXR (`SinglePassMultiview`)**.

> **Open-Source Companion Repository (MIT License)**: This repository (`Oliver-Luo/limen-vr`) is the **Method B Vibe Lab cloud-build Android Gradle export**. The complete Unity 6 source project — including all **18 C# scripts**, **18 custom Single-Pass Stereo URP `.shader` files + `LimenCommon.hlsl`**, procedural geometry builders, and automated batchmode verifiers — is publicly open-sourced under MIT at **[github.com/Oliver-Luo/limen-vr-unity](https://github.com/Oliver-Luo/limen-vr-unity)**.

### Key Highlights (`v5.0.0`)
- **Three Simultaneous Zero-RenderTexture Stereo Stencil Portals**: Step from a warm twilight timber attic directly through three live `SinglePassMultiview` stencil doors — **Door 1: SkyHand Citadel** (pull miniature towers to raise 160 m skyscrapers beneath a **9,982-triangle sculpted alabaster SkyHand**), **Door 2: Mirror Lighthouse** (stand perfectly still for 8 s to flatten the night sea into an obsidian star mirror with true underwater lighthouse reflections and a 12 s sweeping beam), and **Door 3: Backstage** (walk behind the doorframe into a plywood studio with live player-telemetry sticky notes). Carrying relics across doors unlocks **6 hidden cross-world vignettes** on a wordless `3×2` brass wall plaque.
- **5 Sculpted 3D Hero Models & Zero-Renderer Analytical Attic Lighting**: Features the 3-scale shared-mesh **9,982-tri alabaster SkyHand** (with warm honey fingertip SSS and finger-aligned finale lamp contact), an `11,830`-tri Victorian brass oil lantern, and 3 sculpted relics (`10.6k–11.6k` tris each, created with PICO AI Generation Service), paired with `114` chamfered vertex-AO procedural architectural meshes and zero-renderer analytical local lighting inside [`LIMEN_TriTone.shader`](https://github.com/Oliver-Luo/limen-vr-unity/blob/main/Assets/Limen/Shaders/LIMEN_TriTone.shader).
- **Scale-Inversion Finale ("The Hand Was You")**: The four attic walls fold flat `90°`, revealing your entire attic sits in miniature on a giant desk; raising your hand mirrors the SkyHand after `200 ms`, culminating in a frame-accurate sequence (`lamp click → 200 ms hold → 0.50 s total blackout & silence → starlight dust reignition, Dmaj9 chord, and SkyHand ascent`; max drift `0.646 <= 1.0` frame across 10 runs at 72 Hz).
- **Verified Engineering & Minimal Footprint**: `18` Single-Pass Stereo shaders, peak active renderers `93 <= 96`, `9/9` atomic persistence & corrupt-JSON recovery tests passing, **`64 MB` lightweight footprint**, **`android.permission.INTERNET`-only manifest** (zero runtime permission pop-ups), and zero artificial locomotion nausea.

---

## PICO Space Program 2026 五作作品集 · Project Portfolio

| 作品 / App | 赛道 / Track | 发布与开源源码仓 / Repositories | 一句话介绍 / Summary |
| --- | --- | --- | --- |
| **《穿窗》ChuanChuang** | Track 1 · PICO Spatial | [Oliver-Luo/chuanchuang](https://github.com/Oliver-Luo/chuanchuang)（完整 Kotlin 源码 · [`EXTENDING.md`](https://github.com/Oliver-Luo/chuanchuang/blob/main/EXTENDING.md)） | 三八度金属框九窗立体环奏、3D 跨窗彗星光带、32 关谜题与风铃/古琴双音色 |
| **《阈界 LIMEN》** *(本仓)* | Track 3 · OpenXR VR | 发布仓 **Oliver-Luo/limen-vr** · Unity 源码仓 [Oliver-Luo/limen-vr-unity](https://github.com/Oliver-Luo/limen-vr-unity)（18 枚立体 Shader） | 穿过这扇门，空间不再成立——非欧三门同框、9,982 面雪花石膏天空之手、6 大跨门剧场与 64 MB 极净包体 |
| **《时空果冻》TimeJelly** | Track 2 · Unity Spatial | 发布仓 [Oliver-Luo/timejelly](https://github.com/Oliver-Luo/timejelly) · Unity 源码仓 [Oliver-Luo/timejelly-unity](https://github.com/Oliver-Luo/timejelly-unity)（17 份 C#） | 拨动时间，改写因果——8 秒时空果冻、4 章 24 关 72 结局全息图鉴墙、Shared/Full 双空间与 L24 跨时空击掌 |
| **《榫卯》SunMao** | Track 1 · PICO Spatial | [Oliver-Luo/sunmao](https://github.com/Oliver-Luo/sunmao)（完整 Kotlin 源码 · [`EXTENDING.md`](https://github.com/Oliver-Luo/sunmao/blob/main/EXTENDING.md)） | 空间强类型可视数据流工坊——18 卡真 Typed DAG、胡桃木落地展台 2.6× 六柱鲁班锁 15s 循环与双实用模板 |
| **《向阳》XiangYang** | Track 2 · Unity Spatial | 发布仓 [Oliver-Luo/xiangyang-sunroom](https://github.com/Oliver-Luo/xiangyang-sunroom) · Unity 源码仓 [Oliver-Luo/xiangyang-sunroom-unity](https://github.com/Oliver-Luo/xiangyang-sunroom-unity)（10 份 C#） | 这套房，冬天能晒到太阳吗——纯离线 8 城 × 5 朝向 × 3 档楼层采光决策可视化仪、一键冬夏瞬切与 Shared/Full 双空间 |

## License
Released under the [MIT License](LICENSE). Assets & SDK provenance: [ASSETS_MANIFEST.md](ASSETS_MANIFEST.md).
