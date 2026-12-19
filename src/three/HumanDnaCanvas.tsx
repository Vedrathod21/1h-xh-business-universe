import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SKILL_KEYS } from '../model/engine';
import type { HumanUnit } from '../model/types';

interface HumanDnaCanvasProps {
  human: HumanUnit;
}

function detectSoftwareGl(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return false;
  }
}

export function HumanDnaCanvas({ human }: HumanDnaCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const humanRef = useRef(human);

  useEffect(() => {
    humanRef.current = human;
  }, [human]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    try {
      const probe = document.createElement('canvas');
      const ctx = probe.getContext('webgl2') || probe.getContext('webgl');
      if (!ctx) {
        setError('WebGL unavailable');
        return;
      }
      const isSw = detectSoftwareGl(ctx);

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSw,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(isSw ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#040812');
      scene.fog = new THREE.FogExp2('#040812', 0.045);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.72;
      roomEnv.dispose();
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(
        38,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        50
      );
      camera.position.set(0, 3.6, 6.8);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.enablePan = false;
      controls.minDistance = 4.2;
      controls.maxDistance = 12;
      controls.target.set(0, 0.3, 0);
      controls.update();

      scene.add(new THREE.HemisphereLight('#AAB7C8', '#080F1D', 0.95));
      const key = new THREE.DirectionalLight('#F4E4C3', 1.95);
      key.position.set(5, 8, 6);
      scene.add(key);
      const rim = new THREE.DirectionalLight('#6550A0', 1.15);
      rim.position.set(-6, 4, -5);
      scene.add(rim);

      const dnaGroup = new THREE.Group();
      scene.add(dnaGroup);

      // Dynasty Gold vertical intelligence spine
      const spineGeo = new THREE.CylinderGeometry(0.06, 0.06, 3.2, 16);
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#C8A96B',
        metalness: 0.92,
        roughness: 0.22,
        emissive: '#5E4B27',
        emissiveIntensity: 0.28,
      });
      const spine = new THREE.Mesh(spineGeo, goldMat);
      dnaGroup.add(spine);

      // Dedication & Intelligence outer gimbal ring
      const intelRingGeo = new THREE.TorusGeometry(2.2, 0.02, 12, 64);
      const blueMat = new THREE.MeshStandardMaterial({
        color: '#315D91',
        metalness: 0.82,
        roughness: 0.25,
        emissive: '#315D91',
        emissiveIntensity: 0.45,
      });
      const intelRing = new THREE.Mesh(intelRingGeo, blueMat);
      intelRing.rotation.x = Math.PI / 2;
      dnaGroup.add(intelRing);

      // Base ring
      const baseGeo = new THREE.RingGeometry(2.05, 2.15, 64);
      const baseMat = new THREE.MeshBasicMaterial({
        color: '#315D91',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
      });
      const baseRing = new THREE.Mesh(baseGeo, baseMat);
      baseRing.rotation.x = Math.PI / 2;
      baseRing.position.y = -1.55;
      dnaGroup.add(baseRing);

      // 6 Radial Capability Spokes + Tip Nodes
      const spokeGeo = new THREE.CylinderGeometry(0.032, 0.032, 1, 10);
      const tipGeo = new THREE.OctahedronGeometry(0.16, 0);
      const spokeMat = new THREE.MeshStandardMaterial({
        color: '#D9E0E8',
        metalness: 0.74,
        roughness: 0.22,
        emissive: '#315D91',
        emissiveIntensity: 0.32,
      });

      const spokes: Array<{ beam: THREE.Mesh; tip: THREE.Mesh; angle: number }> = [];
      SKILL_KEYS.forEach((_, idx) => {
        const angle = (idx / SKILL_KEYS.length) * Math.PI * 2;
        const beam = new THREE.Mesh(spokeGeo, spokeMat);
        beam.rotation.z = Math.PI / 2;
        const tip = new THREE.Mesh(tipGeo, goldMat);
        dnaGroup.add(beam);
        dnaGroup.add(tip);
        spokes.push({ beam, tip, angle });
      });

      // Crystalline polygon connecting the 6 capability vertices (BufferGeometry)
      const polyPositions = new Float32Array(6 * 3 * 3); // 6 triangles fan to center
      const polyGeo = new THREE.BufferGeometry();
      polyGeo.setAttribute('position', new THREE.BufferAttribute(polyPositions, 3));
      const polyMat = new THREE.MeshPhysicalMaterial({
        color: '#315D91',
        metalness: 0.15,
        roughness: 0.2,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const polyMesh = new THREE.Mesh(polyGeo, polyMat);
      dnaGroup.add(polyMesh);

      const outlinePositions = new Float32Array(7 * 3);
      const outlineGeo = new THREE.BufferGeometry();
      outlineGeo.setAttribute('position', new THREE.BufferAttribute(outlinePositions, 3));
      const outlineMat = new THREE.LineBasicMaterial({ color: '#C8A96B' });
      const outline = new THREE.Line(outlineGeo, outlineMat);
      dnaGroup.add(outline);

      const resizeObserver = new ResizeObserver(() => {
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
      resizeObserver.observe(container);
      renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), false);

      let disposed = false;
      let rafId = 0;
      let timerId = 0;
      let simTime = 0;
      let lastTime = performance.now();

      const scheduleNext = () => {
        if (disposed) return;
        if (isSw) {
          timerId = window.setTimeout(() => {
            if (!disposed) rafId = requestAnimationFrame(tick);
          }, 48);
        } else {
          rafId = requestAnimationFrame(tick);
        }
      };

      const tick = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        simTime += dt;

        const h = humanRef.current;
        dnaGroup.rotation.y = simTime * 0.28;
        spine.scale.y = 0.55 + (h.intelligence / 100) * 0.65;
        intelRing.scale.setScalar(0.65 + (h.dedication / 100) * 0.45);
        intelRing.position.y = -0.35 + (h.execution / 100) * 0.7;

        const polyArr = polyGeo.getAttribute('position').array as Float32Array;
        const outArr = outlineGeo.getAttribute('position').array as Float32Array;

        const pts: Array<[number, number, number]> = [];
        SKILL_KEYS.forEach((k, idx) => {
          const val = Math.max(0.18, h.skills[k] / 100) * 2.15;
          const angle = spokes[idx].angle;
          const x = Math.cos(angle) * val;
          const z = Math.sin(angle) * val;
          const y = 0.25 + (val / 2.15 - 0.5) * 0.9;
          pts.push([x, y, z]);

          const beam = spokes[idx].beam;
          beam.scale.set(1, val, 1);
          beam.position.set(x * 0.5, y * 0.5, z * 0.5);
          beam.rotation.set(0, -angle, Math.PI / 2 - Math.atan2(y, val));

          spokes[idx].tip.position.set(x, y, z);
          spokes[idx].tip.rotation.y = simTime + idx;
        });

        for (let i = 0; i < 6; i++) {
          const p1 = pts[i];
          const p2 = pts[(i + 1) % 6];
          const o = i * 9;
          polyArr[o] = 0;
          polyArr[o + 1] = 0.35;
          polyArr[o + 2] = 0;
          polyArr[o + 3] = p1[0];
          polyArr[o + 4] = p1[1];
          polyArr[o + 5] = p1[2];
          polyArr[o + 6] = p2[0];
          polyArr[o + 7] = p2[1];
          polyArr[o + 8] = p2[2];

          outArr[i * 3] = p1[0];
          outArr[i * 3 + 1] = p1[1];
          outArr[i * 3 + 2] = p1[2];
        }
        outArr[18] = pts[0][0];
        outArr[19] = pts[0][1];
        outArr[20] = pts[0][2];

        polyGeo.getAttribute('position').needsUpdate = true;
        polyGeo.computeVertexNormals();
        outlineGeo.getAttribute('position').needsUpdate = true;

        controls.update();
        renderer.render(scene, camera);
        scheduleNext();
      };

      scheduleNext();

      return () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        clearTimeout(timerId);
        resizeObserver.disconnect();
        controls.dispose();
        spineGeo.dispose();
        goldMat.dispose();
        intelRingGeo.dispose();
        blueMat.dispose();
        baseGeo.dispose();
        baseMat.dispose();
        spokeGeo.dispose();
        tipGeo.dispose();
        spokeMat.dispose();
        polyGeo.dispose();
        polyMat.dispose();
        outlineGeo.dispose();
        outlineMat.dispose();
        envRT.dispose();
        renderer.dispose();
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to initialize 3D DNA viewport');
      return undefined;
    }
  }, []);

  if (error) {
    return (
      <div className="w-full h-[290px] rounded-[14px] border border-[#252F3D] bg-[#040812] flex items-center justify-center text-xs text-[#929CAB]">
        {error}
      </div>
    );
  }

  return (
    <div className="relative w-full h-[290px] rounded-[14px] overflow-hidden border border-[#252F3D] bg-[#040812]">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-2.5 left-3.5 text-[10.5px] font-mono text-[#929CAB]">
        3D Capability Fingerprint · Drag to rotate
      </div>
    </div>
  );
}
