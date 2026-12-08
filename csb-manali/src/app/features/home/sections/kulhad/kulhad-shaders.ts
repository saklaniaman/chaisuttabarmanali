/** GLSL for the steam planes and the dust motes (kept in a plain module so it can be tested without three.js). */
const NOISE = /* glsl */ `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
`;

export const STEAM_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

/** A rising, domain-warped ribbon of smoke inside a billboard plane. One plane = one draw call. */
export const STEAM_FRAG = /* glsl */ `
precision highp float;
uniform float uTime; uniform float uIntensity; uniform float uSeed; uniform float uSpeed;
varying vec2 vUv;
${NOISE}
void main(){
  vec2 uv = vUv;
  float t = uTime * uSpeed;
  vec2 p = vec2(uv.x * 2.2 + uSeed, uv.y * 2.6 - t);
  float warp = fbm(p * 1.4 + vec2(0.0, t * 0.6));
  p.x += (warp - 0.5) * 1.6 * uv.y;                       // sway grows with height
  float n = fbm(p * 1.6);
  float cx = uv.x - 0.5 + (fbm(vec2(uv.y * 2.0 - t * 0.5, uSeed)) - 0.5) * 0.4 * uv.y;
  float width = mix(0.07, 0.36, uv.y);                    // narrow at the cup, billowing as it rises
  float column = smoothstep(width, 0.0, abs(cx));
  float fade = smoothstep(0.0, 0.14, uv.y) * (1.0 - smoothstep(0.5, 1.0, uv.y));
  float a = smoothstep(0.36, 0.78, n) * column * fade * uIntensity;
  gl_FragColor = vec4(vec3(1.0, 0.95, 0.88), a * 0.5);
}
`;

export const DUST_VERT = /* glsl */ `
uniform float uTime; uniform float uPx;
attribute float aSeed; attribute float aSpeed;
varying float vA;
void main(){
  vec3 p = position;
  p.y = mod(p.y + uTime * aSpeed, 4.0) - 0.3;
  p.x += sin(uTime * 0.3 + aSeed * 6.28) * 0.15;
  p.z += cos(uTime * 0.25 + aSeed * 9.0) * 0.15;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uPx * (0.6 + aSeed) * 4.0 / max(0.5, -mv.z);
  vA = (0.25 + 0.5 * aSeed) * smoothstep(0.0, 0.5, p.y + 0.3) * (1.0 - smoothstep(2.4, 3.7, p.y));
  gl_Position = projectionMatrix * mv;
}
`;
export const DUST_FRAG = /* glsl */ `
precision highp float;
varying float vA;
void main(){ float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(1.0, 0.72, 0.4, smoothstep(0.5, 0.0, d) * vA); }
`;
