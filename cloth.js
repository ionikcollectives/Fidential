/* FIDENTIAL: the interactive Premium Scuba swatch in "The fabric" (home page). three.js is loaded only when the section is about a
   screen away, so its download and GPU setup stay out of the page load. Colours follow the buttons beside it (site.js sends "fdn:cloth"). */
let THREE;

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NOISE = `
float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x), mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x), u.y); }`;

// Without a usable GPU, WebGL runs in software and the swatch would stutter, so those browsers keep the section's plain backdrop
const SOFTWARE_GL = /swiftshader|llvmpipe|software|basic render/i;
let noGL = false;
function makeRenderer(host, maxDpr) {
  if (noGL) throw new Error("no WebGL");
  // the context is made here rather than by three.js, so browsers without WebGL fail quietly (no console errors)
  const canvas = document.createElement("canvas");
  const attrs = { alpha: true, antialias: true, stencil: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: true };
  const gl = canvas.getContext("webgl2", attrs) || canvas.getContext("webgl", attrs);
  let name = gl ? gl.getParameter(gl.RENDERER) : "";
  if (gl && /^webkit webgl$/i.test(name)) { const info = gl.getExtension("WEBGL_debug_renderer_info"); if (info) name = gl.getParameter(info.UNMASKED_RENDERER_WEBGL); }
  if (!gl || SOFTWARE_GL.test(name)) { noGL = true; if (gl) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); } throw new Error("no usable WebGL"); }
  const r = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true, stencil: false });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, maxDpr));
  r.setClearColor(0x000000, 0);
  host.appendChild(r.domElement);
  return r;
}
function visible(el, cb) {
  new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { rootMargin: "80px" }).observe(el);
}

let threeP = null;
const loadThree = () => threeP || (threeP = import("./vendor/three-0.160.0.module.min.js").then(m => { THREE = m; }));

