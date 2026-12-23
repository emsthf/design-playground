import * as T from 'three'
import { fabrics, finishes } from './config.js'

function random(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}
const size = 512
function tile(seed, scale) {
  const next = random(seed),
    count = size / scale
  const grid = Float32Array.from({ length: count * count }, () => next() - 0.5)
  const get = (x, y) => grid[(y % count) * count + (x % count)]
  const mix = (a, b, t) => a + (b - a) * t * t * (3 - 2 * t)
  return (x, y) => {
    x /= scale
    y /= scale
    const u = Math.floor(x),
      v = Math.floor(y)
    return mix(mix(get(u, v), get(u + 1, v), x - u), mix(get(u, v + 1), get(u + 1, v + 1), x - u), y - v)
  }
}
// Seamless height fields. Keep the same seed on the inspector and the actual upholstery.
const fields = new Map()
function field(kind) {
  if (fields.has(kind)) return fields.get(kind)
  const a = tile(1, 4),
    b = tile(2, 8),
    c = tile(3, 16),
    n = tile(4, 2),
    broad = tile(6, 64)
  const noise = random(123)
  const values = new Float32Array(size * size)
  for (let i = 0; i < values.length; i++) {
    const x = i % size,
      y = Math.floor(i / size),
      g = noise() - 0.5
    if (kind === 0) {
      const curl = Math.abs(a(x, y) + 0.4 * b(x, y) + 0.2 * n(x, y))
      values[i] = 0.5 + g * 0.48 + n(x, y) * 0.48 + 0.36 * b(x, y) + 0.2 * c(x, y) - 0.85 * curl
    } else if (kind === 1) {
      const X = (x * Math.PI) / 4 + c(x, y) * 0.65,
        Y = (y * Math.PI) / 4 + c(y, x) * 0.65
      values[i] =
        0.24 * (Math.cos(X) * Math.cos(Y)) +
        0.075 * (Math.cos(2 * X) + Math.cos(2 * Y)) +
        0.24 * g +
        0.23 * b(x, 0) +
        0.16 * b(y, 0)
    } else if (kind === 2) {
      const cell = Math.abs(b(x, y) + 0.4 * a(x, y) + 0.12 * n(x, y))
      values[i] = Math.min(0.28, cell) * 0.85 + g * 0.1 + c(x, y) * 0.09
    } else {
      const z = x + 16 * broad(x, y) + 4 * c(x, y)
      values[i] =
        0.1 * Math.sin(z * 0.48) +
        0.045 * Math.sin(z * 1.65) +
        0.28 * b(x, Math.floor(y / 16)) +
        0.26 * g
    }
    values[i] += 0.11 * broad(x, y)
  }
  fields.set(kind, values)
  return values
}
export function swatch(kind, index) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 180
  const ctx = canvas.getContext('2d'),
    img = ctx.createImageData(180, 180)
  const base = (kind === 3 ? finishes[index] : fabrics[kind].colors[index])[1]
  const rgb = [1, 3, 5].map((i) => parseInt(base.slice(i, i + 2), 16))
  const heights = field(kind),
    noise = random(77)
  for (let i = 0; i < 180 * 180; i++) {
    const x = i % 180,
      y = Math.floor(i / 180),
      j = x + size * y
    const h = heights[j],
      shade = h - heights[j + 2 + size * 2]
    let light = 1.06 - (0.14 * (x + y)) / 360 + (h - [0.31, 0, 0.16, 0][kind]) * 0.44 + shade * 0.29
    if (kind === 3) {
      if (index === 2)
        light = 0.78 + 0.17 * Math.cos((x + y) / 41) + 0.23 * Math.sin((x + y) / 17) + noise() * 0.09
      else if (index === 3) light = 1.42 - (0.66 * (x + y)) / 360 + 0.22 * noise()
      else light = 1 + heights[x * size + y] * 0.68
    }
    for (let k = 0; k < 3; k++) img.data[i * 4 + k] = rgb[k] * light
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  return canvas.toDataURL('image/webp', 0.94)
}
export function createTextures() {
  return [0, 1, 2, 3].map((kind) => {
    const h = field(kind),
      data = new Uint8ClampedArray(size * size * 4)
    const at = (x, y) => h[((y + size) % size) * size + ((x + size) % size)]
    h.forEach((v, i) => {
      const x = i % size,
        y = Math.floor(i / size)
      data[i * 4] = 128 + (v - [0.31, 0, 0.16, 0][kind]) * 150
      data[i * 4 + 1] = 128 + (at(x + 1, y) - at(x - 1, y)) * 115
      data[i * 4 + 2] = 128 + (at(x, y + 1) - at(x, y - 1)) * 115
      data[i * 4 + 3] = 255
    })
    const t = new T.DataTexture(new Uint8Array(data.buffer), size, size)
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.generateMipmaps = true
    t.magFilter = T.LinearFilter
    t.minFilter = T.LinearMipmapLinearFilter
    t.anisotropy = 4
    t.needsUpdate = true
    return t
  })
}

