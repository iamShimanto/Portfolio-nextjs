export const particleVertex = /* glsl */ `
attribute vec3 aHero;
attribute vec3 aGlobe;
attribute vec3 aLattice;
attribute vec3 aWave;
attribute vec3 aFocus;
attribute float aSeed;
attribute float aScale;

uniform float uTime;
uniform float uMorph;
uniform vec2 uPointer;
uniform float uVelocity;
uniform float uPixelRatio;
uniform float uEnergy;
uniform float uSize;
uniform float uMotion;

varying float vSeed;
varying float vDepth;
varying float vGlow;

vec3 formationAt(float index) {
  if (index < 0.5) return aHero;
  if (index < 1.5) return aGlobe;
  if (index < 2.5) return aLattice;
  if (index < 3.5) return aWave;
  return aFocus;
}

void main() {
  float morph = clamp(uMorph, 0.0, 4.0);
  float i0 = floor(morph);
  float f = fract(morph);
  f = f * f * (3.0 - 2.0 * f);
  vec3 pos = mix(formationAt(i0), formationAt(min(i0 + 1.0, 4.0)), f);

  float t = uTime * (0.18 + aSeed * 0.22) * uMotion;
  pos.x += sin(t + aSeed * 6.2831) * 0.035;
  pos.y += cos(t * 0.85 + aSeed * 4.1) * 0.03;

  vec2 delta = pos.xy - uPointer * vec2(2.6, 1.7);
  float dist = length(delta);
  float field = exp(-dist * dist * 1.15) * (0.28 + uEnergy * 0.55) * uMotion;
  pos.xy += normalize(delta + vec2(0.0001)) * field * 0.62;

  pos.y += uVelocity * (aSeed - 0.5) * 0.42 * uMotion;
  pos.x += sin(pos.y * 1.8 + uTime) * uVelocity * 0.1 * uMotion;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  float size = uSize * aScale * (1.0 + uEnergy * 0.35);
  gl_PointSize = clamp(size * uPixelRatio * (22.0 / max(0.001, -mvPosition.z)), 1.0, 7.5 * uPixelRatio);
  vSeed = aSeed;
  vDepth = -mvPosition.z;
  vGlow = field;
}
`;

export const particleFragment = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uTime;

varying float vSeed;
varying float vDepth;
varying float vGlow;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  if (d > 0.5) discard;

  float core = smoothstep(0.5, 0.02, d);
  float halo = pow(core, 1.45);
  float iris = 0.5 + 0.5 * sin(vSeed * 14.0 + uTime * 0.35 + d * 9.0);
  vec3 color = mix(uColorA, uColorB, iris);
  color = mix(color, uColorC, clamp(vGlow * 1.4, 0.0, 1.0));

  float alpha = halo * (0.18 + 0.55 * core);
  alpha *= smoothstep(18.0, 4.0, vDepth);
  gl_FragColor = vec4(color, alpha);
}
`;

export const backdropVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const backdropFragment = /* glsl */ `
uniform float uTime;
uniform vec2 uPointer;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uScroll;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  vec2 p = uv - 0.5;
  float glow = exp(-dot(p - uPointer * 0.18, p - uPointer * 0.18) * 3.4);
  float band = 0.5 + 0.5 * sin((uv.y + uScroll * 0.35) * 6.0 + uTime * 0.08);
  vec3 base = vec3(0.027, 0.031, 0.043);
  vec3 wash = mix(uColorA, uColorB, band) * (0.045 + glow * 0.08);
  float grain = hash(uv * vec2(1400.0, 900.0) + uTime) * 0.035;
  float vignette = smoothstep(0.95, 0.28, length(p * vec2(1.15, 1.0)));
  vec3 color = (base + wash + grain) * vignette;
  gl_FragColor = vec4(color, 1.0);
}
`;

export const glassVertex = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

export const glassFragment = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uTime;
varying vec3 vNormal;
varying vec3 vView;

void main() {
  float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 2.4);
  float iris = 0.5 + 0.5 * sin(uTime * 0.4 + vNormal.y * 4.0);
  vec3 color = mix(uColorA, uColorB, iris);
  float alpha = 0.04 + fresnel * 0.55;
  gl_FragColor = vec4(color, alpha);
}
`;
