// The landing page's wafer: one full-screen WebGL2 quad that ray-casts a 300 mm disc and colours it by thin-film interference,
// the same effect that gives real wafers their colour. Process steps are uniforms, so scroll position alone decides what is shown.
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uC; uniform float uS, uSpin; uniform vec2 uTilt;
uniform float uFilm, uPrint, uEtch, uAmber, uTest, uDice, uShot;
out vec4 o;
const vec2 G = vec2(.168, .132);           // die pitch in wafer radii
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 film(float t, float c){ return .5 + .5 * cos(12.566 * 1.46 * t * c / vec3(.65, .55, .45) + 3.1416); }
void main(){
  vec2 q = (gl_FragCoord.xy - uC) / uS;
  // tilt the wafer plane, then intersect the view ray with it
  float cx = cos(uTilt.x), sx = sin(uTilt.x), cy = cos(uTilt.y), sy = sin(uTilt.y);
  vec3 ux = vec3(cy, 0., -sy), uy = vec3(sx * sy, cx, sx * cy), n = cross(ux, uy);
  vec3 ro = vec3(0., 0., 3.4), rd = normalize(vec3(q, -3.4));
  vec3 h = ro - rd * (dot(ro, n) / dot(rd, n));
  vec2 w = vec2(dot(h, ux), dot(h, uy));
  float cs = cos(uSpin), sn = sin(uSpin);
  vec2 p = mat2(cs, -sn, sn, cs) * w;
  float r = length(p), px = fwidth(r) + 1e-5, grow = 1. + .2 * uDice;
  float disc = smoothstep(1., 1. - 1.5 * px, r) * smoothstep(.026, .026 + 1.5 * px, length(p - vec2(0., -1.004)));
  if (r > grow * 1.02) { o = vec4(0.); return; }

  // die grid; when diced, every die moves outward from the centre and the streets open up
  vec2 id = floor(p / grow / G), c = (id + .5) * G;
  vec2 l = p - c * grow;
  float valid = step(length(abs(c) + G * .5), .965);
  vec2 e = abs(l) - G * .478;
  float die = valid * smoothstep(1.5 * px, 0., max(e.x, e.y));
  vec2 u = l / G + .5;

  // serpentine exposure order, top row first
  float rows = 14., row = floor((.924 - c.y) / G.y), col = (c.x + 1.) * .5;
  float ord = (row + (mod(row, 2.) < .5 ? col : 1. - col)) / rows;
  float printed = die * step(ord, uPrint);
  float shot = die * uShot * smoothstep(.022, 0., abs(ord - uPrint));

  // one shared floor plan, so every die is identical, as on a real wafer
  vec2 k = vec2(4., 5.), cell = floor(u * k), f = fract(u * k);
  float b = hash(cell + 3.), wire = step(.5, fract((b > .5 ? u.x : u.y) * 34.));
  float detail = smoothstep(.012, .003, px);
  float gap = smoothstep(.0, .09, min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)));
  float relief = printed * mix(.35, 1., uEtch) * (.13 * b + .05 * gap + .025 * wire * detail);

  float cosT = sqrt(1. - (1. - pow(abs(dot(rd, n)), 2.)) / 2.13);
  float sweep = dot(h.xy, vec2(.72, .5)) + dot(uTilt, vec2(1.4, -1.8));
  float th = mix(.02, .30 + .09 * r * r + .13 * sweep, uFilm) + relief * (.35 + .65 * uFilm);
  float env = .42 + .58 * pow(.5 + .5 * cos(3.1 * sweep - .5), 2.);
  vec3 si = mix(vec3(.36, .41, .45), vec3(.93, .96, .98), env);
  vec3 colr = mix(si, mix(si, film(th, cosT), .74) * (.6 + .55 * env), max(uFilm, printed * .8));
  colr *= 1. - .3 * valid * (1. - die) * max(printed, step(ord, uPrint)) * (1. - uDice);
  colr *= 1. - .22 * uEtch * printed * (1. - gap);

  // wafer probe: a pass / fail map following the same path
  float tested = die * step(ord, uTest), fail = step(hash(id + 11.), .11);
  colr = mix(colr, mix(vec3(.0, .56, .56), vec3(.93, .36, .16), fail) * (.72 + .4 * env), tested * .74);

  colr *= mix(vec3(1.), vec3(1.08, .80, .36), uAmber * .85);
  colr = mix(colr, vec3(1., .97, .82), shot);
  colr = mix(colr, vec3(.97), .5 * smoothstep(.02, .0, abs(r - .988)) * (1. - uDice));
  // seen from behind: bare silicon with the arcs left by the grinding wheel
  float behind = step(0., dot(rd, n)), arc = .5 + .5 * sin(90. * (atan(p.y, p.x) + 1.1 * r) );
  colr = mix(colr, mix(vec3(.34, .39, .43), vec3(.88, .92, .94), env) * (.93 + .07 * arc * detail * smoothstep(.05, .3, r)), behind);
  float alpha = mix(disc, die, smoothstep(0., .12, uDice));
  o = vec4(colr * alpha, alpha);
}`;

// box() gives the drawing area in CSS pixels; the landing page uses the window, the home screen its own stage.
export function createWafer(canvas, box = () => ({ w: innerWidth, h: innerHeight })) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn("Wafer shader unavailable:", gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(["uC", "uS", "uSpin", "uTilt", "uFilm", "uPrint", "uEtch", "uAmber", "uTest", "uDice", "uShot"].map(n => [n, gl.getUniformLocation(prog, n)]));
  let ratio = Math.min(devicePixelRatio || 1, 1.75), slow = 0;
  const size = () => { const { w, h } = box(); canvas.width = Math.max(1, Math.round(w * ratio)); canvas.height = Math.max(1, Math.round(h * ratio)); gl.viewport(0, 0, canvas.width, canvas.height); };
  size();
  return {
    resize: size,
    // Drops the resolution once if frames keep arriving late (integrated or software GPUs).
    pace(ms) { slow = ms > 34 ? slow + 1 : Math.max(0, slow - 1); if (slow > 14 && ratio > .75) { ratio = Math.max(.75, ratio * .66); slow = 0; size(); } },
    // v: x, y, size in CSS pixels (y down); the rest are 0..1 process values
    draw(v) {
      gl.uniform2f(U.uC, v.x * ratio, canvas.height - v.y * ratio); gl.uniform1f(U.uS, v.size * ratio); gl.uniform1f(U.uSpin, v.spin); gl.uniform2f(U.uTilt, v.tiltX, v.tiltY);
      gl.uniform1f(U.uFilm, v.film); gl.uniform1f(U.uPrint, v.print * 1.08 - .04); gl.uniform1f(U.uEtch, v.etch); gl.uniform1f(U.uAmber, v.amber);
      gl.uniform1f(U.uTest, v.test * 1.08 - .04); gl.uniform1f(U.uDice, v.dice); gl.uniform1f(U.uShot, v.shot);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
