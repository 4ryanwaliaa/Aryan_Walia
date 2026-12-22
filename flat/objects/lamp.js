/* The desk lamp. Tap it and it goes on or off: it is a real light, so the desk and the wall change with it. */
import { click, tone } from '../sound';
import { THREE, INK, RED, shared, ink, put, cyl, ball, pipe, bake, damp } from '../kit';

export default function lamp(api) {
  const group = new THREE.Group(), body = new THREE.Group(); group.position.set(-3.77, 0.795, 0.4); group.add(body);
  const black = ink('#17181b', INK), red = ink(RED, '#7c1511');
  put(body, cyl(0.1, 0.11, 0.025), black, [0, 0.015, 0]); put(body, cyl(0.03, 0.03, 0.012, 14), red, [0, 0.033, 0]);
  put(body, pipe([[0, 0.025, 0], [-0.08, 0.325, -0.02], [0.08, 0.605, 0.06]], 0.013), black); put(body, ball(0.024, 12, 8), red, [-0.08, 0.325, -0.02]);
  put(body, new THREE.CylinderGeometry(0.035, 0.1, 0.15, 22, 1, true), ink(RED, '#7c1511', { side: THREE.DoubleSide }), [0.12, 0.585, 0.1], [0.5, 0, 0.55]);
  bake(body);
  const bulb = put(group, ball(0.034, 14, 10), ink('#fff3d8', '#fff3d8', { flat: 1 }), [0.148, 0.535, 0.135], [0, 0, 0], 0);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.78, 0.34), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0.04, 0.36, 0.04); group.add(hit);
  const lit = new THREE.Color('#fff3d8'), out = new THREE.Color('#4b3a37'); let on = false, glow = 0;
  const toggle = () => { on = !on; click(); tone({ from: on ? 900 : 620, to: on ? 1200 : 420, time: 0.04, gain: 0.05, type: 'square' }); api.emit('lamp', on); return on; };
  const off = api.on((type, data) => { if (type === 'tap' && data.hit?.id === 'lamp') toggle(); });
  return {
    id: 'lamp', label: null, passive: true, group, view: {}, anchor: new THREE.Vector3(0, -5, 0),
    get hit() { return api.focus || api.cue ? [] : [hit]; },
    action(name) { return name === 'toggle' ? toggle() : on; },
    update(dt) {
      glow = api.still ? +on : damp(glow, on ? 1 : 0, 18, dt); shared.uLampR.value[3] = 0.01 + 1.75 * glow;
      bulb.material.uniforms.uBase.value.lerpColors(out, lit, glow);
    },
    dispose() { off(); shared.uLampR.value[3] = 0.01; },
  };
}
