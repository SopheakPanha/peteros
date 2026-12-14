// Black hole wallpaper shader.
//
// A full-screen fragment shader ray traces light around a non-spinning black hole:
// each pixel's ray is bent by the hole's gravity, so the far side of the accretion disk
// shows up as a halo above and below the shadow, with a thin photon ring at its edge.
// The disk is a few thin, turbulent sheets of gas that orbit faster near the centre,
// with Doppler beaming, gravitational redshift, dust lanes, a soft glow and a lensed starfield.
// Every animated term repeats every uLoop seconds, so the animation loops seamlessly.
//
// The site plays a video of this shader (public/wallpaper/loop-*.mp4) rendered offline at
// 24 fps over one 20 s loop, because ray tracing it live is heavy for laptops and phones.
// CoreScene.tsx can still run it live in the browser.
// Quality is set with the STEPS (ray-march steps) and OCTAVES (noise detail) defines.

export const blackHoleVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const blackHoleFragment = /* glsl */ `
// Black hole wallpaper: ray traced Schwarzschild lensing with a thin, turbulent accretion disk.
// Units: the event horizon radius is 1. Light bends with the photon-orbit acceleration
// a = -1.5 h^2 r / |r|^5 (h = angular momentum of the ray), which reproduces the lensed
// "halo" of the far side of the disk and the thin photon ring around the shadow.

uniform vec2 uRes;        // drawing buffer size in pixels
uniform float uTime;      // seconds, already scaled by the motion setting
uniform vec2 uCenter;     // where the hole sits on screen, 0..1
uniform float uZoom;      // >1 makes the hole bigger
uniform vec2 uLook;       // pointer parallax, -1..1
uniform vec3 uHot;        // inner disk colour
uniform vec3 uWarm;       // middle of the disk
uniform vec3 uDust;       // outer, dusty edge
uniform float uExposure;
uniform float uLoop;      // loop length in seconds: every animated term repeats exactly

varying vec2 vUv;


const float R_IN = 2.6;    // inner edge (just inside the last stable orbit)
const float R_OUT = 19.0;  // outer edge, fades out softly

// ----------------------------------------------------------------- noise
float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash13(i);
  float n100 = hash13(i + vec3(1, 0, 0));
  float n010 = hash13(i + vec3(0, 1, 0));
  float n110 = hash13(i + vec3(1, 1, 0));
  float n001 = hash13(i + vec3(0, 0, 1));
  float n101 = hash13(i + vec3(1, 0, 1));
  float n011 = hash13(i + vec3(0, 1, 1));
  float n111 = hash13(i + vec3(1, 1, 1));
  return mix(mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
             mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y), f.z);
}
float fbm(vec3 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < OCTAVES; i++) {
    s += a * vnoise(p);
    p = p * 2.03 + vec3(1.7, 9.2, 3.1);
    a *= 0.5;
  }
  return s;
}

// --------------------------------------------------------------- disk look
// Gas in polar coordinates. Inner gas orbits faster (Kepler), which winds the noise
// into long streaks; two phases blended in turn keep the streaks from winding forever.
float diskGas(float r, float ang, float t) {
  float omega = 4.6 * pow(r, -1.5);
  float period = uLoop;
  float ph1 = fract(t / period);
  float ph2 = fract(t / period + 0.5);
  float w = abs(ph1 * 2.0 - 1.0);
  float lr = log(r);
  vec3 q1 = vec3(cos(ang + omega * ph1 * period) * 1.4, sin(ang + omega * ph1 * period) * 1.4, lr * 7.0);
  vec3 q2 = vec3(cos(ang + omega * ph2 * period) * 1.4, sin(ang + omega * ph2 * period) * 1.4, lr * 7.0 + 11.3);
  // Anisotropic sampling: stretched along the orbit, tight across it.
  float a = fbm(q1 * vec3(2.2, 2.2, 1.0));
  float b = fbm(q2 * vec3(2.2, 2.2, 1.0));
  // Bright clumps riding the flow: round blobs, so their orbit is easy to see.
  float a1 = ang + omega * ph1 * period;
  float a2 = ang + omega * ph2 * period;
  float c1 = vnoise(vec3(cos(a1) * r, sin(a1) * r, 0.0) * 0.9 + 3.0) * 0.6 + vnoise(vec3(cos(a1) * r, sin(a1) * r, 0.0) * 2.1 + 8.0) * 0.4;
  float c2 = vnoise(vec3(cos(a2) * r, sin(a2) * r, 0.0) * 0.9 + 31.0) * 0.6 + vnoise(vec3(cos(a2) * r, sin(a2) * r, 0.0) * 2.1 + 44.0) * 0.4;
  float clump = mix(c1, c2, w);
  return mix(a, b, w) * (0.55 + 0.9 * smoothstep(0.35, 0.8, clump));
}

float diskDust(float r, float ang, float t) {
  float omega = 3.2 * pow(r, -1.5);
  float ph1 = fract(t / uLoop);
  float ph2 = fract(t / uLoop + 0.5);
  float w = abs(ph1 * 2.0 - 1.0);
  float a1 = ang + omega * ph1 * uLoop;
  float a2 = ang + omega * ph2 * uLoop;
  float d1 = fbm(vec3(cos(a1) * 0.9, sin(a1) * 0.9, log(r) * 3.2) * vec3(1.6, 1.6, 1.0) + 5.0);
  float d2 = fbm(vec3(cos(a2) * 0.9, sin(a2) * 0.9, log(r) * 3.2) * vec3(1.6, 1.6, 1.0) + 17.0);
  return mix(d1, d2, w);
}

// Returns premultiplied colour and opacity for the disk at point p, seen along ray dir.
vec4 shadeDisk(vec3 p, vec3 dir, float layer) {
  float r = length(p.xz);
  if (r < R_IN || r > R_OUT) return vec4(0.0);
  float ang = atan(p.z, p.x);

  float gas = diskGas(r + layer * 0.37, ang + layer * 0.21, uTime);
  float dust = diskDust(r + layer * 0.5, ang, uTime);

  // Thin-disk brightness: hot near the centre, falling off outward.
  float x = r / R_IN;
  float profile = pow(x, -2.2) * (1.0 - 0.75 / sqrt(x));
  profile = max(profile, 0.0);
  float inner = smoothstep(R_IN, R_IN + 0.35, r);
  float outer = 1.0 - smoothstep(R_OUT * 0.4, R_OUT, r);

  // Streaky filaments plus darker dust lanes.
  float streaks = smoothstep(0.25, 0.85, gas);
  float lanes = smoothstep(0.35, 0.75, dust);
  float density = (0.45 + 0.9 * streaks) * mix(1.0, 0.45, lanes * smoothstep(R_IN + 1.5, R_IN + 5.0, r));

  // Doppler beaming: the side moving toward the camera is brighter (kept gentle).
  vec3 vdir = normalize(vec3(-p.z, 0.0, p.x));
  float v = clamp(sqrt(0.5 / max(r - 1.0, 0.2)), 0.0, 0.7);
  float cosT = dot(vdir, -dir);
  float g = sqrt(1.0 - v * v) / (1.0 - v * cosT);
  float beam = pow(g, 1.6);
  // Gravitational redshift dims the inner edge a little.
  float grav = sqrt(max(1.0 - 1.0 / r, 0.0));

  float heat = clamp(profile * 1.6, 0.0, 1.0);
  vec3 col = mix(uDust, uWarm, smoothstep(0.02, 0.35, heat));
  col = mix(col, uHot, smoothstep(0.35, 0.95, heat));
  // Approaching side looks slightly bluer/whiter, receding side redder.
  col *= mix(vec3(1.08, 0.86, 0.68), vec3(0.96, 1.0, 1.08), smoothstep(0.7, 1.4, g));

  float intensity = (0.22 + profile * 6.5) * density * beam * grav;
  float alpha = clamp((0.55 + 0.45 * streaks) * inner * outer * (0.75 + 0.25 * heat), 0.0, 0.98);
  // Dust lanes absorb more than they glow: dark, opaque brown streaks.
  alpha = mix(alpha, min(alpha * 1.25, 0.98), lanes);
  intensity *= mix(1.0, 0.35, lanes * smoothstep(R_IN + 2.0, R_IN + 6.0, r));
  // Outer layers of the flared disk are thinner and dimmer.
  float lw = 1.0 - 0.45 * abs(layer);
  return vec4(col * intensity * inner * outer * lw, alpha * lw);
}

// Soft emission glow around the disk plane (a thin, hot haze).
float hazeProfile(float r) {
  if (r < R_IN * 0.9) return 0.0;
  float x = r / R_IN;
  return pow(x, -2.4) * (1.0 - smoothstep(R_OUT * 0.25, R_OUT * 0.8, r));
}

// ---------------------------------------------------------------- stars
vec3 starLayer(vec3 d, float scale, float density) {
  vec3 p = d * scale;
  vec3 id = floor(p);
  vec3 f = fract(p) - 0.5;
  float h = hash13(id);
  if (h > density) return vec3(0.0);
  vec3 offs = vec3(hash13(id + 1.3), hash13(id + 7.1), hash13(id + 3.7)) - 0.5;
  float dist = length(f - offs * 0.7);
  float size = 0.03 + 0.06 * hash13(id + 9.9);
  float b = smoothstep(size, 0.0, dist);
  float temp = hash13(id + 4.2);
  vec3 tint = mix(vec3(1.0, 0.78, 0.6), vec3(0.75, 0.85, 1.0), temp);
  float tw = 0.75 + 0.25 * sin(6.2831853 * uTime / uLoop * (1.0 + floor(h * 5.0)) + h * 50.0);
  return tint * b * b * (0.4 + 2.2 * hash13(id + 2.2)) * tw;
}

vec3 background(vec3 d) {
  vec3 col = vec3(0.0);
  col += starLayer(d, 70.0, 0.16);
  col += starLayer(d, 160.0, 0.12) * 0.8;
  col += starLayer(d, 30.0, 0.04) * 1.8;
  // Very faint, warm-and-cool interstellar haze so the void is not flat black.
  float neb = fbm(d * 2.2 + 3.0);
  float neb2 = fbm(d * 5.0 - 7.0);
  col += vec3(0.03, 0.022, 0.02) * smoothstep(0.55, 0.9, neb) * 0.25;
  col += vec3(0.012, 0.016, 0.026) * smoothstep(0.6, 0.95, neb2) * 0.25;
  return col;
}

// ------------------------------------------------------------- tonemap
vec3 aces(vec3 x) {
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec2 frag = vUv * uRes;
  vec2 uv = (frag - uCenter * uRes) / uRes.y;   // hole at uCenter, y in [-.5,.5]

  // Camera: slightly above the disk plane, looking at the hole.
  float elev = radians(5.5) + uLook.y * 0.025;
  float yaw = uLook.x * 0.06;
  float dist = 26.0;
  vec3 ro = dist * vec3(sin(yaw) * cos(elev), sin(elev), -cos(yaw) * cos(elev));
  vec3 fw = normalize(-ro);
  vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
  vec3 up = cross(fw, rt);
  // Slight roll, like the reference composition.
  float roll = radians(8.0);
  vec3 rt2 = rt * cos(roll) + up * sin(roll);
  vec3 up2 = up * cos(roll) - rt * sin(roll);
  float fov = 0.62 / uZoom;
  vec3 rd = normalize(fw + (uv.x * rt2 + uv.y * up2) * fov);

  vec3 pos = ro;
  vec3 vel = rd;
  vec3 hvec = cross(pos, vel);
  float h2 = dot(hvec, hvec);

  vec3 col = vec3(0.0);
  float trans = 1.0;     // how much light still gets through
  bool captured = false;
  float minR = 1e9;

  for (int i = 0; i < STEPS; i++) {
    float r = length(pos);
    minR = min(minR, r);
    if (r < 1.0) { captured = true; break; }
    if (r > 40.0 && dot(pos, vel) > 0.0) break;

    float dt = clamp(0.09 * r, 0.03, 1.6);
    if (r > 18.0) dt = clamp(0.25 * (r - 16.0), 0.5, 4.0);
    vec3 prev = pos;
    vec3 acc = -1.5 * h2 * pos / pow(r, 5.0);
    vel += acc * dt;
    pos += vel * dt;

    // Disk crossings: three thin sheets make a flared disk with some depth.
    for (int k = -2; k <= 2; k++) {
      float layer = float(k) * 0.5;
      float rr = length(pos.xz);
      float off = layer * (0.34 + 0.012 * rr);
      float a0 = prev.y - off, a1 = pos.y - off;
      if (a0 * a1 < 0.0) {
        float t = a0 / (a0 - a1);
        vec3 hit = mix(prev, pos, t);
        vec4 d = shadeDisk(hit, normalize(vel), layer);
        float wgt = k == 0 ? 1.0 : ((k == 1 || k == -1) ? 0.6 : 0.35);
        col += trans * d.rgb * wgt;
        trans *= 1.0 - d.a * wgt;
      }
    }
    if (trans < 0.02) break;

    // Glowing haze hugging the disk plane.
    float rxz = length(pos.xz);
    if (abs(pos.y) < 1.6 && rxz > R_IN * 0.9) {
      float puff = 0.55 + 0.9 * vnoise(vec3(pos.x * 0.7, pos.y * 2.0, pos.z * 0.7) + vec3(cos(6.2831853 * uTime / uLoop), sin(6.2831853 * uTime / uLoop), 0.0) * 0.9);
      float hz = hazeProfile(rxz) * exp(-pos.y * pos.y * 5.0) * puff;
      col += trans * mix(uWarm, uHot, 0.3) * hz * dt * 0.09;
    }
  }

  if (!captured && trans > 0.02) {
    col += trans * background(normalize(vel));
  }

  // Thin photon ring right at the edge of the shadow.
  if (!captured) {
    float ring = exp(-pow((minR - 1.52) * 14.0, 2.0));
    col += uHot * ring * 0.07 * trans * trans;
  }

  col *= uExposure;
  // Slight desaturation keeps the highlights creamy instead of neon.
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, vec3(lum), 0.18);
  col = aces(col);
  col = pow(col, vec3(1.0 / 2.2));
  // Dither to avoid banding in the dark gradients.
  col += (hash13(vec3(frag, uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;
