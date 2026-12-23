/**
 * The Earth behind the sandbox, drawn with WebGL2 and no library.
 *
 * What is drawn is what was computed: the day's path from the trajectory, lit or in shadow by the same test the battery
 * uses; the ground the camera can picture in daylight, from the coverage map; the Sun where it stands at that moment.
 * The camera is fixed to the Earth, so places hold still while the Sun and the spacecraft go round.
 *
 * Lengths are Earth radii. Axes turn with the Earth: x through longitude 0, z through the north pole.
 */
import { DEG, EARTH_RADIUS_KM, EARTH_ROTATION_RAD_S, LIMITS } from './constants.ts'
import { cameraReach, daylightReach, REACH_EDGE, REACH_HEIGHT, REACH_WIDTH } from './coverage.ts'
import type { MissionResult, Place } from './mission.ts'
import { groundAngleForElevation, groundDirection, isSunlit, positionAt, type Vec3 } from './orbit.ts'
import { drawnInSoftware } from '../webgl.ts'

export interface Globe {
  /** Drawn by the processor, so that every picture is slow. */
  software: boolean
  /** Settles once the first pictures of the ground are in. Until then the Earth is dark. */
  ready: Promise<void>
  /** Take another mission. It is on screen from the next draw. */
  show(result: MissionResult): void
  /** Draw the moment this many seconds after the start. */
  draw(seconds: number): void
  /** Match the drawing to the canvas's size on the page, at this many device pixels to one. */
  resize(pixelRatio: number): void
  /** Turn the Earth by a drag of this many page pixels. */
  turn(dx: number, dy: number): void
  /** Where a place stands on the canvas, in page pixels, and whether it faces the viewer. */
  locate(place: Place): { x: number; y: number; facing: boolean }
  /** The place under a point of the canvas, or null off the Earth. */
  pick(x: number, y: number): { latitude: number; longitude: number } | null
  /** Swap in the sharp textures once the page has nothing better to do. */
  sharpen(width: 2 | 4): Promise<void>
  destroy(): void
}

/** The camera stands this far from the centre of the Earth. */
const DISTANCE = 5
const TANGENT = 1 / Math.sqrt(DISTANCE * DISTANCE - 1)
/** The Earth's radius as a share of the canvas's shorter side. Leaves room for the highest orbit the sliders allow. */
const FILL = 0.425
const PATH_STEP_S = 60
const TRAIL_S = 1500

const CAMERA = `
uniform vec2 uCentre, uSize;
uniform float uRadius;
uniform vec3 uToward, uRight, uUp;
const float D = ${DISTANCE.toFixed(1)}, TANGENT = ${TANGENT.toFixed(8)};`

const EARTH_VERTEX = `#version 300 es
layout(location = 0) in vec2 aCorner;
${CAMERA}
void main() { gl_Position = vec4((uCentre + aCorner * uRadius * 1.14) / uSize * 2.0 - 1.0, 0.0, 1.0); }`

