import fragmentSource from './jelly.frag?raw';
import vertexSource from './jelly.vert?raw';

/** A chapter as the jelly sees it: a picture, and where it is on screen in CSS pixels. */
export interface Backdrop {
  picture: WebGLTexture;
  top: number;
  height: number;
}

export interface JellyFrame {
  upper: Backdrop;
  lower: Backdrop;
  edge: number;
  dripLength: number;
  dripWaves: number;
  x: number;
  y: number;
  radius: number;
  time: number;
  shapeFrom: number;
  shapeTo: number;
  morph: number;
  roll: number;
  squash: number;
  ripple: number;
  grow: number;
  density: number;
  lean: [number, number];
  tilt: [number, number];
  droplet: [x: number, y: number, radius: number];
  color: number[];
}

export type JellyRenderer = ReturnType<typeof createRenderer>;

const slowFrameMs = 22;
const slowFramesAllowed = 40;
const lowestQuality = 0.6;

const nextFrame = () => new Promise(requestAnimationFrame);

/** The first visit can take seconds to prepare the shader, so wait without freezing the page. */
async function buildProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  const sources = [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const;
  for (const [type, source] of sources) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);

  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  if (parallel) {
    while (!gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) await nextFrame();
  }
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;

  for (const shader of gl.getAttachedShaders(program) ?? []) {
    console.error(gl.getShaderInfoLog(shader));
  }
  return null;
}

/** Resolves to null when WebGL is missing. The page still reads fine without the jelly. */
export async function loadJellyRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
  const program = gl && (await buildProgram(gl));
  return gl && program ? createRenderer(canvas, gl, program) : null;
}

function createRenderer(
  canvas: HTMLCanvasElement,
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
) {
  gl.useProgram(program);

  // One triangle that covers the whole screen.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, 'corner');
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const locations = new Map<string, WebGLUniformLocation | null>();
  const uniform = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name)!;
  };
  const setNumber = (name: string, value: number) => gl.uniform1f(uniform(name), value);

  canvas.addEventListener('webglcontextlost', () => canvas.remove());

  let width = 1;
  let height = 1;
  let quality = Math.min(window.devicePixelRatio, 1.5);
  let slowFrames = 0;
  let lastFrameAt = 0;

  function resize(pageWidth: number, pageHeight: number) {
    width = pageWidth;
    height = pageHeight;
    canvas.width = Math.round(width * quality);
    canvas.height = Math.round(height * quality);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  /** On slow machines, draw fewer pixels instead of dropping frames. */
  function adjustQuality() {
    const now = performance.now();
    const elapsed = now - lastFrameAt;
    lastFrameAt = now;
    const isSlow = elapsed > slowFrameMs && elapsed < 200;
    slowFrames = isSlow ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames <= slowFramesAllowed || quality <= lowestQuality) return;
    quality = Math.max(lowestQuality, quality * 0.8);
    slowFrames = 0;
    resize(width, height);
  }

  function uploadPicture(source: HTMLCanvasElement, existing?: WebGLTexture) {
    const picture = existing ?? gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return picture;
  }

  function draw(frame: JellyFrame) {
    adjustQuality();
    const { upper, lower } = frame;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, upper.picture);
    gl.uniform1i(uniform('uUpperPicture'), 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, lower.picture);
    gl.uniform1i(uniform('uLowerPicture'), 1);
    gl.uniform4f(uniform('uPictureSpan'), upper.top, upper.height, lower.top, lower.height);

    gl.uniform2f(uniform('uPageSize'), width, height);
    setNumber('uPixelScale', canvas.height / height);
    setNumber('uEdge', frame.edge);
    setNumber('uDripLength', frame.dripLength);
    setNumber('uDripWaves', frame.dripWaves);

    gl.uniform2f(uniform('uCenter'), frame.x, frame.y);
    setNumber('uRadius', frame.radius);
    setNumber('uTime', frame.time);
    gl.uniform1i(uniform('uShapeFrom'), frame.shapeFrom);
    gl.uniform1i(uniform('uShapeTo'), frame.shapeTo);
    setNumber('uMorph', frame.morph);
    setNumber('uRoll', frame.roll);
    setNumber('uSquash', frame.squash);
    setNumber('uRipple', frame.ripple);
    setNumber('uGrow', Math.max(frame.grow, 0.001));
    setNumber('uDensity', frame.density);
    gl.uniform2fv(uniform('uLean'), frame.lean);
    gl.uniform2fv(uniform('uTilt'), frame.tilt);
    gl.uniform3fv(uniform('uDroplet'), frame.droplet);
    gl.uniform3fv(uniform('uColor'), frame.color);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return { resize, uploadPicture, draw };
}
