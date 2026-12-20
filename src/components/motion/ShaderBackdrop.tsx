/**
 * React用 WebGL フラグメントシェーダー背景コンポーネント（shaders.paper.design 参考）
 * OOP設計の WebGLShaderController クラスで安全にシェーダーを初期化・描画し、
 * 非対応環境や reduced-motion 設定時でもエラーなく美しいフォールバックを表示します。
 * すべての配色は src/theme/theme.ts の ASOBIBA_THEME から取得します。
 */

import React, { useEffect, useRef, useState } from 'react';
import { ASOBIBA_THEME } from '../../theme/theme';

export type ShaderPreset = 'sky-shimmer' | 'tarot-nebula' | 'arcade-pulse';

export interface ShaderBackdropProps {
  preset: ShaderPreset;
  className?: string;
  opacity?: number;
}

interface RGBTuple {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

const VERTEX_SHADER_SOURCE = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SOURCE = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec3 u_colorA;
uniform vec3 u_colorB;
uniform vec3 u_colorC;
uniform float u_mode;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amp * noise(p);
    p *= 2.02;
    amp *= 0.5;
  }
  return value;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(1.0, u_resolution.y);
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);
  float t = u_time * 0.28;

  // 有機的なメッシュウェーブ＆オーロラ層
  float q = fbm(p * 2.2 + vec2(t * 0.6, -t * 0.4));
  float r = fbm(p * 2.8 + vec2(q * 1.4 - t * 0.35, q * 1.1 + t * 0.25));
  float wave = smoothstep(0.15, 0.88, r);

  vec3 col = mix(u_colorA, u_colorB, wave);
  float highlight = smoothstep(0.58, 0.94, fbm(p * 3.5 + vec2(r, -t * 0.5)));
  col = mix(col, u_colorC, highlight * (u_mode > 1.5 ? 0.52 : 0.42));

  // タロットネビュラ時は星粒のきらめきを重ねる
  if (u_mode > 0.5 && u_mode < 1.5) {
    vec2 starGrid = floor(uv * vec2(26.0 * aspect, 26.0));
    vec2 starLocal = fract(uv * vec2(26.0 * aspect, 26.0)) - 0.5;
    float rnd = hash(starGrid);
    if (rnd > 0.87) {
      float twinkle = 0.55 + 0.45 * sin(u_time * 2.4 + rnd * 40.0);
      float dist = length(starLocal);
      float star = smoothstep(0.18, 0.02, dist) * twinkle;
      col += u_colorC * star * 0.95;
    }
  } else {
    // 柔らかなサンビーム光帯
    float beam = sin((uv.x * 5.0 + uv.y * 2.2) - t * 1.8) * 0.5 + 0.5;
    col += u_colorC * pow(beam, 4.0) * 0.14;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

class WebGLShaderController {
  private readonly canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private buffer: WebGLBuffer | null = null;
  private rafId: number | null = null;
  private startTime: number = 0;
  private readonly preset: ShaderPreset;
  private readonly reducedMotion: boolean;

  constructor(canvas: HTMLCanvasElement, preset: ShaderPreset, reducedMotion: boolean) {
    this.canvas = canvas;
    this.preset = preset;
    this.reducedMotion = reducedMotion;
  }

  private static hexToRgb(hex: string): RGBTuple {
    const clean = hex.replace('#', '');
    const parsed = parseInt(clean, 16);
    if (Number.isNaN(parsed)) {
      return { r: 1, g: 1, b: 1 };
    }
    return {
      r: ((parsed >> 16) & 255) / 255,
      g: ((parsed >> 8) & 255) / 255,
      b: (parsed & 255) / 255,
    };
  }

  private static getPresetPalette(preset: ShaderPreset): {
    a: RGBTuple;
    b: RGBTuple;
    c: RGBTuple;
    mode: number;
  } {
    const c = ASOBIBA_THEME.colors;
    if (preset === 'tarot-nebula') {
      return {
        a: WebGLShaderController.hexToRgb(c.shaderTarotA),
        b: WebGLShaderController.hexToRgb(c.shaderTarotB),
        c: WebGLShaderController.hexToRgb(c.shaderTarotC),
        mode: 1.0,
      };
    }
    if (preset === 'arcade-pulse') {
      return {
        a: WebGLShaderController.hexToRgb(c.shaderArcadeA),
        b: WebGLShaderController.hexToRgb(c.shaderArcadeB),
        c: WebGLShaderController.hexToRgb(c.shaderArcadeC),
        mode: 2.0,
      };
    }
    return {
      a: WebGLShaderController.hexToRgb(c.shaderSkyA),
      b: WebGLShaderController.hexToRgb(c.shaderSkyB),
      c: WebGLShaderController.hexToRgb(c.shaderSkyC),
      mode: 0.0,
    };
  }

  private compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  public init(): boolean {
    try {
      const gl =
        this.canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }) ||
        (this.canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);
      if (!gl) return false;

      const vs = this.compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
      const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SOURCE);
      if (!vs || !fs) return false;

      const program = gl.createProgram();
      if (!program) return false;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return false;
      }

      const buffer = gl.createBuffer();
      if (!buffer) return false;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );

      this.gl = gl;
      this.program = program;
      this.buffer = buffer;
      this.startTime = performance.now();
      return true;
    } catch (error) {
      console.error('[WebGLShaderController] シェーダー初期化に失敗しました:', error);
      return false;
    }
  }

  public resize(): void {
    if (!this.gl) return;
    const rect = this.canvas.getBoundingClientRect();
    // 負荷を抑えつつ美しく描画するため解像度スケールを0.75以下に最適化
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25) * 0.75;
    const w = Math.max(64, Math.floor(rect.width * dpr));
    const h = Math.max(64, Math.floor(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  private renderFrame(elapsedSec: number): void {
    const gl = this.gl;
    const program = this.program;
    if (!gl || !program) return;

    this.resize();
    gl.useProgram(program);

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const palette = WebGLShaderController.getPresetPalette(this.preset);
    gl.uniform1f(gl.getUniformLocation(program, 'u_time'), elapsedSec);
    gl.uniform2f(
      gl.getUniformLocation(program, 'u_resolution'),
      this.canvas.width,
      this.canvas.height
    );
    gl.uniform3f(
      gl.getUniformLocation(program, 'u_colorA'),
      palette.a.r,
      palette.a.g,
      palette.a.b
    );
    gl.uniform3f(
      gl.getUniformLocation(program, 'u_colorB'),
      palette.b.r,
      palette.b.g,
      palette.b.b
    );
    gl.uniform3f(
      gl.getUniformLocation(program, 'u_colorC'),
      palette.c.r,
      palette.c.g,
      palette.c.b
    );
    gl.uniform1f(gl.getUniformLocation(program, 'u_mode'), palette.mode);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  public start(): void {
    if (this.reducedMotion) {
      this.renderFrame(1.4);
      return;
    }
    const tick = (now: number) => {
      const elapsedSec = (now - this.startTime) / 1000;
      this.renderFrame(elapsedSec);
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    try {
      if (this.gl) {
        if (this.buffer) this.gl.deleteBuffer(this.buffer);
        if (this.program) this.gl.deleteProgram(this.program);
      }
    } catch (error) {
      console.error('[WebGLShaderController] リソース解放時にエラーが発生しました:', error);
    }
    this.gl = null;
    this.program = null;
    this.buffer = null;
  }
}

export const ShaderBackdrop: React.FC<ShaderBackdropProps> = ({
  preset,
  className = '',
  opacity = 1,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState<boolean>(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const controller = new WebGLShaderController(canvas, preset, prefersReduced);
    if (!controller.init()) {
      setFallbackActive(true);
      return;
    }

    controller.start();
    const handleResize = () => controller.resize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      controller.destroy();
    };
  }, [preset]);

  if (fallbackActive) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ opacity }}
      className={`absolute inset-0 w-full h-full pointer-events-none block ${className}`}
    />
  );
};
