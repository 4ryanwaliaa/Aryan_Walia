/* Monster cans, drawn in the flat's own line: the three-claw M, MONSTER, ENERGY. Used on the shelf and in the fridge.
   Coordinates are the label's: 1280 x 914 goes once around the can, x = 640 faces you. */
import { INK } from './kit';

const LOOKS = {
  green: { body: '#0d0e10', grain: '#1f2124', claw: '#7bd321', deep: '#3f7d0c', word: '#f4f1ea', sub: '#8fe32e', top: '#0d0e10', foot: '#7bd321' },
  pink: { body: '#f7a9bf', grain: '#ee8dab', claw: '#fff6f4', deep: '#c2486f', word: '#7a1738', sub: '#c81e4f', top: '#e2e0e0', foot: '#d9466f' },
};
// One slash of the claw: a hooked top, ragged sides and a long point.
const SLASHES = [
  [[8, 34], [30, 16], [62, 0], [74, 6], [64, 26], [72, 58], [64, 92], [76, 128], [66, 170], [74, 206], [62, 254], [66, 290], [50, 352], [42, 300], [46, 262], [34, 218], [42, 172], [30, 130], [40, 92], [32, 52], [14, 58]],
  [[92, 30], [118, 12], [150, -4], [162, 4], [150, 28], [160, 70], [150, 108], [164, 150], [152, 196], [162, 240], [148, 286], [152, 324], [134, 392], [126, 330], [132, 286], [118, 240], [128, 190], [114, 146], [126, 100], [116, 52], [98, 56]],
  [[178, 34], [206, 14], [240, 2], [252, 12], [238, 34], [250, 74], [238, 110], [252, 150], [238, 192], [246, 230], [230, 270], [234, 304], [212, 360], [208, 306], [214, 264], [200, 222], [212, 176], [198, 134], [210, 94], [200, 54], [184, 60]],
];
const trace = (c, pts) => { c.beginPath(); pts.forEach(([x, y]) => c.lineTo(x, y)); c.closePath(); };

export function claw(c, x, y, k, look) {
  c.save(); c.translate(x - 130 * k, y); c.scale(k, k); c.lineJoin = 'round';
  [[look.deep, 7], [look.claw, 0]].forEach(([fill, d]) => SLASHES.forEach((p) => { c.save(); c.translate(d, d); trace(c, p); c.fillStyle = fill; c.fill(); c.restore(); }));
  c.restore();
}
export function monster(c, f, kind) {
  const L = LOOKS[kind] || LOOKS.green, W = 1280, H = 914;
  c.fillStyle = L.body; c.fillRect(0, 0, W, H);
  c.strokeStyle = L.grain; c.lineWidth = 5; for (let i = -10; i < 34; i++) { c.beginPath(); c.moveTo(i * 52, 0); c.lineTo(i * 52 + 150, 330); c.lineTo(i * 52 + 60, 560); c.lineTo(i * 52 + 210, H); c.stroke(); }
  const fit = (text, y, w, h, fill, x = 640) => { c.font = `400 200px ${f.display}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const m = c.measureText(text); c.save(); c.translate(x - w / 2, y + h); c.transform(w / m.width, 0, -0.1, h / m.actualBoundingBoxAscent, 0, 0); c.fillStyle = fill; c.fillText(text, 0, 0); c.restore(); };
  claw(c, 640, 158, 1.16, L); fit('MONSTER', 630, 372, 118, L.word); fit('ENERGY', 772, 220, 52, L.sub);
  [0, W].forEach((x) => claw(c, x, 200, 0.9, L));
  c.fillStyle = L.top; c.fillRect(0, 0, W, 104); c.fillStyle = INK; c.fillRect(0, 100, W, 10); c.fillRect(0, 0, W, 10);
  c.fillStyle = L.foot; c.fillRect(0, H - 50, W, 50); c.fillStyle = INK; c.fillRect(0, H - 58, W, 10); c.fillRect(0, H - 10, W, 10);
}
