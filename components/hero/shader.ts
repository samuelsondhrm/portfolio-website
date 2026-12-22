const vertex = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

/**
 * One pass. Value noise bent around the pointer, cut into contour lines like a
 * plotter print. Every pixel stays between #F2EFE7 and #EAE6DA.
 */
const fragment = `precision highp float;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform float u_time;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float field(vec2 p){return noise(p)*.62+noise(p*2.1+7.3)*.27+noise(p*4.3+2.1)*.11;}
void main(){
  vec2 p=gl_FragCoord.xy/u_resolution.y;
  vec2 away=p-u_mouse;
  float near=exp(-dot(away,away)*7.);
  p-=away*near*.55;
  float t=u_time*.025;
  float n=field(p*1.5+vec2(t,-t*.6))+near*.16;
  float level=n*11.;
  float edge=abs(fract(level)-.5);
  float width=max(fwidth(level),.001);
  float line=1.-smoothstep(0.,width*1.4,edge);
  float shade=smoothstep(.25,.8,n)*.4+line*.6;
  shade+=(hash(gl_FragCoord.xy)-.5)*.18;
  gl_FragColor=vec4(mix(vec3(.949,.937,.906),vec3(.918,.902,.855),clamp(shade,0.,1.)),1.);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("no shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "shader failed");
  }
  return shader;
}

/** Throws when WebGL is missing. Returns a function that removes everything. */
export function startPaperShader(mount: HTMLElement, { still }: { still: boolean }) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl || !gl.getExtension("OES_standard_derivatives")) throw new Error("no WebGL");

  const program = gl.createProgram();
  const extension = "#extension GL_OES_standard_derivatives : enable\n";
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, extension + fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("link failed");
  gl.useProgram(program);

  // One triangle that covers the screen.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const resolution = gl.getUniformLocation(program, "u_resolution");
  const pointer = gl.getUniformLocation(program, "u_mouse");
  const time = gl.getUniformLocation(program, "u_time");

  // Far outside, so nothing bends until the pointer moves.
  const target = { x: -2, y: -2 };
  const mouse = { x: -2, y: -2 };
  let frame = 0;
  let visible = true;
  let elapsed = 0;
  let last = 0;

  const draw = () => {
    gl.uniform2f(pointer, mouse.x, mouse.y);
    gl.uniform1f(time, elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now: number) => {
    // A pause must not make the paper jump.
    elapsed += Math.min((now - last) / 1000, 0.05);
    last = now;
    mouse.x += (target.x - mouse.x) * 0.08;
    mouse.y += (target.y - mouse.y) * 0.08;
    draw();
    frame = requestAnimationFrame(loop);
  };

  const sync = () => {
    const run = !still && visible && !document.hidden;
    if (run && !frame) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    } else if (!run) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const resize = () => {
    // Half resolution. CSS scales the canvas back up.
    const scale = Math.min(window.devicePixelRatio, 1.5) / 2;
    canvas.width = Math.max(1, Math.round(mount.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(mount.clientHeight * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(resolution, canvas.width, canvas.height);
    // Setting the size clears the canvas.
    draw();
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!visible) return;
    const box = mount.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.height;
    const y = 1 - (event.clientY - box.top) / box.height;
    if (target.x === -2) {
      mouse.x = x;
      mouse.y = y;
    }
    target.x = x;
    target.y = y;
  };

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const size = new ResizeObserver(resize);

  const stop = () => {
    cancelAnimationFrame(frame);
    intersection.disconnect();
    size.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    document.removeEventListener("visibilitychange", sync);
    canvas.removeEventListener("webglcontextlost", stop);
    canvas.remove();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };

  resize();
  mount.append(canvas);
  canvas.addEventListener("webglcontextlost", stop);
  size.observe(mount);
  if (!still) {
    intersection.observe(mount);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", sync);
    sync();
  }
  return stop;
}
