/**
 * A small GPU fluid simulation (WebGL2) for the smoke cursor: velocity and dye fields advected
 * on the GPU, with vorticity for the curling, ink-in-water look. Based on the classic
 * "stable fluids" steps: curl → vorticity → divergence → pressure (Jacobi) → subtract gradient →
 * advect. Returns null when the browser can't render to half-float textures.
 */

const SIM_RES = 128
const DYE_RES = 720
const MOBILE_SIM_RES = 96
const MOBILE_DYE_RES = 512
const PRESSURE_ITERATIONS = 20
const CURL = 28
const PRESSURE = 0.8
const VELOCITY_DISSIPATION = 0.25
const DYE_DISSIPATION = 1.6
const SPLAT_RADIUS = 0.16

const baseVertex = `#version 300 es
precision highp float;
in vec2 aPosition;
out vec2 vUv, vL, vR, vT, vB;
uniform vec2 texelSize;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

const head = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv, vL, vR, vT, vB;
out vec4 fragColor;
`

const shaders = {
  clear: `${head}
uniform sampler2D uTexture; uniform float value;
void main () { fragColor = value * texture(uTexture, vUv); }`,

  display: `${head}
uniform sampler2D uTexture;
void main () {
  vec3 c = min(texture(uTexture, vUv).rgb, vec3(1.0));
  float a = max(c.r, max(c.g, c.b));
  fragColor = vec4(c, a);
}`,

  splat: `${head}
uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
void main () {
  vec2 p = vUv - point;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  fragColor = vec4(texture(uTarget, vUv).xyz + splat, 1.0);
}`,

  advection: `${head}
uniform sampler2D uVelocity, uSource; uniform vec2 texelSize; uniform float dt, dissipation;
void main () {
  vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * texelSize;
  fragColor = texture(uSource, coord) / (1.0 + dissipation * dt);
}`,

  divergence: `${head}
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).x, R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y, B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) L = -C.x;
  if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y;
  if (vB.y < 0.0) B = -C.y;
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,

  curl: `${head}
uniform sampler2D uVelocity;
void main () {
  float L = texture(uVelocity, vL).y, R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x, B = texture(uVelocity, vB).x;
  fragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`,

  vorticity: `${head}
uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
void main () {
  float L = texture(uCurl, vL).x, R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x, B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curl * C;
  force.y *= -1.0;
  vec2 v = texture(uVelocity, vUv).xy + force * dt;
  fragColor = vec4(clamp(v, -1000.0, 1000.0), 0.0, 1.0);
}`,

  pressure: `${head}
uniform sampler2D uPressure, uDivergence;
void main () {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  float d = texture(uDivergence, vUv).x;
  fragColor = vec4((L + R + B + T - d) * 0.25, 0.0, 0.0, 1.0);
}`,

  gradient: `${head}
uniform sampler2D uPressure, uVelocity;
void main () {
  float L = texture(uPressure, vL).x, R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x, B = texture(uPressure, vB).x;
  vec2 v = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  fragColor = vec4(v, 0.0, 1.0);
}`,
}

export function createFluid(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, depth: false, stencil: false, antialias: false, premultipliedAlpha: true })
  if (!gl || (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))) return null

  const compile = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const vs = compile(gl.VERTEX_SHADER, baseVertex)
  const programs = {}
  for (const [name, src] of Object.entries(shaders)) {
    const p = gl.createProgram()
    gl.attachShader(p, vs)
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, src))
    gl.bindAttribLocation(p, 0, 'aPosition')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    const u = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const name = gl.getActiveUniform(p, i).name
      u[name] = gl.getUniformLocation(p, name)
    }
    programs[name] = { p, u }
  }
  const program = (name) => {
    gl.useProgram(programs[name].p)
    return programs[name].u
  }

  // one full-screen quad
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  gl.enableVertexAttribArray(0)

  const blit = (target) => {
    if (target) {
      gl.viewport(0, 0, target.w, target.h)
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo)
    } else {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0)
  }

  const target = (w, h, internal, format) => {
    gl.activeTexture(gl.TEXTURE0)
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.HALF_FLOAT, null)
    const fbo = gl.createFramebuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    gl.viewport(0, 0, w, h)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    return {
      w, h, tex, fbo,
      attach(id) {
        gl.activeTexture(gl.TEXTURE0 + id)
        gl.bindTexture(gl.TEXTURE_2D, tex)
        return id
      },
      free() {
        gl.deleteTexture(tex)
        gl.deleteFramebuffer(fbo)
      },
    }
  }
  const pair = (w, h, internal, format) => {
    let a = target(w, h, internal, format)
    let b = target(w, h, internal, format)
    return {
      w, h,
      get read() { return a },
      get write() { return b },
      swap() { [a, b] = [b, a] },
      free() { a.free(); b.free() },
    }
  }
  const resolution = (res) => {
    const aspect = gl.drawingBufferWidth / gl.drawingBufferHeight
    const lo = Math.round(res)
    const hi = Math.round(res * (aspect < 1 ? 1 / aspect : aspect))
    return aspect > 1 ? [hi, lo] : [lo, hi]
  }

  let velocity, dye, pressure, divergence, curl
  const build = () => {
    ;[velocity, dye, pressure, divergence, curl].forEach((t) => t?.free())
    const mobile = window.innerWidth < 768
    const [sw, sh] = resolution(mobile ? MOBILE_SIM_RES : SIM_RES)
    const [dw, dh] = resolution(mobile ? MOBILE_DYE_RES : DYE_RES)
    velocity = pair(sw, sh, gl.RG16F, gl.RG)
    dye = pair(dw, dh, gl.RGBA16F, gl.RGBA)
    pressure = pair(sw, sh, gl.R16F, gl.RED)
    divergence = target(sw, sh, gl.R16F, gl.RED)
    curl = target(sw, sh, gl.R16F, gl.RED)
  }

  const resize = () => {
    const w = Math.round(window.innerWidth)
    const h = Math.round(window.innerHeight)
    if (canvas.width === w && canvas.height === h && velocity) return
    canvas.width = w
    canvas.height = h
    build()
  }
  resize()

  const aspect = () => canvas.width / canvas.height

  /** Push smoke at (x, y) in 0..1 (y up) with a velocity and an RGB colour. */
  const splat = (x, y, dx, dy, color) => {
    gl.disable(gl.BLEND)
    const u = program('splat')
    gl.uniform1f(u.aspectRatio, aspect())
    gl.uniform2f(u.point, x, y)
    gl.uniform1f(u.radius, (SPLAT_RADIUS / 100) * (aspect() > 1 ? aspect() : 1))
    gl.uniform1i(u.uTarget, velocity.read.attach(0))
    gl.uniform3f(u.color, dx, dy, 0)
    blit(velocity.write)
    velocity.swap()
    gl.uniform1i(u.uTarget, dye.read.attach(0))
    gl.uniform3f(u.color, color[0], color[1], color[2])
    blit(dye.write)
    dye.swap()
  }

  const step = (dt) => {
    gl.disable(gl.BLEND)
    const tx = 1 / velocity.w
    const ty = 1 / velocity.h
    let u

    u = program('curl')
    gl.uniform2f(u.texelSize, tx, ty)
    gl.uniform1i(u.uVelocity, velocity.read.attach(0))
    blit(curl)

    u = program('vorticity')
    gl.uniform2f(u.texelSize, tx, ty)
    gl.uniform1i(u.uVelocity, velocity.read.attach(0))
    gl.uniform1i(u.uCurl, curl.attach(1))
    gl.uniform1f(u.curl, CURL)
    gl.uniform1f(u.dt, dt)
    blit(velocity.write)
    velocity.swap()

    u = program('divergence')
    gl.uniform2f(u.texelSize, tx, ty)
    gl.uniform1i(u.uVelocity, velocity.read.attach(0))
    blit(divergence)

    u = program('clear')
    gl.uniform1i(u.uTexture, pressure.read.attach(0))
    gl.uniform1f(u.value, PRESSURE)
    blit(pressure.write)
    pressure.swap()

    u = program('pressure')
    gl.uniform2f(u.texelSize, tx, ty)
    gl.uniform1i(u.uDivergence, divergence.attach(0))
    for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
      gl.uniform1i(u.uPressure, pressure.read.attach(1))
      blit(pressure.write)
      pressure.swap()
    }

    u = program('gradient')
    gl.uniform2f(u.texelSize, tx, ty)
    gl.uniform1i(u.uPressure, pressure.read.attach(0))
    gl.uniform1i(u.uVelocity, velocity.read.attach(1))
    blit(velocity.write)
    velocity.swap()

    u = program('advection')
    gl.uniform2f(u.texelSize, tx, ty)
    gl.uniform1f(u.dt, dt)
    gl.uniform1i(u.uVelocity, velocity.read.attach(0))
    gl.uniform1i(u.uSource, velocity.read.attach(0))
    gl.uniform1f(u.dissipation, VELOCITY_DISSIPATION)
    blit(velocity.write)
    velocity.swap()

    gl.uniform1i(u.uVelocity, velocity.read.attach(0))
    gl.uniform1i(u.uSource, dye.read.attach(1))
    gl.uniform1f(u.dissipation, DYE_DISSIPATION)
    blit(dye.write)
    dye.swap()

    u = program('display')
    gl.uniform1i(u.uTexture, dye.read.attach(0))
    blit(null)
  }

  const clear = () => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
  }

  return { splat, step, resize, clear, aspect }
}
