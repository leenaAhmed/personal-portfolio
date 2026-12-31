#version 300 es
precision highp float;

// Draws one piece of jelly on a transparent, full-screen canvas.
// "Jelly units": (0, 0) is the middle of the jelly, 1 is its radius, y points up.

out vec4 outColor;

// Page, in CSS pixels with y pointing down
uniform vec2 uPageSize;
uniform float uPixelScale;
uniform sampler2D uUpperPicture, uLowerPicture;  // the two chapters on screen
uniform vec4 uPictureSpan;                       // upper top, upper height, lower top, lower height
uniform float uEdge, uDripLength, uDripWaves;    // where one chapter drips onto the next

// Jelly
uniform vec2 uCenter;
uniform float uRadius, uTime, uRoll, uSquash, uRipple, uGrow, uDensity;
uniform int uShapeFrom, uShapeTo;
uniform float uMorph;
uniform vec2 uLean, uTilt;
uniform vec3 uDroplet;                           // xy, radius
uniform vec3 uColor;

// ---------- helpers ----------

mat2 rotate(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float smoothUnion(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}

// Gives a flat outline some thickness, with rounded edges.
float thicken(float outline, float z, float halfDepth, float rounding) {
  vec2 w = vec2(outline + rounding, abs(z) - halfDepth + rounding);
  return min(max(w.x, w.y), 0.) + length(max(w, 0.)) - rounding;
}

// ---------- flat outlines ----------

float heartOutline(vec2 p) {
  p = p / 1.5 + vec2(0., .56);
  p.x = abs(p.x);
  if (p.x + p.y > 1.) return (length(p - vec2(.25, .75)) - .35355) * 1.5;
  vec2 a = p - vec2(0., 1.), b = p - .5 * max(p.x + p.y, 0.);
  return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y) * 1.5;
}

float starOutline(vec2 p) {
  const vec2 k1 = vec2(.809017, -.587785), k2 = vec2(-.809017, -.587785);
  p.x = abs(p.x);
  p -= 2. * max(dot(k1, p), 0.) * k1;
  p -= 2. * max(dot(k2, p), 0.) * k2;
  p.x = abs(p.x);
  p.y -= 1.02;
  vec2 ba = .52 * vec2(-k1.y, k1.x) - vec2(0., 1.);
  float h = clamp(dot(p, ba) / dot(ba, ba), 0., 1.02);
  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}

float leafOutline(vec2 p, vec2 base, vec2 tip, float width) {
  float r = .5 * length(tip - base), d = .5 * (r * r - width * width) / width;
  vec2 along = (tip - base) / (2. * r), c = p - .5 * (base + tip);
  vec2 q = abs(vec2(along.y * c.x - along.x * c.y, dot(along, c)));
  vec3 h = r * q.x < d * (q.y - r) ? vec3(0., r, 0.) : vec3(-d, 0., d + width);
  return length(q - h.xy) - h.z;
}

// ---------- shapes, numbered as in shapes.ts ----------

float blob(vec3 p) { return length(p) - .86; }

float donut(vec3 p) {
  p.yz *= rotate(.55);
  return length(vec2(length(p.xy) - .64, p.z)) - .34;
}

float heart(vec3 p) { return thicken(heartOutline(p.xy * 1.14) / 1.14 - .1, p.z, .42, .3); }

float star(vec3 p) { return thicken(starOutline(p.xy) - .1, p.z, .36, .22); }

float dumbbell(vec3 p) {
  p.xy *= rotate(-.42);
  float bar = length(vec3(max(abs(p.x) - .6, 0.), p.yz)) - .17;
  float plates = thicken(length(p.yz) - .66, abs(p.x) - .72, .24, .17);
  return smoothUnion(bar, plates, .22);
}

float cube(vec3 p) {
  p.xz *= rotate(.6);
  p.yz *= rotate(.45);
  vec3 q = abs(p) - .42;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - .22;
}

float sprout(vec3 p) {
  float stem = length(vec3(p.x, p.y - clamp(p.y, -.9, -.2), p.z)) - .13;
  vec3 left = p, right = p;
  left.xz *= rotate(.3);
  right.xz *= rotate(-.3);
  float bigLeaf = thicken(leafOutline(right.xy, vec2(.06, -.22), vec2(.92, .84), .34) - .1, right.z, .27, .2);
  float smallLeaf = thicken(leafOutline(left.xy, vec2(-.06, -.26), vec2(-.96, .5), .29) - .1, left.z, .27, .2);
  return smoothUnion(stem, min(bigLeaf, smallLeaf), .2);
}

