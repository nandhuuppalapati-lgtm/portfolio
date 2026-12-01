import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_scroll;

out vec4 outColor;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amp * snoise(p);
    p *= 2.04;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 st = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
  vec2 mouseOffset = (u_mouse - 0.5) * 0.65;
  float t = u_time * 0.14;

  vec2 q = vec2(
    fbm(st + vec2(0.0, 0.0) + t * 0.6 + mouseOffset * 0.4),
    fbm(st + vec2(5.2, 1.3) - t * 0.4 + u_scroll * 0.5)
  );

  vec2 r = vec2(
    fbm(st + 2.4 * q + vec2(1.7, 9.2) + 0.15 * u_time),
    fbm(st + 2.1 * q + vec2(8.3, 2.8) - 0.12 * u_time)
  );

  float f = fbm(st + 1.8 * r);

  vec3 base = vec3(0.016, 0.027, 0.078);
  vec3 cyan = vec3(0.06, 0.68, 0.84);
  vec3 violet = vec3(0.49, 0.22, 0.85);
  vec3 emerald = vec3(0.10, 0.72, 0.56);

  vec3 col = mix(base, violet * 0.35, smoothstep(0.1, 0.85, f));
  col = mix(col, cyan * 0.32, smoothstep(0.25, 0.95, length(q)));
  col = mix(col, emerald * 0.22, smoothstep(0.45, 1.0, r.x));

  float distToMouse = length((gl_FragCoord.xy / u_resolution.xy) - u_mouse);
  float glow = exp(-distToMouse * 5.2) * 0.28;
  col += vec3(0.13, 0.82, 0.93) * glow;

  float vignette = smoothstep(1.35, 0.25, length(st));
  col *= mix(0.45, 1.0, vignette);

  outColor = vec4(col, 1.0);
}
`;

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  size: number;
  hue: string;
}

export function WebGLShaderCanvas() {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const meshCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const meshCanvas = meshCanvasRef.current;
    if (!glCanvas || !meshCanvas) return;

    let animId = 0;
    const mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
    let scrollProgress = 0;

    const onPointerMove = (e: PointerEvent) => {
      mouse.targetX = e.clientX / window.innerWidth;
      mouse.targetY = 1.0 - e.clientY / window.innerHeight;
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = window.scrollY / maxScroll;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    // WebGL2 setup
    const gl = glCanvas.getContext('webgl2', { alpha: false, antialias: false });
    let program: WebGLProgram | null = null;
    let uResolution: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uMouse: WebGLUniformLocation | null = null;
    let uScroll: WebGLUniformLocation | null = null;

    if (gl) {
      const compile = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.useProgram(program);
            const buffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
              gl.STATIC_DRAW
            );
            const posLoc = gl.getAttribLocation(program, 'a_position');
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

            uResolution = gl.getUniformLocation(program, 'u_resolution');
            uTime = gl.getUniformLocation(program, 'u_time');
            uMouse = gl.getUniformLocation(program, 'u_mouse');
            uScroll = gl.getUniformLocation(program, 'u_scroll');
          }
        }
      }
    }

    // 3D-projected particle constellation setup
    const ctx = meshCanvas.getContext('2d');
    const particleCount = Math.min(75, Math.floor(window.innerWidth / 22));
    const hues = ['34, 211, 238', '168, 85, 247', '52, 211, 153'];
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      z: 0.35 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      size: 1.2 + Math.random() * 1.8,
      hue: hues[i % hues.length],
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = window.innerWidth;
      const h = window.innerHeight;
      glCanvas.width = Math.floor(w * dpr * 0.75);
      glCanvas.height = Math.floor(h * dpr * 0.75);
      meshCanvas.width = Math.floor(w * dpr);
      meshCanvas.height = Math.floor(h * dpr);
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      if (gl) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const startTime = performance.now();

    const render = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      if (gl && program) {
        gl.uniform2f(uResolution, glCanvas.width, glCanvas.height);
        gl.uniform1f(uTime, elapsed);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.uniform1f(uScroll, scrollProgress);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      if (ctx) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);

        const mx = mouse.x * w;
        const my = (1.0 - mouse.y) * h;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx * p.z;
          p.y += p.vy * p.z;

          if (p.x < -20) p.x = w + 20;
          if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20;
          if (p.y > h + 20) p.y = -20;

          const dx = mx - p.x;
          const dy = my - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 170 && dist > 1) {
            const force = (170 - dist) / 170;
            p.x -= (dx / dist) * force * 0.9;
            p.y -= (dy / dist) * force * 0.9;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.z, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.hue}, ${0.45 * p.z})`;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const d = Math.hypot(p.x - q.x, p.y - q.y);
            if (d < 135) {
              const alpha = (1 - d / 135) * 0.16 * Math.min(p.z, q.z);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <canvas ref={glCanvasRef} className="h-full w-full opacity-95" />
      <canvas ref={meshCanvasRef} className="absolute inset-0 h-full w-full opacity-75" />
      <div className="scanline-grid absolute inset-0 opacity-60" />
    </div>
  );
}
