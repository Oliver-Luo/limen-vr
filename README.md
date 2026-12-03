# 阈界 (LIMEN)

An original atmospheric VR threshold adventure built with **Unity 6 (`6000.3.25f1`) URP + PICO OpenXR (`SinglePassMultiview`)**.

Begin inside a sunlit timber-and-plaster attic with three standing threshold doors opening simultaneously via stereo stencil portals into three anti-rule miniature worlds:
1. **Colossus City (巨城)** — Pull a glowing tower on a 1.5 m tabletop skyline relief and watch a colossal alabaster sky-hand lift a 300 m skyscraper floor-by-floor through the golden haze.
2. **Still Sea (静海)** — Stand completely still for 8 seconds to calm nocturnal waves into a glass-flat obsidian star-mirror revealing a hidden golden stepping path.
3. **The Backside (背面)** — Walk behind Door 3 into an unfinished backstage greybox studio with plywood movie-set flats, developer sticky notes, and a missing-shader puzzle.
4. **The Fold-Out Finale (终章·翻折)** — Returning all three Relics folds the four attic walls flat outward `90°`, revealing that the entire attic is a 1:20 miniature diorama on a giant creator's bookshelf — followed by the Creator's Hand reaching in to click off the giant architect's desk lamp.

## Technical Highlights
- **12 Custom Single-Pass Instanced Stereo HLSL Shaders**: Tri-tone architectural lighting (`LIMEN_TriTone`), stereo stencil portals (`LIMEN_PortalMask` / `LIMEN_PortalDepthClear`), IGN-dithered sky/fog (`LIMEN_SkyFog`, HDR off + MSAA 4x), floor-by-floor lit skyscraper grid (`LIMEN_TowerWindowGrid`), distance-attenuated mirror sea (`LIMEN_WaterMirror`).
- **100% Procedural Geometry & Spatial Audio**: Zero bare Unity primitive cubes (`95` chamfered architectural solids with baked vertex AO, `< 100` active renderers) and offline-synthesized coprime ambient beds + harmonic spatial SFX (`AudioClip.Create`).
- **Zero Launch Permission Popups**: Pure immersive OpenXR manifest requiring only `android.permission.INTERNET`.

## License
Released under the [MIT License](LICENSE).
