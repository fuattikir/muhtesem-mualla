import * as Phaser from 'phaser';
import { KOSE_BAYT, UcgenFirca } from '../cizim/ucgen';

const KOSE = 'attribute vec2 k;attribute vec2 d;attribute vec4 r;uniform vec2 b;uniform vec2 o;varying highp vec2 vd;varying lowp vec4 vr;void main(){vd=d;vr=r;gl_Position=vec4((k.x+o.x)*b.x-1.0,1.0-(k.y+o.y)*b.y,0.0,1.0);}';
const NOKTA = 'precision mediump float;varying highp vec2 vd;varying lowp vec4 vr;uniform sampler2D t;uniform lowp vec4 z;void main(){float a=max(vr.a,texture2D(t,vd).a);gl_FragColor=vec4(mix(vr.rgb,z.rgb,z.a)*a,a);}';

/** Beyaz kâğıt kenarı: şekil önce on iki yöne kaydırılıp düz renkle boyanır, kendisi üstüne gelir. */
const YONLER = Array.from({ length: 12 }, (_, i) => [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)] as const);

export const ucgenFirca = () => new UcgenFirca((d) => Phaser.Geom.Polygon.Earcut(d, undefined as never, 2) as number[]);

/** Kuklaların üçgenlerini, ekran kartındaki kendi dokularına boyar. Her karede yalnızca birkaç on kilobayt köşe gönderilir. */
class EkranKarti {
  private p?: WebGLProgram; private kose!: WebGLBuffer; private sira!: WebGLBuffer; private benek!: WebGLTexture; private boy!: WebGLUniformLocation; private kay!: WebGLUniformLocation; private duz!: WebGLUniformLocation; private yer: number[] = [];
  constructor(private r: Phaser.Renderer.WebGL.WebGLRenderer) { r.on(Phaser.Renderer.Events.LOSE_WEBGL, () => { this.p = undefined; }); }

  private kur(gl: WebGLRenderingContext) {
    const p = gl.createProgram()!; for (const [tip, k] of [[gl.VERTEX_SHADER, KOSE], [gl.FRAGMENT_SHADER, NOKTA]] as const) { const s = gl.createShader(tip)!; gl.shaderSource(s, k); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Kukla programı bağlanamadı: ${gl.getProgramInfoLog(p)}`);
    this.yer = ['k', 'd', 'r'].map((a) => gl.getAttribLocation(p, a)); [this.boy, this.kay, this.duz] = ['b', 'o', 'z'].map((a) => gl.getUniformLocation(p, a)!); this.kose = gl.createBuffer()!; this.sira = gl.createBuffer()!;
    // Taş baskı beneği: bir kez yüklenir.
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d', { willReadFrequently: true })!; let r = 7; const z = () => (r = (r * 16807) % 2147483647) % 256; for (let i = 0; i < 23000; i++) g.fillRect(z(), z(), 1.7, 1.7);
    this.benek = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.benek); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST);
    this.p = p;
  }

  /** kenar: beyaz kâğıt kenarının kalınlığı, dokunun noktasıyla. */
  ciz(doku: Phaser.Textures.DynamicTexture, f: UcgenFirca, kenar: number) {
    const r = this.r, gl = r.gl, bag = doku.drawingContext!; if (r.contextLost) return;
    r.renderNodes.getNode('YieldContext')!.run(bag);
    if (!this.p) this.kur(gl);
    gl.bindFramebuffer(gl.FRAMEBUFFER, bag.framebuffer!.webGLFramebuffer); gl.viewport(0, 0, doku.width, doku.height); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.colorMask(true, true, true, true);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.p!); gl.uniform2f(this.boy, 2 / doku.width, 2 / doku.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.benek);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.kose); gl.bufferData(gl.ARRAY_BUFFER, f.koseler, gl.STREAM_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.sira); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, f.siralar, gl.STREAM_DRAW);
    const [k, d, c] = this.yer; for (const y of this.yer) gl.enableVertexAttribArray(y);
    gl.vertexAttribPointer(k, 2, gl.FLOAT, false, KOSE_BAYT, 0); gl.vertexAttribPointer(d, 2, gl.FLOAT, false, KOSE_BAYT, 8); gl.vertexAttribPointer(c, 4, gl.UNSIGNED_BYTE, true, KOSE_BAYT, 16);
    gl.uniform4f(this.duz, 0xfb / 255, 0xf7 / 255, 0xec / 255, 1); for (const [x, y] of YONLER) { gl.uniform2f(this.kay, x * kenar, y * kenar); gl.drawElements(gl.TRIANGLES, f.sira, gl.UNSIGNED_SHORT, 0); }
    gl.uniform4f(this.duz, 0, 0, 0, 0); gl.uniform2f(this.kay, 0, 0); gl.drawElements(gl.TRIANGLES, f.sira, gl.UNSIGNED_SHORT, 0);
    for (const y of this.yer) gl.disableVertexAttribArray(y);
    r.renderNodes.getNode('RebindContext')!.run(bag);
  }
}
const kartlar = new WeakMap<object, EkranKarti>();
export function ekranKarti(s: Phaser.Scene) { const r = s.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer; let k = kartlar.get(r); if (!k) kartlar.set(r, (k = new EkranKarti(r))); return k; }
