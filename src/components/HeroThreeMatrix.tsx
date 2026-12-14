import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { LookupVisualMode, ThemeMode } from '../types/excel';

interface HeroThreeMatrixProps {
  theme: ThemeMode;
  mode: LookupVisualMode;
  paused: boolean;
}

const VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uFlowMode;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float freqX = mix(0.65, 1.05, step(0.5, uFlowMode) * (1.0 - step(1.5, uFlowMode)));
    float freqY = mix(0.85, 0.55, step(1.5, uFlowMode));

    float waveA = sin(pos.x * freqX + uTime * 0.55 + uPointer.x * 0.65) * 0.40;
    float waveB = cos(pos.y * freqY - uTime * 0.42 + uPointer.y * 0.50) * 0.32;
    float waveC = sin((pos.x + pos.y) * 0.48 + uTime * 0.3 + uFlowMode * 0.9) * 0.26;

    float elevation = waveA + waveB + waveC;
    pos.z += elevation;
    vElevation = elevation;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uFlowMode;
  uniform float uIsDark;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    float flowShift = uFlowMode * 0.65;
    float band1 = sin(vUv.x * 7.5 + vUv.y * 3.8 - uTime * 0.35 + vElevation * 1.4 + flowShift);
    float band2 = cos(vUv.x * 4.2 - vUv.y * 6.0 + uTime * 0.28 - vElevation * 1.1);
    float silk = smoothstep(-0.2, 0.9, band1 * 0.55 + band2 * 0.45);

    vec3 lightEmerald = vec3(0.067, 0.369, 0.220); // #115E38
    vec3 lightMint = vec3(0.75, 0.90, 0.81);
    vec3 lightOchre = vec3(0.631, 0.322, 0.043);   // #A1520B

    vec3 darkEmerald = vec3(0.204, 0.827, 0.600);  // #34D399
    vec3 darkDeep = vec3(0.045, 0.165, 0.105);
    vec3 darkOchre = vec3(0.984, 0.749, 0.141);    // #FBBF24

    vec3 colLight = mix(lightMint, lightEmerald, silk * 0.75);
    float ochreMask = smoothstep(0.62, 0.98, sin(vUv.x * 3.2 - vUv.y * 2.5 + uTime * 0.22 + flowShift) * 0.5 + 0.5);
    colLight = mix(colLight, lightOchre, ochreMask * 0.25);

    vec3 colDark = mix(darkDeep, darkEmerald, silk * 0.68);
    colDark = mix(colDark, darkOchre, ochreMask * 0.22);

    vec3 finalCol = mix(colLight, colDark, uIsDark);

    float edgeX = smoothstep(0.0, 0.24, vUv.x) * smoothstep(1.0, 0.74, vUv.x);
    float edgeY = smoothstep(0.0, 0.26, vUv.y) * smoothstep(1.0, 0.68, vUv.y);
    float ribbonStrength = mix(0.20, 0.38, silk);
    float alpha = edgeX * edgeY * ribbonStrength * mix(0.82, 0.58, uIsDark);

    gl_FragColor = vec4(finalCol, alpha);
  }
