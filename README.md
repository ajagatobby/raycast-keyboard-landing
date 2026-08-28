# The Raycast Keyboard — nav + banner

A replication of the navbar and hero from [raycast.com/keyboard](https://www.raycast.com/keyboard),
including the interactive 3D keyboard.

**Live: <https://raycast-keyboard-landing.mecurylab.workers.dev>** — click a key.

> **A study replication, not affiliated with Raycast or NuPhy.** Built to
> understand how the interactive keyboard works. The 3D model, textures and
> switch recordings under `public/` are Raycast's own production assets and
> remain their property — see [NOTICE](NOTICE). Original code in `src/` is MIT.
> Go look at [the real thing](https://www.raycast.com/keyboard); it's better.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build && npm run preview
npm run deploy   # build + ship to Cloudflare Workers
```

## Try it

Hover the board and **click a key**. Then:

- **Hold the mouse and drag** across the board — it plays like a glissando.
- **Type on your real keyboard** — letters, digits and arrows are mirrored on the model.
- **↑ ↑ ↓ ↓ ← → ← → B A** — opens a panel with live sliders for every constant in the scene.
- Spelling `rick` does what you'd expect.

## How the keyboard works

The board is one Draco-compressed glTF containing 176 meshes. Each keycap is a
separate mesh **named after its `KeyboardEvent.code`** (`KeyA`, `Digit1`, `Escape`),
plus a single `static` mesh for the chassis — so mapping a keypress to a cap is a
name lookup, with no coordinate table to maintain.

### The lighting is a texture blend, not a light

Nothing in the scene is lit. There are two baked 2048² textures of the same board —
`base.jpg` with the backlight off and `rgb.jpg` with it on — and a TSL node material
blends between them per fragment. A keypress doesn't turn a light on; it opens a
window onto the already-lit texture.

That window is a pulse: an expanding, feathering disc in world space, centred on the
key that was pressed.

```
eased   = 1 - pow(1 - progress, 3)              progress advances dt / 0.9s
radius  = mix(0, 0.15, eased)                   the ring expands...
disc    = 1 - smoothstep(radius, radius + 0.08, distance(positionWorld.xz, center))
weight  = disc * (1 - eased)                    ...and dims as it goes
```

Ten of those run at once, cycled round-robin, and they're combined with `max` rather
than a sum — so overlapping presses stay bright instead of blowing out to white. The
result is multiplied by `lightingIntensity` and used as the mix factor between the two
textures. Because the pulse is evaluated in world space, a press near the edge of the
board lights its neighbours on the way past.

### The press itself

Caps are tilted per row, so "down" is each mesh's own local axis
(`(0,-1,0)` rotated by its quaternion), not world `-Y`. Depth is damped toward the
target with a very short smoothing time, which is what makes it feel mechanical rather
than floaty. A pressed cap also darkens toward the bottom of its travel, faking the
contact shadow of a seated key.

### Sound

`switches.ogg` is a sprite: one recording containing a separate press *and* release for
every key on the board, indexed by `KeyboardEvent.code` in
[`src/data/switchSprite.json`](src/data/switchSprite.json). Keys that weren't recorded
individually borrow a random letter key's sample, which keeps fast typing from sounding
looped.

### Input

Presses can arrive from the pointer or the physical keyboard, and both can hold the same
cap at once, so presses are tracked by origin — a cap only pops back up once both have
let go. `keyup` for `Meta` releases everything non-modifier, because macOS swallows
`keyup` for other keys while Cmd is held.

## Rendering

The scene runs on `WebGPURenderer` and falls back to WebGL2 automatically; the TSL node
material compiles for either backend, so the fallback is visually identical (verified).

`three/webgpu` bundles its own copy of the core classes, so every bare `three` import is
aliased to [`src/three-webgpu.js`](src/three-webgpu.js) to keep a single instance across
fiber, drei and app code. See that file for the details.

Below 1001px the 3D scene isn't mounted at all and a static render takes its place —
matching the original, and skipping the entire three.js chunk on phones.

## Assets and licensing

`public/models`, `public/textures`, `public/audio` and `public/images` are **Raycast's
own production assets**, pulled from raycast.com so the replication is faithful. They
are their copyrighted artwork and are not covered by this repo's license — they're here
for reference and study only. Full detail in [NOTICE](NOTICE).

If you own this artwork and want it gone, open an issue and it comes down.

The original code in `src/` is MIT licensed ([LICENSE](LICENSE)).
