/** Seconds between pulses. The circle and the water share it. */
export const beat = 3.4;

const vertex = `
attribute vec2 at;
varying vec2 uv;
void main() {
  uv = vec2(at.x, 1.0 - at.y);
  gl_Position = vec4(at * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D picture;
uniform float shape;   // width / height of the frame
uniform float visible; // how much of the tall picture the frame shows
uniform float time;
uniform float amount;  // 0 is the plain picture, 1 is the full effect
uniform float waves;

float noise(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 p = (uv - 0.5) * vec2(shape, 1.0);
  float far = length(p);
  float height = 0.0;
  // Each beat sends out one ripple, which fades as it travels. Two are in view at a time.
  for (int i = 0; i < 2; i++) {
    float age = fract(time / ${beat.toFixed(1)} * 0.5 + float(i) * 0.5);
    float front = 0.08 + age * 1.15;
    float spread = (far - front) / 0.11;
    height += sin((far - front) * 48.0) * exp(-spread * spread) * (1.0 - age);
  }
  height *= waves * amount;
  vec2 bent = uv + (p / max(far, 0.001)) * height * 0.02 / vec2(shape, 1.0);
  vec3 color = texture2D(picture, clamp(bent, 0.0, 1.0) * vec2(1.0, visible)).rgb;

  float gray = dot(color, vec3(0.299, 0.587, 0.114));
  gray = (gray - 0.5) * 1.12 + 0.5;
  gray *= 0.3 + 0.3 * smoothstep(0.0, 0.7, far); // darker behind the circle
  gray += height * 0.1;                           // light on the crests
  gray += (noise(floor(gl_FragCoord.xy / 1.5) + floor(time * 12.0)) - 0.5) * 0.16;
  gl_FragColor = vec4(mix(color, vec3(gray), amount), 1.0);
}`;

export type Water = { draw(time: number, amount: number, waves: boolean): void };

/** Draws a picture as grainy black and white water. Returns nothing if the browser can't. */
export function createWater(canvas: HTMLCanvasElement, picture: HTMLImageElement): Water | null {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(program, "at"));
  gl.vertexAttribPointer(gl.getAttribLocation(program, "at"), 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const [shape, visible, time, amount, waves] = ["shape", "visible", "time", "amount", "waves"].map(at);

  return {
    draw(now, strength, moving) {
      const scale = Math.min(devicePixelRatio, 1.5);
      const width = Math.round(canvas.clientWidth * scale);
      const height = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform1f(shape, width / height);
      gl.uniform1f(visible, (height / width) * (picture.naturalWidth / picture.naturalHeight));
      gl.uniform1f(time, now);
      gl.uniform1f(amount, strength);
      gl.uniform1f(waves, moving ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
