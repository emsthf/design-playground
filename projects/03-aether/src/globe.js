import * as T from 'three'
import { planets } from './catalog.js'
const root = './maps/'
const tex = new Map()
const loader = new T.TextureLoader()
function fetchMap(name) {
  if (!tex.has(name))
    tex.set(
      name,
      loader.loadAsync(root + name).then((t) => {
        t.wrapS = T.RepeatWrapping
        t.anisotropy = 4
        return t
      }),
    )
  return tex.get(name)
}
const vertex = `
varying vec2 coord;
varying vec3 pos;
varying vec3 n;
void main(){
 coord=uv;
 pos=position;
 n=normalize(normalMatrix*normal);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const common = `
varying vec2 coord;
varying vec3 pos;
varying vec3 n;
uniform vec3 lightDir;
uniform vec3 localLight;
uniform sampler2D ring;
uniform float polar;
uniform int planet;
float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
const float inside=1.11;
const float width=1.23;
vec4 rings(float r){
 float f=(r-inside)/width;
 vec4 band=texture2D(ring,vec2(clamp(f,.002,.998),.5));
 return band*step(0.,f)*step(f,1.);
}
`
const body =
  common +
  `
uniform sampler2D albedo;
uniform sampler2D clouds;
uniform sampler2D night;
uniform vec3 rim;
void main(){
 vec3 N=normalize(n);
 float light=dot(N,lightDir);
 float grazing=1.-max(N.z,0.);
 vec3 base=texture2D(albedo,coord).rgb;
 vec3 dark=vec3(.011,.015,.025);
 float shadow=1.;
 if(planet==5){
   float bands=sin(pos.y*440.+6.*sin(pos.y*100.))*.009+sin(pos.y*720.)*.006;
   base=(base-vec3(.65))*1.85+vec3(.65)+bands;
   base=base*vec3(.92,.903,.95)+vec3(.029,.041,.107);
   vec3 point=pos*vec3(1.,polar,1.);
   float t=-point.y/localLight.y;
   if(t>0.){
     float r=length(point+t*localLight);
     vec4 profile=rings(r);
     shadow=1.-smoothstep(.045,.55,profile.a)*.8;
   }
 }
 if(planet==2){
   base*=vec3(.82,.99,1.23);
   vec3 cloud=texture2D(clouds,coord).rgb;
   base=mix(base,vec3(1.04),pow(cloud.r,.78));
   dark+=texture2D(night,coord).rgb*vec3(.9,.67,.42)*smoothstep(-.0,.36,-light);
 }
 float scatter=planet==0?.018:.085;
 float diffuse=pow(clamp((light+scatter)/(1.+scatter),0.,1.),.57);
 float ambient=.034+.05*pow(grazing,2.);
 vec3 col=dark+base*(diffuse*shadow*1.08+ambient);
 col+=vec3(.066,.08,.11)*pow(1.-abs(light),6.)*shadow;
 col+=rim*pow(grazing,3.)*(.12+smoothstep(-.45,.8,light)*.36)*shadow;
 col=col-max(vec3(0.),col-.83)*.52;col*=1.-.095*pow(grazing,1.5);
 col+=.017*(noise(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(col,1.);
}`
const plane =
  common +
  `
void main(){
 float r=length(pos.xy);
 vec4 band=rings(r);
 if (band.a<.002)discard;
 vec3 p=vec3(pos.x,0.,-pos.y);
 vec3 l=normalize(localLight/vec3(1.,polar,1.));
 float t=max(0.,dot(-p,l));
 float shadow=smoothstep(.982,1.026,length(p+l*t));
 float grain=noise(gl_FragCoord.xy);
 vec3 color=mix(band.rgb,vec3(dot(band.rgb,vec3(.3,.5,.2))),.48);
 color=color*vec3(1.46,1.35,1.22)+vec3(.19,.17,.16);
 color*=.87+.22*grain;
 float opacity=clamp(pow(band.a,.65)*1.22,0.,1.);
 gl_FragColor=vec4(color*mix(.125,1.,shadow),opacity);
}`
export function renderer(canvas) {
  const gl = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
    premultipliedAlpha: true,
  })
  gl.autoClear = true
  return gl
}
export function camera(w, h) {
  const cam = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 20000)
  cam.position.z = 10000
  return cam
}
export async function globe(i) {
  const p = planets[i]
  const [map, clouds, night, ring] = await Promise.all([
    fetchMap('2k_' + (p.map || p.id) + '.jpg'),
    i === 2 && fetchMap('2k_earth_clouds.jpg'),
    i === 2 && fetchMap('2k_earth_nightmap.jpg'),
    i === 5 && fetchMap('ring.png'),
  ])
  const group = new T.Group()
  const light = new T.Vector3(-0.91, 0.46, 0.39).normalize()
  const polar = i === 5 ? 0.915 : i === 4 ? 0.94 : 1
  const uniforms = {
    lightDir: { value: light },
    localLight: { value: new T.Vector3() },
    planet: { value: i },
    albedo: { value: map },
    clouds: { value: clouds || map },
    night: { value: night || map },
    rim: { value: new T.Color(p.glow) },
    ring: { value: ring || map },
    polar: { value: polar },
  }
  const sphere = new T.Mesh(
    new T.SphereGeometry(1, 144, 100),
    new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: body }),
  )
  sphere.scale.y = polar
  sphere.rotation.y = [0.45, -0.3, -1.2, -0.4, -0.9, 0, 0.2, 0.35][i]
  group.add(sphere)
  // The illuminated limb tapers off beyond the silhouette of the atmosphere.
  if (i !== 0) {
    const atmosphere = new T.Mesh(
      sphere.geometry,
      new T.ShaderMaterial({
        uniforms,
        vertexShader: vertex,
        fragmentShader:
          common +
          `
     uniform vec3 rim;
     void main(){
       vec3 N=normalize(n);
       float h=sqrt(max(0.,1.-N.z*N.z))*1.095;
       float a=exp(-max(0.,h-1.)*48.)*smoothstep(-.35,.75,dot(N,lightDir));
       gl_FragColor=vec4(rim,a*(planet==2?.58:.23));
     }`,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.BackSide,
      }),
    )
    atmosphere.scale.copy(sphere.scale).multiplyScalar(1.095)
    group.add(atmosphere)
  }
  if (i === 5) {
    const belt = new T.Mesh(
      new T.PlaneGeometry(4.7, 4.7),
      new T.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: plane,
        uniforms,
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
        forceSinglePass: true,
      }),
    )
    belt.rotation.x = -Math.PI / 2
    group.add(belt)
  }
  function orient(pitch = 0, yaw = 0, roll = 0) {
    group.rotation.set((i === 5 ? 0.235 : 0.105) + pitch, yaw, p.axis + roll, 'ZXY')
    uniforms.localLight.value.copy(light).applyQuaternion(group.quaternion.clone().invert())
    if (Math.abs(uniforms.localLight.value.y) < 0.0001) uniforms.localLight.value.y = 0.0001
  }
  orient()
  return { group, sphere, orient, initial: sphere.rotation.y }
}