const EARTH_FRAGMENT = `#version 300 es
precision highp float;
${CAMERA}
uniform vec3 uSun;
uniform sampler2D uDay, uLights, uClouds, uWater, uReach;
out vec4 colour;
const float PI = 3.14159265;

void main() {
  vec2 p = (gl_FragCoord.xy - uCentre) / uRadius;
  float away = length(p);
  vec3 ray = normalize(TANGENT * (p.x * uRight + p.y * uUp) - uToward);
  float b = D * dot(uToward, ray), h = b * b - (D * D - 1.0);
  vec3 ground = normalize(D * uToward + (-b - sqrt(max(h, 0.0))) * ray);

  vec2 uv = vec2(atan(ground.y, ground.x) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(ground.z, -1.0, 1.0)) / PI);
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  dx.x -= round(dx.x); dy.x -= round(dy.x);
  vec3 land = pow(textureGrad(uDay, uv, dx, dy).rgb, vec3(2.2));
  float lights = textureGrad(uLights, uv, dx, dy).r, clouds = textureGrad(uClouds, uv, dx, dy).r;
  float water = textureGrad(uWater, uv, dx, dy).r;

  land = mix(vec3(dot(land, vec3(0.30, 0.59, 0.11))), land, 0.82) * 1.5;
  vec3 surface = mix(land, vec3(0.010, 0.030, 0.060), water);
  float up = dot(ground, uSun);
  float light = smoothstep(-0.07, 0.30, up) * (0.22 + 0.98 * max(up, 0.0));
  float cloud = smoothstep(0.15, 1.0, clouds) * 0.62;
  vec3 seen = surface * light * 1.5;
  vec3 middle = normalize(uSun - ray);
  seen += vec3(1.0, 0.93, 0.80) * pow(max(dot(ground, middle), 0.0), 70.0) * water * 0.16 * smoothstep(0.0, 0.25, up);
  seen = mix(seen, vec3(0.74, 0.77, 0.82) * light, cloud);

  // What the camera can picture in daylight today keeps its light; the rest steps back.
  float reach = texture(uReach, vec2(uv.x, 1.0 - uv.y)).r * 255.0, soft = max(fwidth(reach), 0.75);
  float inside = smoothstep(-soft, soft, ${REACH_EDGE.toFixed(1)} - reach);
  seen *= mix(0.44, 1.08, inside);

  float night = 1.0 - smoothstep(-0.17, 0.05, up);
  seen += vec3(1.0, 0.68, 0.36) * lights * 1.15 * night * (1.0 - 0.7 * cloud);
  seen += (surface * 0.020 + vec3(0.0018, 0.0030, 0.0058)) * night * mix(1.0, 2.4, inside);

  float grazing = pow(1.0 - max(dot(ground, -ray), 0.0), 3.6);
  seen += vec3(0.15, 0.34, 0.80) * grazing * smoothstep(-0.28, 0.40, up) * 0.62;
  seen = pow(1.0 - exp(-1.55 * seen), vec3(1.0 / 2.2));

  float cover = smoothstep(-0.8, 0.8, (1.0 - away) * uRadius);
  vec3 limb = normalize(p.x * uRight + p.y * uUp + 1e-6);
  float air = exp(-max(away - 1.0, 0.0) / 0.013) * smoothstep(-0.30, 0.75, dot(limb, uSun));
  colour = vec4(seen * cover + vec3(0.24, 0.44, 0.92) * air * 0.55 * (1.0 - cover), cover);
}`

const LINE_VERTEX = `#version 300 es
layout(location = 0) in vec3 aAt;
layout(location = 1) in vec3 aBefore;
layout(location = 2) in vec3 aAfter;
layout(location = 3) in vec3 aData; // side of the line, time, lit
${CAMERA}
uniform float uWidth, uNow, uIsPath;
out vec3 vAt;
out float vAcross, vHalf, vFresh, vLit;
vec2 toPixels(vec3 at) {
  vec3 v = at - D * uToward;
  return uCentre + uRadius / TANGENT * vec2(dot(v, uRight), dot(v, uUp)) / -dot(v, uToward);
}
void main() {
  vec2 along = toPixels(aAfter) - toPixels(aBefore);
  float length_ = length(along);
  vec2 normal = length_ > 0.0 ? vec2(-along.y, along.x) / length_ : vec2(0.0, 1.0);
  float age = (uNow - aData.y) / ${TRAIL_S.toFixed(1)};
  vFresh = uIsPath * (age < 0.0 || age > 1.0 ? 0.0 : (1.0 - age) * (1.0 - age));
  vHalf = uWidth * 0.5 * (1.0 + 0.9 * vFresh);
  vAcross = aData.x * (vHalf + 1.0);
  vLit = aData.z;
  vAt = aAt;
  gl_Position = vec4((toPixels(aAt) + normal * vAcross) / uSize * 2.0 - 1.0, 0.0, 1.0);
}`