`;

function modeToFloat(mode: LookupVisualMode): number {
  if (mode === 'VLOOKUP') return 0;
  if (mode === 'HLOOKUP') return 1;
  return 2;
}

export function HeroThreeMatrix({ theme, mode, paused }: HeroThreeMatrixProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<LookupVisualMode>(mode);
  const themeRef = useRef<ThemeMode>(theme);
  const pausedRef = useRef<boolean>(paused);
  const reducedMotionRef = useRef<boolean>(false);
  const [, setReducedMotion] = useState(false);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    setReducedMotion(mq.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      setReducedMotion(e.matches);
    };

    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();

    const width = Math.max(canvas.clientWidth, 320);
    const height = Math.max(canvas.clientHeight, 320);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, -1.1, 6.2);
    camera.lookAt(0, 0.15, 0);

    // 1. Subtle GLSL Silk Shader Ribbon
    const planeGeom = new THREE.PlaneGeometry(14.5, 9.2, 96, 64);
    const uniforms = {
      uTime: { value: 1.2 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uFlowMode: { value: modeToFloat(modeRef.current) },
      uIsDark: { value: themeRef.current === 'dark' ? 1.0 : 0.0 },
    };

    const shaderMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const silkMesh = new THREE.Mesh(planeGeom, shaderMat);
    silkMesh.rotation.x = -0.52;
    silkMesh.rotation.z = -0.14;
    silkMesh.position.set(0.4, 0.35, 0);
    scene.add(silkMesh);

    // 2. Thin architectural motion graphic lines + coordinate node particles
    const wireGroup = new THREE.Group();
    scene.add(wireGroup);

    const lineCoords: number[] = [];
    const nodeCoords: number[] = [];
    const cols = 7;
    const rows = 4;
    const spanX = 11.2;
    const spanY = 5.4;

    for (let r = 0; r < rows; r++) {
      const y = (r / (rows - 1) - 0.5) * spanY;
      lineCoords.push(-spanX * 0.5, y, -0.4, spanX * 0.5, y, -0.4);
    }
    for (let c = 0; c < cols; c++) {
      const x = (c / (cols - 1) - 0.5) * spanX;
      lineCoords.push(x, -spanY * 0.5, -0.4, x, spanY * 0.5, -0.4);
    }
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c / (cols - 1) - 0.5) * spanX;
        const y = (r / (rows - 1) - 0.5) * spanY;
        nodeCoords.push(x, y, -0.36);
      }
    }

    const lineGeom = new THREE.BufferGeometry();
    lineGeom.setAttribute('position', new THREE.Float32BufferAttribute(lineCoords, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x115e38,
      transparent: true,
      opacity: 0.14,
    });
    const gridLines = new THREE.LineSegments(lineGeom, lineMat);
    wireGroup.add(gridLines);

    const nodesGeom = new THREE.BufferGeometry();
    nodesGeom.setAttribute('position', new THREE.Float32BufferAttribute(nodeCoords, 3));
    const nodesMat = new THREE.PointsMaterial({
      color: 0xa1520b,
      size: 0.075,
      transparent: true,
      opacity: 0.24,
    });
    const gridNodes = new THREE.Points(nodesGeom, nodesMat);
    wireGroup.add(gridNodes);

    wireGroup.rotation.x = -0.36;
    wireGroup.rotation.z = -0.08;
    wireGroup.position.set(0.2, 0.25, -0.5);

    const pointerTarget = new THREE.Vector2(0, 0);

    const handlePointerMove = (ev: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerTarget.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        ((ev.clientY - rect.top) / rect.height) * 2 - 1,
      );
    };

    const handlePointerLeave = () => {
      pointerTarget.set(0, 0);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 0 || h <= 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
    resizeObserver.observe(canvas);

    let rafId = 0;
    let simTime = 1.2;
    let lastTimestamp = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.max(0, Math.min((now - lastTimestamp) / 1000, 0.05));
      lastTimestamp = now;

      const isStatic = pausedRef.current || reducedMotionRef.current;
      if (!isStatic) {
        simTime += dt;
        uniforms.uPointer.value.lerp(pointerTarget, 0.05);
        wireGroup.position.x = 0.2 + Math.sin(simTime * 0.22) * 0.16 + uniforms.uPointer.value.x * 0.18;
        wireGroup.position.y = 0.25 + Math.cos(simTime * 0.18) * 0.12 - uniforms.uPointer.value.y * 0.12;
        wireGroup.rotation.z = -0.08 + Math.sin(simTime * 0.15) * 0.025;
      }

      const isDark = themeRef.current === 'dark';
      lineMat.color.set(isDark ? 0x34d399 : 0x115e38);
      lineMat.opacity = isDark ? 0.16 : 0.12;
      nodesMat.color.set(isDark ? 0xfbbf24 : 0xa1520b);
      nodesMat.opacity = isDark ? 0.28 : 0.22;

      uniforms.uTime.value = simTime;
      const targetFlow = modeToFloat(modeRef.current);
      uniforms.uFlowMode.value += (targetFlow - uniforms.uFlowMode.value) * 0.08;
      const targetDark = isDark ? 1.0 : 0.0;
      uniforms.uIsDark.value += (targetDark - uniforms.uIsDark.value) * 0.14;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      planeGeom.dispose();
      shaderMat.dispose();
      lineGeom.dispose();
      lineMat.dispose();
      nodesGeom.dispose();
      nodesMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full pointer-events-none">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        aria-label={`Latar motion graphic WebGL tipis untuk mode ${mode}`}
      />
    </div>
  );
}
