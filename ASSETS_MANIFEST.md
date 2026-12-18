# 素材与依赖来源清单 · Assets & License Manifest —《阈界 LIMEN》

> **Project**: 《阈界 LIMEN》(`com.oliverluo.limen`) + 配套 `limen-relay` (Go) & `limen-web` (Web3D)  
> **Repository License**: MIT License — Copyright © 2026 Oliver-Luo  
> **Last Verified**: 2026-12-18 (Unity Source v6.0.0 / VibeLab Export v6.0.0)

---

## 1. 原创资产声明 · Original Assets

| 类别 / Category | 仓库路径 / Repository Path | 来源与制作方式 / Provenance | 许可证 / License |
| --- | --- | --- | --- |
| Unity 源码与编辑器脚本 / Source Code | `Assets/Limen/Scripts/**`, `Assets/Limen/Editor/**`, `Assets/Editor/LimenSceneBuilder.cs` | 作者 100% 原创 C# 源码（立体模板传送门、跨门信物联动、终章编排、第四扇门星光地图与零 GC 回响桥接） | MIT |
| 定制单通道立体着色器 / Custom HLSL Shaders | `Assets/Limen/Shaders/LIMEN_*.shader`（18 个着色器）+ `LimenCommon.hlsl` | 作者原创 URP `SinglePassMultiview` HLSL 着色器；`LimenCommon.hlsl` 中的 Interleaved Gradient Noise 采用了图形学公开标准数学公式（Jorge Jimenez, 2014） | MIT |
| 程序化 3D 网格与材质 / Procedural Meshes & Materials | `Assets/Limen/Generated/Meshes/*.asset`（111 个程序化建筑/环境网格）+ `Assets/Limen/Generated/Materials/*.mat`（105 个，全部使用原创 `Limen/*` 立体着色器）+ 运行时零 GC 动态网格（`Runtime_EchoFirefliesAndTrails`, `Runtime_Door4StarlightMap`） | 由 `ProceduralGeometry.cs` 与 `LimenSceneBuilder.cs` 程序化生成的倒角建筑/灯塔岩基/徽章墙/雪花石膏巨手等环境几何与材质 | MIT |
| 原创 Hero 3D 雕件英雄模型（共 13 件，189,354 tris） / Original Hero 3D Sculpted Assets | `Assets/Limen/Generated/Meshes/Mesh_{Relic_1,Relic_2,Relic_3,AtticOilLantern,ColossusSkyHand,GiantBrassLamp,Vig3LighthouseTower,RelicShelf,AtticBench,MiniHeroTower,GiantBooksLeft,GiantBooksRight,GiantBooksFlat}.asset`（13 件，总计 189,354 tris：三件信物 10,980 / 11,616 / 10,594 tris、阁楼黄铜油灯 11,830 tris、雪花石膏天空之手 9,982 tris，以及 v6.0.0 新增 8 件：复古黄铜弯颈台灯 14,574 tris、星夜八角砂岩青铜灯塔 17,582 tris、雕花胡桃木供桌 14,374 tris、雕花书房长凳 17,324 tris、Art-Deco 微缩主塔 17,128 tris、终章左侧/右侧/平放三组精装巨书 16,950 / 18,164 / 18,256 tris）+ 编辑器源二进制网格 `Assets/Limen/Editor/HeroMeshes/Hero_*.lmesh`（13 个）+ 配套 24 张 512×512 PBR 贴图 `Assets/Limen/Textures/Limen_{Relic1_TowerLantern,Relic2_StarAstrolabe,Relic3_BronzeCube,AtticOilLantern,GiantBrassLamp,Vig3Lighthouse,RelicShelfConsole,AtticStudyBench,MiniHeroTower,GiantBooksLeft,GiantBooksRight,GiantBooksFlat}_{Albedo,Normal}.png`（ASTC 6×6 / 5×5）+ 提取脚本 `Tools/extract_hero_glbs.py` | 作者通过 PICO AI Generation Service 定向创作的 13 件原创 3D PBR 英雄雕件资产，经确定性转换管线完成左手坐标系归一化、三角形绕序校验、UV 翻转、法线重归一化与 512×512 通道打包，绑定原创 `Limen/TriTone`（`HeroTBN`）与 `Limen/SkyHand` 单通道立体着色器（无第三方模型库或受版权保护资产） | MIT（原创资产；PICO AI Generation Service 辅助生成声明） |
| 阁楼与多世界立体 PBR 纹理 / Attic & Multi-World Stereo PBR Textures | `Assets/Limen/Textures/Limen_{AtticFloor,AtticPlaster,PortalDoor,AtticRug,CitySandstone,SeaBasalt,Vig3Granite}_{Albedo,Normal}.png`（14 张环境贴图 + 上述 24 张 Hero 雕件贴图 = 共 38 张：3 张 1024×1024 + 16 张 512×512 RGBA Albedo/平滑度贴图 + 19 张 512×512 切线空间法线贴图，Android 端压缩为 ASTC 6×6 / 5×5） | 作者通过 AI 图像生成工具定向创作的 7 套原创正交材质贴图（复古胡桃橡木地板、暮色青灰威尼斯石灰抹灰墙面、深胡桃木竖纹门板、复古波斯基里姆羊毛地毯、巨城砂岩/洞石砌块、静海湿润雕纹玄武岩、守塔灯海风化海崖花岗岩砌石），经 Python/NumPy 去白边/无缝周期处理并派生多尺度 Sobel 切线空间法线与通道打包平滑度贴图（无任何第三方扫描素材或图库版权） | MIT（原创美术；AI 辅助生成声明） |
| 程序化纹理与像素字体 / Procedural Textures & Bitmap Glyphs | `Assets/Limen/Generated/Textures/Tex_*.png`（7 张：`Tex_FinaleTitle`, `Tex_GiantRuler`, `Tex_StickyNote_0..2`, `Tex_StickyNote_Dynamic`, `Tex_TowerWindows`） | 100% 由 `ProceduralGeometry.cs` 逐像素程序化绘制（含作者手写原创位图字形光栅器），无任何外部图片或第三方字体文件（`0` 个 `.ttf`/`.otf`） | MIT |
| 音频与空间音效 / Audio & SFX | `Assets/Limen/Scripts/ProceduralAudioSynth.cs`（`0` 个 `.wav`/`.ogg`/`.mp3` 文件） | 100% 运行时通过 `AudioClip.Create` 程序化合成（互质周期环境音轨、五声音阶风铃、灯塔/巨塔共鸣、Dmaj9 终章和弦），无任何外部音频采样 | MIT |
| 回响轨迹与文案 / Echo Seeds & Copy | `LimenEchoAndFourthDoor.cs`（5 条 `baked_01..05` 轨迹）、`limen-relay/internal/echo/seeds.go`（5 条 `e_seed01..05` 轨迹）、背面便签与标题牌文案 | 100% 数学曲线合成的匿名姿态轨迹与作者原创玩法文案；星光地图全程无文字；二进制协议 `LIMEN_ECHO_PROTOCOL_V1` 不包含任何文本、语音、账号或个人身份信息 | MIT |
| 配套中继与 Web3D 源码 / Companion Relay & Web | `limen-relay/cmd/**`, `limen-relay/internal/**`, `limen-web/index.html`, `limen-web/style.css`, `limen-web/live/{index.html,style.css,app.js,qr.js}` | 作者原创 Go 中继服务、Three.js 场景脚本与零依赖 ISO/IEC 18004 二维码编码器 (`qr.js`)；Web 页面纯 CSS 系统字体栈，零外部 CDN / 零分析追踪 | MIT |
| 应用图标 / App Launcher Icon | `Assets/Limen/Generated/AppIcon_1024.png` 及 VibeLab 导出 `launcher/src/main/res/{drawable/icon_3d_*,mipmap-*}`、`docs/preview/icon.jpg` | 作者通过 AI 图像生成工具定向创作的 1024×1024 原创木质门框光塔图标（无任何第三方商标、角色或受保护形象），再经 `pico-cli project icon create` 与 Unity 导出为多分辨率与 3D SDF 图标 | MIT（原创美术；AI 辅助生成声明） |
| 仓库预览截图与发布媒体 / Preview & Publishing Media | `docs/preview/{cover,icon,shot-1..5}.jpg`；本地发布目录（`.gitignore` 忽略）`assets/{icon.jpg,landscape.png,demo-cover.png,detail-1..5.png,demo.mp4}` | 全部源自本应用原创图标及真实运行截屏/录屏 | MIT |