const LINE_FRAGMENT = `#version 300 es
precision highp float;
${CAMERA}
uniform vec4 uColour;
uniform float uIsPath;
in vec3 vAt;
in float vAcross, vHalf, vFresh, vLit;
out vec4 colour;
void main() {
  vec3 eye = D * uToward, ray = vAt - eye;
  float far = length(ray), b = dot(eye, ray) / far, h = b * b - (D * D - 1.0);
  if (h > 0.0 && -b - sqrt(h) < far - 0.003) discard;
  float cover = 1.0 - smoothstep(vHalf - 0.5, vHalf + 0.5, abs(vAcross));
  vec4 line = uColour;
  if (uIsPath > 0.5) {
    vec3 tint = mix(vec3(0.42, 0.53, 0.76), vec3(1.0, 0.97, 0.92), vLit);
    line = vec4(tint, mix(mix(0.13, 0.20, vLit), mix(0.70, 1.0, vLit), vFresh));
  }
  float alpha = line.a * cover;
  colour = vec4(line.rgb * alpha, alpha);
}`

const DOT_VERTEX = `#version 300 es
layout(location = 0) in vec2 aCorner;
uniform vec2 uAt, uSize;
uniform float uReachPx;
out vec2 vOff;
void main() {
  vOff = aCorner * (uReachPx + 1.5);
  gl_Position = vec4((uAt + vOff) / uSize * 2.0 - 1.0, 0.0, 1.0);
}`

const DOT_FRAGMENT = `#version 300 es
precision highp float;
uniform vec4 uColour;
uniform float uReachPx;
in vec2 vOff;
out vec4 colour;
void main() {
  float alpha = uColour.a * (1.0 - smoothstep(uReachPx - 0.75, uReachPx + 0.75, length(vOff)));
  colour = vec4(uColour.rgb * alpha, alpha);
}`

const AMBER: [number, number, number] = [0.961, 0.647, 0.141]
const GREEN: [number, number, number] = [0.298, 0.765, 0.541]
const BLUE: [number, number, number] = [0.416, 0.651, 0.941]
const FLOATS = 12