const vertexShader = `
attribute float contact;
varying vec3 vp, vn, vLocal, vAxis;
varying float vAO;
void main() {
  vLocal = position;
  vAxis = normal;
  vAO = contact;
  vp = (modelMatrix * vec4(position,1.)).xyz;
  vn = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(vp,1.);
}`
const fragmentShader = `
uniform sampler2D weave;
uniform vec3 dye;
uniform float kind, separated, stripe, thread;
varying vec3 vp, vn, vLocal, vAxis;
varying float vAO;
void main(){
  vec3 w=pow(abs(normalize(vAxis)),vec3(6.));
  w/=max(.001,w.x+w.y+w.z);
  vec3 p=vLocal*(kind==0.?2.6:kind==1.?4.6:kind==2.?2.3:1.35);
  vec3 height=w.x*texture2D(weave,p.zy).rgb+w.y*texture2D(weave,p.xz).rgb+w.z*texture2D(weave,p.xy).rgb-.5;
  vec3 N=normalize(vn);
  vec3 V=normalize(cameraPosition-vp);
  vec3 key=normalize(vec3(-.54,.94,.46));
  vec3 fill=normalize(vec3(.62,.53,-.71));
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  float raw=height.x+.42*height.y-.45*height.z;
  float side=dot(N,key);
  float light=.255+.25*N.y+.94*pow(max(0.,(side+.22)/1.22),1.45)+.48*max(0.,dot(N,fill));
  float falloff=1.-smoothstep(.04,.65,vp.y);
  light+=.14*max(0.,-N.y)-.10*falloff;
  float ao=mix(vAO,1.,separated);
  float rough=kind==0.?1.:kind==1.?.76:kind==2.?.45:.3;
  float fibers=pow(1.-abs(clamp(dot(N,V),-1.,1.)),3.);
  vec3 color=dye;
  if(stripe>.5) {
    float u=fract((vLocal.x+vLocal.y*.032)*19.);
    color*=mix(vec3(.22,.21,.17),vec3(1.),smoothstep(.11,.145,abs(u-.5)));
  }
  vec3 cloth=color*(max(.10,light)+.055)*(1.+raw*1.42*rough);
  cloth+=vec3(.92,.94,.93)*fibers*(.055+.1*max(0.,side))*rough;
  if(kind==2.) {
    float spec=dot(normalize(N+height.yzx*.29),normalize(key+V));
    cloth+=vec3(.28)*pow(max(0.,spec),21.)+fibers*.11;
  }
  cloth*=mix(1.,.53,thread)*ao;
  cloth+=grain*(.009+.22*cloth)*rough;
  gl_FragColor=vec4(max(cloth,vec3(.001)),1.);
  #include <colorspace_fragment>
}`
export function surface(textures, kind, color, stripe = 0, thread = 0) {
  return new T.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      dye: { value: new T.Color(color) },
      kind: { value: kind },
      weave: { value: textures[kind] },
      stripe: { value: stripe },
      separated: { value: 0 },
      thread: { value: thread },
    },
  })
}
