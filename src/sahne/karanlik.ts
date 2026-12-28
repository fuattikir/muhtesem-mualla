import * as Phaser from 'phaser';

const N = 10;
/** Karanlık tek bir karede çizilir: her ışığın çevresinde açılır, kenarı taş baskı noktalarıyla dağılır. */
const KAYNAK = `
#pragma phaserTemplate(shaderName)
precision highp float;
uniform vec4 uL[${N}]; uniform vec4 uK; uniform vec3 uKoyu; uniform vec3 uSicak; uniform vec2 uG;
varying vec2 outTexCoord;
void main () {
  vec2 p = vec2(uK.x + outTexCoord.x * uK.z, uK.y + (1.0 - outTexCoord.y) * uK.w);
  float l = 0.0; float s = 0.0;
  for (int i = 0; i < ${N}; i++) { vec4 q = uL[i]; if (q.z > 0.5) { float d = distance(p, q.xy); l = max(l, clamp((q.z - d) / (q.z * 0.3), 0.0, 1.0) * q.w); s += max(0.0, 1.0 - d / (q.z * 0.95)) * q.w; } }
  vec2 g = fract(mat2(0.7071, 0.7071, -0.7071, 0.7071) * p / 6.4) - 0.5;
  float h = length(g) * 1.38, isik = mix(l, smoothstep(h - 0.16, h + 0.16, l * 1.12), 0.62), a = (1.0 - isik) * uG.x;
  gl_FragColor = vec4(uKoyu * a + uSicak * min(1.0, s) * uG.y * isik, a);
}`;

export class Karanlik {
  private g: Phaser.GameObjects.Shader; private l = new Float32Array(N * 4); private k = [0, 0, 1, 1]; private koyu = [0, 0, 0]; private sicak = [1, 0.8, 0.45]; private guc = [0.7, 0.2];
  constructor(s: Phaser.Scene, derinlik: number) {
    const kur = { name: 'Karanlik12', fragmentSource: KAYNAK, setupUniforms: (ver: (ad: string, d: unknown) => void) => { ver('uL[0]', this.l); ver('uK', this.k); ver('uKoyu', this.koyu); ver('uSicak', this.sicak); ver('uG', this.guc); } };
    this.g = s.add.shader(kur as unknown as Phaser.Types.GameObjects.Shader.ShaderQuadConfig, 0, 0, 64, 64).setOrigin(0, 0).setDepth(derinlik);
  }
  /** isiklar: [x, y, yarıçap, parlaklık]. koyu: karanlığın rengi; guc: ne kadar örttüğü; sicak: ışığın içindeki sarılık. */
  ciz(isiklar: readonly (readonly [number, number, number, number])[], kx: number, ky: number, en: number, boy: number, koyu: number, guc: number, sicak: number) {
    const P = 12; this.l.fill(0); isiklar.slice(0, N).forEach((q, i) => this.l.set(q, i * 4)); this.k = [kx - P, ky - P, en + 2 * P, boy + 2 * P]; this.koyu = [(koyu >> 16) / 255, ((koyu >> 8) & 255) / 255, (koyu & 255) / 255]; this.guc = [guc, sicak];
    this.g.setPosition(kx - P, ky - P).setSize(en + 2 * P, boy + 2 * P).setVisible(guc > 0.004);
  }
}