---

## 2. 第三方与平台 SDK 依赖 · Third-Party & SDK Dependencies

### 2.1 Unity 工程与 VibeLab Android 导出依赖

| 依赖 / Dependency | 版本 / Version | 来源 / Source | 许可证 / License | 是否打包入 APK |
| --- | --- | --- | --- | :---: |
| Unity Engine 6 Runtime & Built-in Modules (`libunity.so`, `libil2cpp.so`, `libmain.so`, `lib_burst_generated.so`, `unity-classes.jar`) | `6000.3.25f1` | Unity Technologies | Unity EULA | 是 |
| Unity URP / XR / Input Packages (`render-pipelines.universal`, `xr.openxr`, `xr.hands`, `xr.compositionlayers`, `xr.interaction.toolkit`, `inputsystem`, `burst`, `mathematics`, `collections`, `newtonsoft-json`) | 见 `Packages/packages-lock.json` | Unity Registry (`packages.unity.com`) | Unity Companion License | 是 |
| PICO Unity SDK (`com.bytedance.pico.xr`, `com.bytedance.pico.spatialadapter`, `PxrPlatform.aar`, `LoaderForUnitySDK.aar`, `SpatialAdapterBackend.aar`, `CameraRenderingPlugin.aar`, `platformloader.aar`, `capturelib-release.aar`, `tob_*.aar`, `libPico*.so`) | `6.3.2` | GitHub `Pico-Developer/PICO-Unity-SDK` | PICO SDK EULA | 是 |
| PICO Editor Tools (`com.bytedance.ide.trae`, `com.bytedance.pico.mcp-extensions`) | `main` | GitHub `Pico-Developer/*` | PICO / ByteDance Editor EULA | 否（仅编辑器） |
| Unity USD SDK (`com.unity.formats.usd`, PICO fork) | `dev` | GitHub `Pico-Developer/usd-unity-sdk` | Apache-2.0 | 否（仅编辑器导出） |
| Unity glTF Exporter (`com.plattar.unitygltf`, PICO fork) | `1.142.0` | GitHub `Pico-Developer/gltf-exporter` | MIT | 否（仅编辑器导出） |
| Google Gson (`unityLibrary/libs/gson-2.10.1.jar`) | `2.10.1` | 随 Unity / PICO Android 导出捆绑 | Apache-2.0 | 是 |
| Unity URP 模板目录 (`Assets/TutorialInfo/*`, `Assets/Readme.asset`) | Unity 6 模板 | Unity URP 默认模板（仅编辑器显示，不随 APK 打包） | Unity Companion License | 否 |