/* ================= FABRIC: interactive Scuba fabric swatch ================= */
// built when the section is about a screen away, so its GPU setup stays out of the page load
const clothHost = document.getElementById("cloth");
if (clothHost) {
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); loadThree().then(() => cloth(clothHost), () => {}); } }, { rootMargin: "100% 0px" });
  io.observe(clothHost);
}
async function cloth(host) {
  let renderer;
  try { renderer = makeRenderer(host, 1.6); } catch (e) { return; }
  // the scene is built in the next task and its shaders compile in the background, so starting it never stalls the shop while it scrolls past
  await new Promise(r => setTimeout(r, 0));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, .1, 100);
  cam.position.set(0, 0, 8);
  // each pair's fabric colour as lit in the scene (darker than the swatch: the lights add up to about 1.5×)
  const COLORS = {
    "unmarked-stone": new THREE.Color(.47, .455, .43), "field-olive": new THREE.Color(.17, .165, .075), "cipher-slate": new THREE.Color(.13, .2, .235),
    "black-panther": new THREE.Color(.13, .125, .12), "blue-sky": new THREE.Color(.07, .11, .36), "shadow-beige": new THREE.Color(.13, .125, .12)
  };
  const TRIMS = { "shadow-beige": new THREE.Color(.45, .395, .35) };   // two-tone pairs: the waistband colour
  // the wordmark is small here, so it is drawn about 1000 px wide: the full-size file would be a 3 MB upload to the GPU (only its alpha is used)
  const logo = new THREE.Texture();
  logo.anisotropy = 8;
  const logoImg = new Image();
  logoImg.onload = () => {
    const c = document.createElement("canvas");
    c.width = Math.min(1024, logoImg.naturalWidth); c.height = Math.round(c.width * logoImg.naturalHeight / logoImg.naturalWidth);
    c.getContext("2d").drawImage(logoImg, 0, 0, c.width, c.height);
    logo.image = c; logo.needsUpdate = true;
    if (reduce) frame();
  };
  logoImg.src = "img/logo_white.png";
  const PW = 3.8, PH = 2.65;
  const first = COLORS[window.__fdnCloth] ? window.__fdnCloth : "unmarked-stone";
  const uni = {
    uTime: { value: 0 }, uColor: { value: COLORS[first].clone() },
    uTrim: { value: (TRIMS[first] || TRIMS["shadow-beige"]).clone() }, uTrimAmt: { value: TRIMS[first] ? 1 : 0 },
    uPointer: { value: new THREE.Vector2(99, 99) }, uPower: { value: 0 }, uLogo: { value: logo },
    uSize: { value: new THREE.Vector2(PW, PH) }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime, uPower; uniform vec2 uPointer, uSize;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      float h(vec2 p){
        float t = uTime;
        vec2 q = p / uSize + 0.5;
        float z = sin(p.x*1.5 + t*1.1)*0.22;
        z += sin(p.y*2.2 + t*0.8 + p.x*0.9)*0.12;
        z += sin((p.x*1.8 - p.y*1.4)*1.3 - t*1.5)*0.07;
        z += sin(p.x*4.2 + p.y*3.1 + t*2.0)*0.012;
        z += pow(q.x, 3.0)*0.32*sin(t*0.7 + q.y*2.0);
        z -= (q.y - 0.5)*(q.y - 0.5)*0.25;
        float r = distance(p, uPointer);
        z += uPower * sin(r*7.0 - t*7.0) * exp(-r*1.8) * 0.17;
        return z;
      }
      void main(){
        vUv = uv;
        vec3 p = position;
        float e = 0.02;
        float z = h(p.xy), zx = h(p.xy + vec2(e,0.0)), zy = h(p.xy + vec2(0.0,e));
        vec3 n = normalize(vec3(-(zx - z)/e, -(zy - z)/e, 1.0));
        p.z += z;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vN = normalize(normalMatrix * n);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor, uTrim; uniform float uTrimAmt; uniform sampler2D uLogo; uniform vec2 uSize;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      ${NOISE}
      void main(){
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(vV);
        vec3 L1 = normalize(vec3(-0.5, 0.7, 0.75)), L2 = normalize(vec3(0.9, -0.2, 0.4));
        float d1 = max(dot(N, L1), 0.0), d2 = max(dot(N, L2), 0.0);
        float sheen = pow(1.0 - max(dot(N, V), 0.0), 2.2);
        float spec = pow(max(dot(N, normalize(L1 + V)), 0.0), 28.0);
        float grain = noise(vUv*vec2(700.0, 480.0))*0.6 + noise(vUv*vec2(180.0, 120.0))*0.4;
        vec3 base = uColor * (0.88 + 0.24*grain);
        vec3 col = base * (0.08 + 1.5*d1 + 0.45*d2) + vec3(1.0)*(sheen*0.2 + spec*0.22);
        // double-needle hem stitching along the bottom edge
        float st = step(0.45, fract(vUv.x*uSize.x*9.0));
        float l1 = 1.0 - smoothstep(0.0, 0.0022, abs(vUv.y - 0.045));
        float l2 = 1.0 - smoothstep(0.0, 0.0022, abs(vUv.y - 0.068));
        col = mix(col, vec3(0.62)*(0.4 + 0.7*d1), (l1 + l2) * st * 0.7);
        float fold = 1.0 - smoothstep(0.0, 0.006, abs(vUv.y - 0.11));
        col *= 1.0 - fold*0.35;
        // two-tone pairs: a ribbed waistband across the top, joined by a stitched seam
        if (uTrimAmt > 0.001) {
          float band = smoothstep(0.858, 0.862, vUv.y) * uTrimAmt;
          vec3 tb = uTrim * (0.9 + 0.2*grain) * (0.955 + 0.045*sin(vUv.x*uSize.x*70.0));
          col = mix(col, tb * (0.08 + 1.5*d1 + 0.45*d2) + vec3(1.0)*(sheen*0.2 + spec*0.22), band);
          col *= 1.0 - (1.0 - smoothstep(0.0, 0.003, abs(vUv.y - 0.86))) * 0.45 * uTrimAmt;
          float l3 = 1.0 - smoothstep(0.0, 0.0022, abs(vUv.y - 0.842));
          col = mix(col, vec3(0.62)*(0.4 + 0.7*d1), l3 * st * 0.7 * uTrimAmt);
        }
        // wordmark near the hem, as on the shorts
        vec2 luv = (vUv - vec2(0.58, 0.15)) / vec2(0.32, 0.0545);
        float la = 0.0;
        if (luv.x > 0.0 && luv.x < 1.0 && luv.y > 0.0 && luv.y < 1.0) la = texture2D(uLogo, luv).a;
        col = mix(col, vec3(0.95) * (0.5 + 0.6*d1), la * 0.96);
        float ex = min(vUv.x, 1.0 - vUv.x) * uSize.x, ey = min(vUv.y, 1.0 - vUv.y) * uSize.y;
        float a = smoothstep(0.0, 0.012, min(ex, ey));
        gl_FragColor = vec4(col, a);
      }`
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH, 170, 120), mat);
  const holder = new THREE.Group();
  holder.add(mesh);
  scene.add(holder);
  // the canvas only covers part of the section, so the glow fades out before the canvas edges instead of ending in a visible seam
  const glowRes = { value: new THREE.Vector2(1, 1) };
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uRes: glowRes },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec2 uRes; varying vec2 vUv; void main(){
      float d=distance(vUv,vec2(0.5)); float a=1.0-smoothstep(0.0,0.5,d);
      vec2 s=gl_FragCoord.xy/uRes; vec2 e=smoothstep(vec2(0.0),vec2(0.3,0.22),s)*smoothstep(vec2(0.0),vec2(0.3,0.22),1.0-s);
      gl_FragColor=vec4(vec3(1.0), a*a*0.2*e.x*e.y); }`
  }));
  glow.position.z = -1.6;
  holder.add(glow);
  mesh.rotation.set(-.3, .36, -.04);

  function resize() {
    const r = host.getBoundingClientRect();
    const w = Math.max(1, r.width), h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    renderer.getDrawingBufferSize(glowRes.value);
    cam.aspect = w / h;
    const tanH = Math.tan(cam.fov * Math.PI / 360);
    cam.position.z = Math.max((PW * 1.3) / 2 / tanH / cam.aspect, (PH * 1.6) / 2 / tanH, 5);
    cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host);
  resize();

  const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
  const flat = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ visible: false }));
  mesh.add(flat);
  const section = document.getElementById("fabric");
  let rx = 0, ry = 0;
  section.addEventListener("pointermove", e => {
    const r = host.getBoundingClientRect();
    nd.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(nd, cam);
    const hit = ray.intersectObject(flat)[0];
    if (hit) { const lp = mesh.worldToLocal(hit.point.clone()); uni.uPointer.value.set(lp.x, lp.y); uni.uPower.value = Math.min(1, uni.uPower.value + .12); }
    ry = nd.x * .22; rx = -nd.y * .12;
  });

  let colTarget = uni.uColor.value.clone(), trimTarget = uni.uTrimAmt.value;
  addEventListener("fdn:cloth", e => {
    if (!COLORS[e.detail]) return;
    colTarget = COLORS[e.detail].clone();
    trimTarget = TRIMS[e.detail] ? 1 : 0;
    if (TRIMS[e.detail]) uni.uTrim.value.copy(TRIMS[e.detail]);
    uni.uPower.value = 1; uni.uPointer.value.set(0, 0);
    if (reduce) frame();
  });

  let on = false, raf = 0;
  const clock = new THREE.Clock();
  function frame() {
    raf = 0;
    const t = reduce ? 2 : clock.getElapsedTime();
    uni.uTime.value = t;
    uni.uPower.value = reduce ? 0 : uni.uPower.value * .975;   // the ripple is motion, so reduced motion never shows it frozen
    uni.uColor.value.lerp(colTarget, reduce ? 1 : .06);
    uni.uTrimAmt.value += (trimTarget - uni.uTrimAmt.value) * (reduce ? 1 : .06);
    mesh.rotation.y += (.36 + ry + Math.sin(t * .4) * .06 - mesh.rotation.y) * .04;
    mesh.rotation.x += (-.3 + rx - mesh.rotation.x) * .04;
    mesh.position.y = Math.sin(t * .7) * .05;
    renderer.render(scene, cam);
    if (on && !reduce) raf = requestAnimationFrame(frame);
  }
  await renderer.compileAsync(scene, cam).catch(() => {});
  // one loop at a time, even if the section leaves and comes back within a frame
  visible(host, v => { on = v; if (v && !raf) frame(); });
  frame();
}