float cup(vec3 p) {
  p.yz *= rotate(-.5);
  p.x += .16;
  vec2 wall = vec2(length(p.xz) - .5, abs(p.y) - .5);
  float body = length(max(wall, 0.)) + min(max(wall.x, wall.y), 0.) - .16;
  float hollow = max(length(p.xz) - .46, -.36 - p.y);
  float mug = -smoothUnion(-body, hollow, .12);
  float handle = length(vec2(length(p.xy - vec2(.68, 0.)) - .3, p.z)) - .11;
  handle = max(handle, .56 - length(p.xz));   // keep the handle out of the cup
  return smoothUnion(mug, handle, .1);
}

float arrow(vec3 p) {
  p.xy *= rotate(-.42);
  float shaft = length(vec3(p.x - clamp(p.x, -.8, .6), p.yz)) - .11;
  float tip = max(.42 - p.x, abs(p.y) * .84 + (p.x - 1.) * .54) - .06;
  float side = abs(p.y);
  float feathers = max((abs(p.x + .72 + side * .8) - .2) * .78, side - .34) - .05;
  float d = smoothUnion(shaft, thicken(tip, p.z, .24, .1), .1);
  return smoothUnion(d, thicken(feathers, p.z, .16, .08), .1);
}

float yarn(vec3 p) {
  // Strands run around one axis, and a raised band of them crosses over.
  vec3 q = p + vec3(.08, .06, 0.);
  float r = length(q), low = dot(q, vec3(.42, .91, 0.)) / r, high = dot(q, vec3(.74, -.5, .45)) / r;
  float raised = smoothstep(.46, .38, abs(high));
  // Strands flatten where the two directions meet, and away from the ball.
  float strands = .05 * abs(2. * raised - 1.) * clamp(5. - 5. * r, 0., 1.);
  float ball = r - mix(.71, .77, raised) - strands * abs(cos(mix(low, high, step(.5, raised)) * 14.));

  // The crochet hook goes through the ball, and has a notch near its tip.
  vec2 h = p.xy * mat2(.68, .73, -.73, .68);
  float along = h.x - clamp(h.x, -1.2, 1.2);
  float hook = length(vec3(along, h.y, p.z)) - .09 - .05 * smoothstep(.85, 1.15, h.x);
  hook = max(hook, .1 - length(h - vec2(1.04, -.15)));
  return min(ball * .75, hook);
}

float shape(int number, vec3 p) {
  if (number == 0) return blob(p);
  if (number == 1) return donut(p);
  if (number == 2) return heart(p);
  if (number == 3) return star(p);
  if (number == 4) return dumbbell(p);
  if (number == 5) return cube(p);
  if (number == 6) return sprout(p);
  if (number == 7) return cup(p);
  if (number == 8) return arrow(p);
  return yarn(p);
}

// Distance from p to the surface: negative inside the jelly.
float jelly(vec3 p) {
  vec3 q = p;
  q.xy -= uLean * .12;
  q.x *= 1. + uSquash * .5;
  q.y *= 1. - uSquash * .5;
  q.xy *= rotate(uRoll);
  q.xz *= rotate(uTilt.x);
  q.yz *= rotate(uTilt.y);
  q /= uGrow;

  float d = mix(shape(uShapeFrom, q), shape(uShapeTo, q), uMorph);
  d += .022 * sin(q.x * 3.1 + uTime * 1.3) * sin(q.y * 3.7 - uTime) * sin(q.z * 2.9 + uTime * .8);
  d += uRipple * .07 * sin(length(q.xy) * 7. - uTime * 9.);
  d *= uGrow;

  float droplet = length(p - vec3(uDroplet.xy, .1)) - uDroplet.z;
  return smoothUnion(d, droplet, .42) * .82;
}

// A loop, not four separate calls: graphics cards then prepare this shader much faster.
vec3 surfaceNormal(vec3 p) {
  vec3 n = vec3(0.);
  for (int i = min(uShapeFrom, 0); i < 4; i++) {
    vec3 e = .5773 * (2. * vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) - 1.);
    n += e * jelly(p + .004 * e);
  }
  return normalize(n);
}

// ---------- what is behind the jelly ----------

