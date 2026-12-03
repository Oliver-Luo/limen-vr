# 阈界 (LIMEN)

An original atmospheric VR threshold narrative & spatial puzzle experience built with **Unity 6 (`6000.3.25f1`) URP + PICO OpenXR (`SinglePassMultiview`)**.

Begin inside a twilight timber-and-plaster attic drifting with dust motes, where three standing stereo stencil doors open simultaneously into three anti-rule miniature worlds — and every keepsake you carry across thresholds transforms the other worlds and remembers your choices.

## Highlights (v2.0.0)
- **Three Anti-Rule Threshold Worlds**:
  1. **Colossus City (巨城)** — Lift a glowing tower on a 1.5 m tabletop relief while an alabaster sky-hand raises a 300 m lit skyscraper floor-by-floor through the dusk mist.
  2. **Still Sea (静海)** — Stand completely still for 8 seconds to calm nocturnal waves into a glass-flat obsidian star-mirror revealing golden stepping stones.
  3. **The Backside (背面)** — Walk behind Door 3 into the unfinished backstage studio with plywood flats, live session-stats developer sticky notes, and a missing-shader cube puzzle.
- **6 Keepsake Cross-Vignettes (3×2 Matrix)**: Carry any relic from one world into another to unlock 6 bespoke cross-world scenes — including the **8 m Coastal Lighthouse Lantern Cupola & Full Moon** (`Vig3`) and **Magenta Cube Holographic Blueprint** (`Vig2`).
- **Signature Finale — *"It Was Your Hand"***: After all four attic walls fold outward `90°` to reveal the 1:20 miniature diorama on a giant bookshelf, raising your hand is mirrored `200 ms` later by a 3-scale sculpted warm-ivory alabaster sky-hand (`LIMEN_SkyHand.shader`, 16-sided lofted palm & spread fingers), resolving a 4-world 3-stem head-speed reactive procedural score into Dmaj9.
- **Persistent Attic & Chapter Select**: Atomic JSON persistence (verified across 9 corrupt-JSON fallback tests), dynamic stats on Door 3 sticky notes, and miniature chapter dioramas for instant replay.
- **Verified VR Engineering**: `13` custom single-pass instanced stereo HLSL shaders, `peakActiveRenderers = 84 <= 96`, `11/11` automated state checks passing, `60/60 FPS` (`4.75 ms` frame time, `0` late frames), and only `android.permission.INTERNET` declared (zero launch permission popups).

## License
Released under the [MIT License](LICENSE).
