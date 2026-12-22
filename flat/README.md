# The flat

Aryan's flat in Hyderabad at night, as a real-time 3D comic. Plain three.js, no model or texture files:
every object is built in code with `flat/kit.js`. The homepage opens in it (`components/Flat.js`).

## Room (metres)
Back wall z = 0, floor y = 0, side walls x = -5 / 5, stage opens towards +z. The camera stands at about
(0, 2.45, 11.1) and sees x -5..5 at the back wall, x -3.4..3.4 at z = 3.
Name painted on the wall: x -4.8..-0.05, y 1.5..4.4. Window hole: x 0.53..4.03, y 1.51..4.01.
Sill: top y = 1.485, z -0.08..0.34, x 0.35..4.2.

| id | object | place |
|---|---|---|
| laptop | desk, laptop | x -4..-1.1, z 0.2..1.05 (desk top y 0.795) |
| me | Aryan (`flat/figure.js`), chair, monitor, gloves | around (-1.8, 0, 1.36) |
| lamp | desk lamp, a real light (`passive`) | (-3.77, 0.8, 0.4) |
| bag | heavy bag | hangs at x 0.12, z 1.7 |
| cans | can collection (`flat/shelf.js`) | on the sill, x 0.6..1.8 |
| stove | counter + stove | against the wall under the window, x 1.5..3.9, z 0..0.62, top y 0.92 |
| fridge | fridge with photo prints | x 4.05..4.85, z 0..0.75, height 1.95 |
| globe | skills globe on the sill, and the moon outside | (3.42, 1.8, 0.22) |
| board | skateboard | on the floor, around (-2.3, 0, 3.0) |
| phone | low side table, phone, alarm | around (2.95, 0, 2.5) |
| hunt | sticky note, QR sticker, router, letter, USB stick | spread over the room |

## Object contract: `flat/objects/<name>.js`
`export default function name(api)` returns
`{ id, label, group, hit: [mesh], anchor: Vector3, view, update(dt, t, s), onEnter, onLeave, onHover(on), press(u, hit), action(name, data), dispose }`
- `group` is in world space. `hit` meshes may be invisible (`new THREE.MeshBasicMaterial({ visible: false })`).
- `anchor`: where the caption's tail points.
- `view`: `{ pos, look, fov, card: 'right' | 'left' | 'none', portrait: { pos, look, fov } }`. The engine shifts the
  picture sideways (wide) or up (phone) to make room for the card, so aim straight at the object.
- `passive: true`: taps reach it through the 'tap' event but it can never be focused.
- `update` gets `s = { focused, hovered, uv, look }`. Idle motion must be tiny or none when `api.still` (reduced motion).
- `press(u, hit)`: canvas click while focused; u is -1..1 across the screen, hit is the raycast result.
- `api.emit(type, data)` tells the card something happened; `api.camera` is the camera.

## Kit
`ink(base, shade, { lit, flat, rim, shine, map })` is the only surface material. `put(parent, geo, mat, pos, rot, lineWidth)`
adds a mesh with its ink outline (0 = no line). `sign()` + `draw()` for anything printed. `bake(group)` merges static
parts into one mesh per material: always bake what does not move. `shadow()` for contact shadows. `tweens()`, `damp()`.
Colours: INK, BONE, RED, plus ACID green only for cans and blacklight finds. Shade of bone is `#a2584a`-ish, shade of
red `#7c1511`, shade of dark things INK. Budget per object: under 25 draw calls and 25k triangles after baking.

## Cards: `components/flat/<Name>.js`
`({ flat, close, settled })` inside `<Card title side close>`. `flat.send(id, action, data)`, `flat.on(fn) -> off`,
`flat.go(id)`, `flat.uv(on)`, `flat.slide(-1 | 1)` (phones), `flat.screen(id)`. Facts come from `components/portfolioData.js`, never typed in again.
Everything the 3D object does must also be doable from a button in the card (keyboard and screen readers).

## Scenes and talking: `flat/objects/me.js`
`engine.go(id)` first asks `me.scene(id)`. If there is one (laptop, bag, board: once per visit) it plays with its own
camera view, and only then is the object focused and its card shown. A tap or Skip jumps to the end, Escape cancels.
With reduced motion there are no scenes. `api.say({ text, replies: [[text, fn]], hold, then })` puts a line in the bubble
over his head (`components/flat/Talk.js`); `api.say(null)` clears it. He is only ever seen from behind: he has no face.
`sharp: true` on an object keeps full resolution while it is focused, however slow the computer is.
