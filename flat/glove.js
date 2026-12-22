/* One boxing glove, seen from the wrist, fist towards -z. side: -1 left, 1 right.
   sleeve: false leaves out the forearm, for gloves nobody is wearing. */
import { THREE, INK, BONE, RED, ink, put, cyl, ball, sign, draw, bake } from './kit';

export default function glove(side, sleeve = true) {
  const g = new THREE.Group(), hide = ink(BONE, '#b0604f', { shine: 1 }), cuff = ink(RED, '#7c1511'), black = ink('#17181b', INK);
  const fist = ball(0.15, 26, 18); fist.scale(1, 0.88, 1.12);
  put(g, fist, hide, [0, 0, -0.05], [0, 0, 0], 1.6);
  const knuckle = ball(0.118, 22, 14); knuckle.scale(1.12, 0.78, 0.9);
  put(g, knuckle, hide, [0, 0.055, -0.13], [0, 0, 0], 1.6);
  const thumb = new THREE.CapsuleGeometry(0.05, 0.12, 6, 14);
  put(g, thumb, hide, [-side * 0.125, 0.045, -0.055], [1.25, 0, side * 0.3], 1.5);
  put(g, cyl(0.098, 0.112, 0.17), cuff, [0, 0, 0.17], [Math.PI / 2, 0, 0], 1.6);
  put(g, cyl(0.116, 0.116, 0.045), black, [0, 0, 0.15], [Math.PI / 2, 0, 0], 0);
  if (sleeve) put(g, cyl(0.075, 0.095, 0.5), black, [0, 0, 0.5], [Math.PI / 2, 0, 0], 1.6);
  else put(g, cyl(0.09, 0.09, 0.012), black, [0, 0, 0.252], [Math.PI / 2, 0, 0], 0);
  sign(g, 0.13, 0.06, draw(256, 118, (c, W, H, f) => { c.fillStyle = INK; c.font = `400 104px ${f.display}`; c.textAlign = 'center'; c.fillText('AW', W / 2, 104); }), [0, 0.148, 0.0], [-Math.PI / 2 + 0.12, 0, 0], { flat: 1 });
  return bake(g);
}