### 2.2 配套服务依赖 (`limen-relay` & `limen-web`)

| 组件 / Component | 依赖 / Dependency | 版本 / Version | 许可证 / License | 许可声明文件 / Notice |
| --- | --- | --- | --- | --- |
| `limen-relay` | Go Standard Library | Go `1.24` / `1.26` | BSD-3-Clause | Go 标准库 |
| `limen-relay` | `github.com/gorilla/websocket` | `v1.5.3` | BSD-2-Clause | `go.mod` / `go.sum` |
| `limen-relay` | `gcr.io/distroless/static-debian12:nonroot`（容器运行基座） | Debian 12 | Apache-2.0 / Debian | `Dockerfile` |
| `limen-web` | Three.js (`live/vendor/three.module.min.js`) | `r170` | MIT | `limen-web/live/vendor/THREE_LICENSE.txt`（已随仓附带） |

---

## 3. 零第三方版权与隐私声明 · Zero Third-Party IP & Privacy Attestation

- 本项目**不包含**任何第三方商业游戏、影视、文学、音乐、字体或商标受保护资产，无任何未经授权的真人语录或第三方引文。
- VR 端仅声明 `android.permission.INTERNET`（用于可选的 fail-open 回响连线，离线可完整游玩），**零敏感权限弹窗**。
- `LIMEN_ECHO_PROTOCOL_V1` 与 `limen-relay` 严格实现**零登录、零昵称、零文本/音频上传、零 IP 落盘**：客户端 IP 仅在内存中用于连接数与频率防滥用保护，不写入日志或 `echoes.jsonl`。