/** Null when the browser has no WebGL2; the page then keeps its still picture. */
export function createGlobe(canvas: HTMLCanvasElement, toward: { latitude: number; longitude: number }): Globe | null {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' })
  if (!gl) return null

  const build = (vertex: string, fragment: string) => {
    const program = gl.createProgram()
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    const uniforms = new Map<string, WebGLUniformLocation | null>()
    const at = (name: string) => {
      if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(program, name))
      return uniforms.get(name)!
    }
    return { program, at }
  }
  const earth = build(EARTH_VERTEX, EARTH_FRAGMENT), line = build(LINE_VERTEX, LINE_FRAGMENT), dot = build(DOT_VERTEX, DOT_FRAGMENT)
  /** Asking how the programs came out makes the page wait for them, so it is left until the textures are in and they are long done. */
  const check = () => { for (const { program } of [earth, line, dot]) if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(program) ?? 'program') }

  const quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const corners = gl.createVertexArray()
  gl.bindVertexArray(corners)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const strip = () => {
    const array = gl.createVertexArray(), buffer = gl.createBuffer()
    gl.bindVertexArray(array)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, FLOATS * 4, i * 12)
    }
    return { array, buffer, vertices: 0 }
  }
  const path = strip(), loose = strip()

  /* ── Textures ─────────────────────────────────────────────── */
  let alive = true
  const names = ['day', 'lights', 'clouds', 'water'] as const
  const blank = { day: [4, 6, 14], lights: [0, 0, 0], clouds: [0, 0, 0], water: [0, 0, 0] }
  const textures = names.map(name => {
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(blank[name]))
    return texture
  })
  const sharpness = gl.getExtension('EXT_texture_filter_anisotropic')
  const reachMap = new Uint8Array(REACH_WIDTH * REACH_HEIGHT).fill(255), reachTexture = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, reachTexture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

  const load = async (size: (name: (typeof names)[number]) => number) => {
    await Promise.all(names.map(async (name, i) => {
      const file = await fetch(`${import.meta.env.BASE_URL}earth/${name}-${size(name)}k.webp`)
      if (!file.ok) throw new Error(`${file.url}: ${file.status}`)
      // Unpacked off the page's own thread, which an <img> would not be.
      const image = await createImageBitmap(await file.blob())
      if (!alive) return
      gl.bindTexture(gl.TEXTURE_2D, textures[i])
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
      image.close()
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (sharpness) gl.texParameteri(gl.TEXTURE_2D, sharpness.TEXTURE_MAX_ANISOTROPY_EXT, 4)
    }))
  }

  /* ── Camera ───────────────────────────────────────────────── */
  let longitude = toward.longitude, latitude = toward.latitude
  let ratio = 1, width = 1, height = 1, radius = 1
  const basis = () => {
    const f = groundDirection(latitude, longitude), lon = longitude * DEG
    const right: Vec3 = [-Math.sin(lon), Math.cos(lon), 0]
    const up: Vec3 = [f[1] * right[2] - f[2] * right[1], f[2] * right[0] - f[0] * right[2], f[0] * right[1] - f[1] * right[0]]
    return { f, right, up }
  }
  let view = basis()
  const inner = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  /** A point in space on the canvas, in device pixels from the bottom left. */
  const project = (p: Vec3) => {
    const depth = DISTANCE - inner(p, view.f), scale = radius / TANGENT / depth
    return { x: width / 2 + inner(p, view.right) * scale, y: height / 2 + inner(p, view.up) * scale, depth }
  }
  const setCamera = (at: (name: string) => WebGLUniformLocation) => {
    gl.uniform2f(at('uCentre'), width / 2, height / 2)
    gl.uniform2f(at('uSize'), width, height)
    gl.uniform1f(at('uRadius'), radius)
    gl.uniform3fv(at('uToward'), view.f)
    gl.uniform3fv(at('uRight'), view.right)
    gl.uniform3fv(at('uUp'), view.up)
  }

  /* ── Lines ────────────────────────────────────────────────── */
  let mission: MissionResult | null = null
  const fill = (points: Float32Array, count: number, data: (i: number) => [number, number], closed: boolean) => {
    const vertices = new Float32Array(count * 2 * FLOATS)
    for (let i = 0; i < count; i++) {
      const before = i ? i - 1 : closed ? count - 2 : 0, after = i < count - 1 ? i + 1 : closed ? 1 : i
      const [time, lit] = data(i)
      for (let side = 0; side < 2; side++) {
        const o = (i * 2 + side) * FLOATS
        for (let k = 0; k < 3; k++) {
          vertices[o + k] = points[i * 3 + k]
          vertices[o + 3 + k] = points[before * 3 + k]
          vertices[o + 6 + k] = points[after * 3 + k]
        }
        vertices[o + 9] = side * 2 - 1
        vertices[o + 10] = time
        vertices[o + 11] = lit
      }
    }
    return vertices
  }
  const plain = (): [number, number] => [0, 1]
  const drawLine = (points: Float32Array, colour: readonly number[], alpha: number, wide: number, closed = false) => {
    const count = points.length / 3
    gl.bindVertexArray(loose.array)
    gl.bindBuffer(gl.ARRAY_BUFFER, loose.buffer)
    gl.bufferData(gl.ARRAY_BUFFER, fill(points, count, plain, closed), gl.STREAM_DRAW)
    gl.uniform1f(line.at('uIsPath'), 0)
    gl.uniform1f(line.at('uWidth'), wide * ratio)
    gl.uniform4f(line.at('uColour'), colour[0], colour[1], colour[2], alpha)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, count * 2)
  }
  const drawDot = (p: Vec3, reachPx: number, colour: readonly number[], alpha: number) => {
    const at = project(p)
    gl.uniform2f(dot.at('uAt'), at.x, at.y)
    gl.uniform1f(dot.at('uReachPx'), reachPx * ratio)
    gl.uniform4f(dot.at('uColour'), colour[0], colour[1], colour[2], alpha)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  /** A circle on the ground, this ground angle around a direction. */
  const circle = (n: Vec3, angle: number, steps = 72) => {
    const flat = Math.hypot(n[0], n[1]) || 1e-9, e: Vec3 = [-n[1] / flat, n[0] / flat, 0]
    const m: Vec3 = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]]
    const points = new Float32Array((steps + 1) * 3), c = Math.cos(angle) * 1.001, s = Math.sin(angle) * 1.001
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2, x = Math.cos(a) * s, y = Math.sin(a) * s
      for (let k = 0; k < 3; k++) points[i * 3 + k] = n[k] * c + e[k] * x + m[k] * y
    }
    return points
  }
  /** Where the spacecraft is, in Earth radii and in axes that turn with the Earth. */
  const spacecraft = (r: MissionResult, seconds: number): Vec3 => {
    const p = positionAt(r.track, seconds), turn = r.greenwich + EARTH_ROTATION_RAD_S * seconds, c = Math.cos(turn), s = Math.sin(turn)
    return [(p[0] * c + p[1] * s) / EARTH_RADIUS_KM, (p[1] * c - p[0] * s) / EARTH_RADIUS_KM, p[2] / EARTH_RADIUS_KM]
  }
  const hiddenByEarth = (p: Vec3) => {
    const ray: Vec3 = [p[0] - DISTANCE * view.f[0], p[1] - DISTANCE * view.f[1], p[2] - DISTANCE * view.f[2]]
    const far = Math.hypot(...ray), b = (DISTANCE * inner(view.f, ray)) / far, h = b * b - (DISTANCE * DISTANCE - 1)
    return h > 0 && -b - Math.sqrt(h) < far
  }

  gl.disable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  return {
    software: drawnInSoftware(gl),
    ready: load(() => 1).then(check),

    show(result) {
      mission = result
      const count = Math.floor(((result.track.count - 1) * result.track.stepS) / PATH_STEP_S) + 1, points = new Float32Array(count * 3)
      const lit = new Uint8Array(count)
      for (let i = 0; i < count; i++) {
        const at = i * PATH_STEP_S, p = positionAt(result.track, at)
        points.set(spacecraft(result, at), i * 3)
        lit[i] = isSunlit(p[0], p[1], p[2], result.sun) ? 1 : 0
      }
      gl.bindVertexArray(path.array)
      gl.bindBuffer(gl.ARRAY_BUFFER, path.buffer)
      gl.bufferData(gl.ARRAY_BUFFER, fill(points, count, i => [i * PATH_STEP_S, lit[i]], false), gl.DYNAMIC_DRAW)
      path.vertices = count * 2
      daylightReach(result, reachMap)
      gl.bindTexture(gl.TEXTURE_2D, reachTexture)
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, REACH_WIDTH, REACH_HEIGHT, 0, gl.RED, gl.UNSIGNED_BYTE, reachMap)
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4)
    },

    draw(seconds) {
      if (!mission || gl.isContextLost()) return
      const { design, target, station } = mission.mission
      const turn = mission.greenwich + EARTH_ROTATION_RAD_S * seconds, c = Math.cos(turn), s = Math.sin(turn), sun = mission.sun
      gl.viewport(0, 0, width, height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)

      gl.useProgram(earth.program)
      setCamera(earth.at)
      gl.uniform3f(earth.at('uSun'), sun[0] * c + sun[1] * s, sun[1] * c - sun[0] * s, sun[2])
      ;[...textures, reachTexture].forEach((texture, i) => {
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.uniform1i(earth.at(['uDay', 'uLights', 'uClouds', 'uWater', 'uReach'][i]), i)
      })
      gl.activeTexture(gl.TEXTURE0)
      gl.bindVertexArray(corners)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      gl.useProgram(line.program)
      setCamera(line.at)
      gl.uniform1f(line.at('uNow'), seconds)
      const home = groundDirection(station.latitude, station.longitude), aim = groundDirection(target.latitude, target.longitude)
      const seesHome = groundAngleForElevation(design.altitudeKm, LIMITS.stationElevationDeg * DEG)
      drawLine(circle(home, seesHome, 96), BLUE, 0.38, 1, true)

      gl.bindVertexArray(path.array)
      gl.uniform1f(line.at('uIsPath'), 1)
      gl.uniform1f(line.at('uWidth'), 1.15 * ratio)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, path.vertices)

      const craft = spacecraft(mission, seconds), far = Math.hypot(...craft)
      const below: Vec3 = [craft[0] / far, craft[1] / far, craft[2] / far]
      const picture = mission.picture, landed = mission.deliveredAt
      const taking = picture !== null && seconds >= picture.start && seconds <= picture.end
      const sending = picture !== null && landed !== null && seconds > picture.end && seconds <= landed && inner(below, home) > Math.cos(seesHome)
      drawLine(circle(below, cameraReach(design.altitudeKm)), taking ? GREEN : AMBER, taking ? 1 : 0.9, 1.5, true)
      const sight = (to: Vec3) => new Float32Array([...craft, to[0] * 1.001, to[1] * 1.001, to[2] * 1.001])
      if (taking) drawLine(sight(aim), GREEN, 0.95, 1.6)
      else if (sending) drawLine(sight(home), BLUE, 0.95, 1.6)
      else drawLine(sight(below), AMBER, 0.55, 1)

      if (!hiddenByEarth(craft)) {
        gl.useProgram(dot.program)
        gl.uniform2f(dot.at('uSize'), width, height)
        gl.bindVertexArray(corners)
        const tone = taking ? GREEN : sending ? BLUE : AMBER
        drawDot(craft, 9, tone, 0.22)
        drawDot(craft, 3.6, [1, 1, 1], 1)
      }
    },

    resize(pixelRatio) {
      ratio = pixelRatio
      width = Math.max(1, Math.round(canvas.clientWidth * ratio))
      height = Math.max(1, Math.round(canvas.clientHeight * ratio))
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      radius = Math.min(width, height) * FILL
    },

    turn(dx, dy) {
      const degreesPerPixel = ratio / radius / DEG
      longitude = ((longitude - dx * degreesPerPixel + 540) % 360) - 180
      latitude = Math.max(-80, Math.min(80, latitude + dy * degreesPerPixel))
      view = basis()
    },

    locate(place) {
      const p = groundDirection(place.latitude, place.longitude), at = project(p)
      return { x: at.x / ratio, y: (height - at.y) / ratio, facing: inner(p, view.f) > 1 / DISTANCE }
    },

    pick(x, y) {
      const px = (x * ratio - width / 2) / radius, py = (height / 2 - y * ratio) / radius
      const ray = [0, 1, 2].map(k => TANGENT * (px * view.right[k] + py * view.up[k]) - view.f[k]) as Vec3
      const long = Math.hypot(...ray), b = (DISTANCE * inner(view.f, ray)) / long, h = b * b - (DISTANCE * DISTANCE - 1)
      if (h < 0) return null
      const t = (-b - Math.sqrt(h)) / long
      const p = ray.map((r, k) => DISTANCE * view.f[k] + t * r)
      return { latitude: Math.asin(Math.max(-1, Math.min(1, p[2]))) / DEG, longitude: Math.atan2(p[1], p[0]) / DEG }
    },

    sharpen: size => load(name => (name === 'clouds' || name === 'water' ? 2 : size)),

    destroy() {
      alive = false
      // A canvas still on the page may be drawn on again, as React does in development, and keeps the one context it can have.
      setTimeout(() => { if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext() })
    },
  }
}