// Keep the same as dripDepth in drip.ts.
float dripDepth(float wave) {
  float drop = pow(.5 + .5 * sin(wave * 6.2831853), 2.);
  return drop * (.55 + .45 * sin(wave * 2.4 + .8));
}

vec3 pageBehind(vec2 u) {
  vec2 px = uCenter + vec2(u.x, -u.y) * uRadius;
  float x = px.x / uPageSize.x;
  float edge = uEdge + uDripLength * dripDepth(x * uDripWaves);
  if (px.y < edge) return texture(uUpperPicture, vec2(x, (px.y - uPictureSpan.x) / uPictureSpan.y)).rgb;
  return texture(uLowerPicture, vec2(x, (px.y - uPictureSpan.z) / uPictureSpan.w)).rgb;
}

// A rectangular studio light, seen in a reflection.
float softbox(vec3 ray, vec3 direction, vec2 size) {
  vec3 x = normalize(cross(vec3(0., 1., 0.), direction)), y = cross(direction, x);
  vec2 q = abs(vec2(dot(ray, x), dot(ray, y))) - size;
  return smoothstep(.07, -.03, max(q.x, q.y)) * step(0., dot(ray, direction));
}

vec3 shade(vec3 p, vec3 ray) {
  vec3 n = surfaceNormal(p);
  float rim = pow(1. - clamp(dot(n, -ray), 0., 1.), 3.);

  // Walk through the inside to find its thickness and where the light comes out.
  vec3 inside = refract(ray, n, 1. / 1.32), q = p + inside * .05;
  float thickness = .05;
  for (int i = 0; i < 18; i++) {
    float d = -jelly(q);
    if (d < .004) break;
    d = max(d, .02);
    q += inside * d;
    thickness += d;
  }

  // Red, green and blue bend by slightly different amounts.
  vec2 bent = q.xy + inside.xy * .55, split = inside.xy * .035;
  vec3 behind = vec3(pageBehind(bent - split).r, pageBehind(bent).g, pageBehind(bent + split).b);

  vec3 color = behind * exp(-(1.03 - uColor) * .8 * thickness);
  color = mix(color, uColor, .14 + uDensity + .2 * (1. - exp(-thickness * .9)));
  color += uColor * .3 * pow(clamp(.5 - .5 * n.y, 0., 1.), 2.) * (1. - rim);
  color *= .96 + .2 * n.y;
  color = mix(color, mix(uColor, vec3(1.), .55), rim * .6);

  vec3 mirrored = reflect(ray, n);
  float shine = softbox(mirrored, normalize(vec3(-.55, .75, .5)), vec2(.3, .2))
              + .45 * softbox(mirrored, normalize(vec3(.8, .25, .45)), vec2(.07, .34))
              + .22 * softbox(mirrored, normalize(vec3(.1, -.9, .35)), vec2(.45, .07));
  return clamp(mix(color, vec3(1.), clamp(shine, 0., 1.) * .86), 0., 1.);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uPageSize.y * uPixelScale - gl_FragCoord.y) / uPixelScale;
  vec2 u = (px - uCenter) / uRadius;
  u.y = -u.y;

  outColor = vec4(0.);
  bool nearJelly = length(u) < 1.85 || length(u - uDroplet.xy) < uDroplet.z + .7;
  if (!nearJelly) return;

  // March a ray towards the jelly, remembering the closest miss to smooth the outline.
  vec3 eye = vec3(0., 0., 6.), ray = normalize(vec3(u, -6.));
  float t = 4.3, closest = 1e3, closestT = t;
  bool hit = false;
  for (int i = 0; i < 56; i++) {
    float d = jelly(eye + ray * t);
    if (d < closest) { closest = d; closestT = t; }
    if (d < .002) { hit = true; break; }
    t += d;
    if (t > 7.7) break;
  }
  float onePixel = 1.5 / (uRadius * uPixelScale);
  float coverage = hit ? 1. : clamp(1. - closest / onePixel, 0., 1.);

  float shadowDistance = jelly(vec3(u + vec2(-.16, .24), 0.));
  float shadow = .3 * (1. - smoothstep(-.12, .3, shadowDistance));
  outColor = vec4(uColor * uColor * .3 * shadow, shadow);

  if (coverage > 0.) outColor = mix(outColor, vec4(shade(eye + ray * closestT, ray), 1.), coverage);
}
