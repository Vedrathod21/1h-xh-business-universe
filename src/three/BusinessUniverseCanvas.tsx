import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { CINEMATIC_SCENES, TIME_STAGES } from '../model/universeData';
import type { UniverseMapMode } from '../model/universeData';
import type { BottleneckEntry, ModelEvaluation } from '../model/types';
import type { FormalV2Config, FormalV2Result } from '../model/v2Math';

export interface UniverseNodeInfo {
  id: string;
  label: string;
  category:
    | 'Human'
    | 'Intelligence'
    | 'Skill'
    | 'Execution'
    | 'Asset'
    | 'Trust'
    | 'Belief'
    | 'Brand'
    | 'Expansion'
    | 'System'
    | 'Opportunity'
    | 'Capital';
  score: number;
  formula: string;
  description: string;
  color: string;
}

interface BusinessUniverseCanvasProps {
  mapMode: UniverseMapMode;
  onChangeMapMode?: (mode: UniverseMapMode) => void;
  timeStage: number; // 0..8
  activeSceneId?: number | null; // 1..15
  evaluation: ModelEvaluation;
  v2Result: FormalV2Result;
  v2Config: FormalV2Config;
  bottlenecks: BottleneckEntry[];
  onSelectNode?: (node: UniverseNodeInfo | null) => void;
  heightClass?: string;
  showDock?: boolean;
  defaultDockOpen?: boolean;
}

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _mat4 = new THREE.Matrix4();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();

const MAP_MODES: Array<{ id: UniverseMapMode; label: string }> = [
  { id: 'complete', label: 'Complete' },
  { id: 'human', label: 'Human Network' },
  { id: 'asset', label: 'Assets' },
  { id: 'trust', label: 'Trust' },
  { id: 'brand', label: 'Brand' },
  { id: 'expansion', label: 'Expansion' },
];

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

function modeMatchesCategory(mode: UniverseMapMode, category: UniverseNodeInfo['category']): boolean {
  if (mode === 'complete') return true;
  if (mode === 'human') return ['Human', 'Intelligence', 'Skill', 'Execution'].includes(category);
  if (mode === 'asset') return ['Asset', 'Capital', 'System', 'Execution'].includes(category);
  if (mode === 'trust') return ['Trust', 'Belief', 'System', 'Asset'].includes(category);
  if (mode === 'brand') return ['Brand', 'Opportunity', 'Asset', 'Trust'].includes(category);
  if (mode === 'expansion') return ['Expansion', 'Opportunity', 'Brand', 'Capital'].includes(category);
  return true;
}

function buildNodes(
  evaluation: ModelEvaluation,
  v2Result: FormalV2Result,
  v2Config: FormalV2Config
): UniverseNodeInfo[] {
  return [
    {
      id: 'node-human',
      label: `Human Core (${evaluation.humanCount}H)`,
      category: 'Human',
      score: Math.round(Math.min(100, evaluation.capabilityFit)),
      formula: 'Hᵢ = Iᵢ^wI · Sᵢ^wS · Dᵢ^wD · Pᵢ^wP',
      description: 'Active human profiles anchoring collective intelligence, skills, and dedication.',
      color: '#D9E0E8',
    },
    {
      id: 'node-intel',
      label: 'Intelligence Types',
      category: 'Intelligence',
      score: Math.round(Math.min(100, evaluation.skillCoverage)),
      formula: 'Iᵢ → Type → Specification',
      description: 'Analytical, Systems, Creative, Strategic, Social, and Operational specialization.',
      color: '#315D91',
    },
    {
      id: 'node-skill',
      label: 'Skill Architecture',
      category: 'Skill',
      score: Math.round(Math.min(100, evaluation.skillCoverage)),
      formula: 'Sᵢ = 0.55·Peak + 0.45·Avg',
      description: 'Six complementary skill domains driving pairwise complementarity Cᵢⱼ.',
      color: '#AAB7C8',
    },
    {
      id: 'node-exec',
      label: 'Execution Engine',
      category: 'Execution',
      score: Math.round(Math.min(100, evaluation.executionEngineScore)),
      formula: 'EVᵢ = Hᵢ × Eᵢ',
      description: 'Converts planned capability into measurable work, results, data, and experience.',
      color: '#6550A0',
    },
    {
      id: 'node-asset',
      label: 'Asset Portfolio',
      category: 'Asset',
      score: Math.round(Math.min(100, v2Result.assetTotalA * 52)),
      formula: 'A = A_existing + (CV × Q × R)',
      description: 'Financial, IP/Knowledge, Tech/System, Network, Brand, and Community assets.',
      color: '#C8A96B',
    },
    {
      id: 'node-capital',
      label: 'Financial Capital (A_f)',
      category: 'Capital',
      score: v2Config.sixAssets.af,
      formula: 'FG = BP × GM',
      description: 'Liquid reserves and reinvestment fuel sustaining expansion cycles.',
      color: '#DFC58F',
    },
    {
      id: 'node-trust',
      label: 'External Trust (Tₑ)',
      category: 'Trust',
      score: v2Config.externalTrustTe,
      formula: 'T = Tₑ × Tᵢ  ·  AT = A × T',
      description: 'External market, customer, and partner confidence multiplying asset value.',
      color: '#F4F3EF',
    },
    {
      id: 'node-belief',
      label: 'Internal Belief (Tᵢ)',
      category: 'Belief',
      score: v2Config.internalBeliefTi,
      formula: 'Tᵢ = Internal Conviction',
      description: 'Team conviction and commitment governing execution reliability under pressure.',
      color: '#D9E0E8',
    },
    {
      id: 'node-brand',
      label: 'Personal Brand (B)',
      category: 'Brand',
      score: Math.round(v2Result.brandB * 100),
      formula: 'B = P_b × Q_b  ·  Brand ↔ Assets',
      description: 'Recognition and proof-backed credibility driving inbound deal flow.',
      color: '#C8A96B',
    },
    {
      id: 'node-expand',
      label: 'Expansion Surface (Xₚ)',
      category: 'Expansion',
      score: Math.round(Math.min(100, (v2Config.reachRe + v2Config.opportunityO + v2Config.conversionCa) / 3)),
      formula: 'Xₚ = Rₑ × O × Cₐ',
      description: 'Market reach, opportunity access, and conversion converting brand to scale.',
      color: '#315D91',
    },
    {
      id: 'node-system',
      label: 'Coordination System',
      category: 'System',
      score: Math.round(evaluation.coordinationFactor * 100),
      formula: 'Kᵢⱼ = Coord · Comm Discipline',
      description: 'SOPs, planning rigor, and communication cadence reducing friction drag.',
      color: '#AAB7C8',
    },
    {
      id: 'node-opp',
      label: 'Opportunity Flow',
      category: 'Opportunity',
      score: v2Config.opportunityO,
      formula: 'BE = B × Xₚ',
      description: 'High-leverage partnerships, inbound leads, and asymmetric upside created by brand.',
      color: '#6550A0',
    },
  ];
}

function mapBottleneckToCategory(key?: string): UniverseNodeInfo['category'] | null {
  if (!key) return null;
  if (key === 'capabilityFit') return 'Skill';
  if (key === 'planningQuality' || key === 'coordinationDiscipline' || key === 'communicationQuality') return 'System';
  if (key === 'executionSystem') return 'Execution';
  if (key === 'assets') return 'Asset';
  if (key === 'trust') return 'Trust';
  if (key === 'belief') return 'Belief';
  if (key === 'personalBrand') return 'Brand';
  if (key === 'expansion') return 'Expansion';
  return null;
}

interface NodeRig {
  info: UniverseNodeInfo;
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  coreMat: THREE.MeshStandardMaterial;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  hitMesh: THREE.Mesh;
  baseRadius: number;
  baseAngle: number;
  baseY: number;
  phase: number;
}

export function BusinessUniverseCanvas({
  mapMode,
  onChangeMapMode,
  timeStage,
  activeSceneId = null,
  evaluation,
  v2Result,
  v2Config,
  bottlenecks,
  onSelectNode,
  heightClass = 'h-[480px] lg:h-[560px]',
  showDock = true,
  defaultDockOpen = true,
}: BusinessUniverseCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [paused, setPaused] = useState(false);
  const [dockOpen, setDockOpen] = useState(defaultDockOpen);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const stateRef = useRef({
    mapMode,
    timeStage,
    activeSceneId,
    paused,
    selectedId,
    bottleneckCat: mapBottleneckToCategory(bottlenecks[0]?.key),
    nodes: buildNodes(evaluation, v2Result, v2Config),
    onSelectNode,
    resetRequested: false,
    cameraTargetGoal: new THREE.Vector3(0, 1.4, 0),
    cameraPosGoal: new THREE.Vector3(0, 9.2, 16.2),
    transitionActive: false,
  });

  // Sync live React props into mutable ref without recreating the WebGL context
  useEffect(() => {
    stateRef.current.mapMode = mapMode;
  }, [mapMode]);

  useEffect(() => {
    stateRef.current.timeStage = timeStage;
  }, [timeStage]);

  useEffect(() => {
    stateRef.current.paused = paused;
  }, [paused]);

  useEffect(() => {
    stateRef.current.selectedId = selectedId;
  }, [selectedId]);

  useEffect(() => {
    stateRef.current.bottleneckCat = mapBottleneckToCategory(bottlenecks[0]?.key);
    stateRef.current.nodes = buildNodes(evaluation, v2Result, v2Config);
  }, [evaluation, v2Result, v2Config, bottlenecks]);

  useEffect(() => {
    stateRef.current.onSelectNode = onSelectNode;
  }, [onSelectNode]);

  useEffect(() => {
    if (activeSceneId) {
      const scene = CINEMATIC_SCENES.find((s) => s.id === activeSceneId);
      if (scene) {
        stateRef.current.cameraPosGoal.set(...scene.cameraPos);
        stateRef.current.cameraTargetGoal.set(...scene.cameraTarget);
        stateRef.current.transitionActive = true;
      }
    }
  }, [activeSceneId]);

  // Keyboard toggle 'H' for dock collapse
  useEffect(() => {
    if (!showDock) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showDock]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const probeCanvas = document.createElement('canvas');
      const probeCtx = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (!probeCtx) {
        setWebglError('WebGL is unavailable in this browser environment.');
        return;
      }
      const isSw = detectSoftwareGl(probeCtx);
      renderer = new THREE.WebGLRenderer({
        antialias: !isSw,
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.setPixelRatio(isSw ? 1 : Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.shadowMap.enabled = !isSw;
      if (!isSw) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#030509');
      scene.fog = new THREE.FogExp2('#030509', 0.022);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      const envRT = pmrem.fromScene(roomEnv, 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.65;
      roomEnv.dispose();
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(
        42,
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        0.1,
        140
      );
      camera.position.set(0, 9.2, 16.2);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.target.set(0, 1.4, 0);
      controls.minDistance = 5.5;
      controls.maxDistance = 30;
      controls.maxPolarAngle = Math.PI * 0.485;
      controls.update();

      const onControlsStart = () => {
        stateRef.current.transitionActive = false;
      };
      controls.addEventListener('start', onControlsStart);

      // Lighting: Eternal Ivory/Gold warm key + Cosmic Blue hemi + Nebula Violet rim
      const hemi = new THREE.HemisphereLight('#AAB7C8', '#080F1D', 0.85);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight('#F4E4C3', 2.05);
      keyLight.position.set(12, 18, 10);
      if (!isSw) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 2;
        keyLight.shadow.camera.far = 45;
        keyLight.shadow.camera.left = -16;
        keyLight.shadow.camera.right = 16;
        keyLight.shadow.camera.top = 16;
        keyLight.shadow.camera.bottom = -16;
        keyLight.shadow.bias = -0.0005;
      }
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#6550A0', 1.15);
      rimLight.position.set(-14, 10, -12);
      scene.add(rimLight);

      // Ground architectural plane & radial celestial grid
      const groundGeo = new THREE.CircleGeometry(42, 64);
      const groundMat = new THREE.MeshStandardMaterial({
        color: '#050912',
        metalness: 0.48,
        roughness: 0.72,
      });
      const ground = new THREE.Mesh(groundGeo, groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -0.02;
      ground.receiveShadow = !isSw;
      scene.add(ground);

      const polarGrid = new THREE.PolarGridHelper(13, 12, 5, 64, 0x315d91, 0x162032);
      polarGrid.position.y = 0.01;
      scene.add(polarGrid);

      // Disposables collector
      const disposableGeos: THREE.BufferGeometry[] = [groundGeo];
      const disposableMats: THREE.Material[] = [groundMat];

      // === Central Intelligence Hub (Composite Architectural Group) ===
      const hubGroup = new THREE.Group();
      scene.add(hubGroup);

      const plinthGeo = new THREE.CylinderGeometry(1.75, 2.15, 0.36, 48);
      const plinthMat = new THREE.MeshStandardMaterial({
        color: '#080F1D',
        metalness: 0.74,
        roughness: 0.3,
      });
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.y = 0.18;
      plinth.castShadow = !isSw;
      plinth.receiveShadow = !isSw;
      hubGroup.add(plinth);
      disposableGeos.push(plinthGeo);
      disposableMats.push(plinthMat);

      const goldCollarGeo = new THREE.TorusGeometry(1.74, 0.045, 16, 64);
      const goldMat = new THREE.MeshStandardMaterial({
        color: '#C8A96B',
        metalness: 0.92,
        roughness: 0.22,
        emissive: '#5E4B27',
        emissiveIntensity: 0.35,
      });
      const goldCollar = new THREE.Mesh(goldCollarGeo, goldMat);
      goldCollar.rotation.x = Math.PI / 2;
      goldCollar.position.y = 0.36;
      hubGroup.add(goldCollar);
      disposableGeos.push(goldCollarGeo);
      disposableMats.push(goldMat);

      const coreGeo = new THREE.OctahedronGeometry(0.95, 1);
      const coreMat = new THREE.MeshStandardMaterial({
        color: '#315D91',
        metalness: 0.68,
        roughness: 0.2,
        emissive: '#315D91',
        emissiveIntensity: 0.75,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.y = 1.9;
      hubGroup.add(coreMesh);
      disposableGeos.push(coreGeo);
      disposableMats.push(coreMat);

      // Glass Dome surrounding core (depthWrite: false for clean transparency)
      const domeGeo = new THREE.SphereGeometry(1.48, 36, 24);
      const domeMat = new THREE.MeshPhysicalMaterial({
        color: '#D9E0E8',
        metalness: 0.08,
        roughness: 0.08,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      });
      const dome = new THREE.Mesh(domeGeo, domeMat);
      dome.position.y = 1.9;
      hubGroup.add(dome);
      disposableGeos.push(domeGeo);
      disposableMats.push(domeMat);

      const orbitRingAGeo = new THREE.TorusGeometry(2.1, 0.025, 12, 80);
      const orbitRingA = new THREE.Mesh(orbitRingAGeo, goldMat);
      orbitRingA.position.y = 1.9;
      orbitRingA.rotation.x = Math.PI * 0.38;
      hubGroup.add(orbitRingA);
      disposableGeos.push(orbitRingAGeo);

      const orbitRingBGeo = new THREE.TorusGeometry(2.45, 0.018, 12, 80);
      const blueRingMat = new THREE.MeshStandardMaterial({
        color: '#AAB7C8',
        metalness: 0.85,
        roughness: 0.22,
        emissive: '#315D91',
        emissiveIntensity: 0.48,
      });
      const orbitRingB = new THREE.Mesh(orbitRingBGeo, blueRingMat);
      orbitRingB.position.y = 1.9;
      orbitRingB.rotation.x = -Math.PI * 0.3;
      orbitRingB.rotation.y = Math.PI * 0.2;
      hubGroup.add(orbitRingB);
      disposableGeos.push(orbitRingBGeo);
      disposableMats.push(blueRingMat);

      // === Ambient Architectural Monolith Horizon (InstancedMesh) ===
      const towerCount = 56;
      const towerGeo = new THREE.BoxGeometry(1, 1, 1);
      const towerMat = new THREE.MeshStandardMaterial({
        color: '#0E1726',
        metalness: 0.62,
        roughness: 0.42,
      });
      const towers = new THREE.InstancedMesh(towerGeo, towerMat, towerCount);
      towers.frustumCulled = false;
      const towerSeeds: Array<{ angle: number; dist: number; w: number; d: number; h: number }> = [];
      for (let i = 0; i < towerCount; i++) {
        const angle = (i / towerCount) * Math.PI * 2 + (i % 3) * 0.04;
        const dist = 16.5 + ((i * 7) % 11) * 1.15;
        const w = 0.85 + ((i * 5) % 5) * 0.28;
        const d = 0.85 + ((i * 3) % 4) * 0.26;
        const h = 1.6 + ((i * 11) % 9) * 0.95;
        towerSeeds.push({ angle, dist, w, d, h });
      }
      scene.add(towers);
      disposableGeos.push(towerGeo);
      disposableMats.push(towerMat);

      // === Subtle Starfield / Telemetry Dust (Points) ===
      const starCount = 260;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        const r = 14 + Math.random() * 24;
        const th = Math.random() * Math.PI * 2;
        const y = 2 + Math.random() * 14;
        starPos[i * 3] = Math.cos(th) * r;
        starPos[i * 3 + 1] = y;
        starPos[i * 3 + 2] = Math.sin(th) * r;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        color: '#D9E0E8',
        size: 0.13,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
      });
      const stars = new THREE.Points(starGeo, starMat);
      stars.frustumCulled = false;
      scene.add(stars);
      disposableGeos.push(starGeo);
      disposableMats.push(starMat);

      // === 12-Category Ecosystem Nodes ===
      const nodeRigs: NodeRig[] = [];
      const hitMeshes: THREE.Mesh[] = [];
      const nodeSphereGeo = new THREE.IcosahedronGeometry(0.42, 1);
      const nodePillarGeo = new THREE.CylinderGeometry(0.035, 0.055, 1, 10);
      const haloGeo = new THREE.RingGeometry(0.58, 0.72, 32);
      const hitGeo = new THREE.SphereGeometry(0.72, 10, 10);
      const pillarMat = new THREE.MeshStandardMaterial({
        color: '#334155',
        metalness: 0.7,
        roughness: 0.35,
      });
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      disposableGeos.push(nodeSphereGeo, nodePillarGeo, haloGeo, hitGeo);
      disposableMats.push(pillarMat, hitMat);

      const initialNodes = stateRef.current.nodes;
      initialNodes.forEach((info, i) => {
        const ringIndex = i % 2 === 0 ? 0 : 1;
        const baseRadius = ringIndex === 0 ? 5.2 : 8.4;
        const baseAngle = (i / initialNodes.length) * Math.PI * 2;
        const baseY = ringIndex === 0 ? 1.85 : 1.45;

        const group = new THREE.Group();
        const nodeColor = new THREE.Color(info.color);
        const cMat = new THREE.MeshStandardMaterial({
          color: nodeColor,
          metalness: 0.65,
          roughness: 0.24,
          emissive: nodeColor,
          emissiveIntensity: 0.42,
        });
        const cMesh = new THREE.Mesh(nodeSphereGeo, cMat);
        cMesh.castShadow = !isSw;
        group.add(cMesh);

        const hMat = new THREE.MeshBasicMaterial({
          color: '#D4AF37',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.45,
          depthWrite: false,
        });
        const hMesh = new THREE.Mesh(haloGeo, hMat);
        hMesh.rotation.x = Math.PI / 2;
        group.add(hMesh);

        const pMesh = new THREE.Mesh(nodePillarGeo, pillarMat);
        pMesh.position.y = -0.5;
        pMesh.name = 'pillar';
        group.add(pMesh);

        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        hitMesh.userData.nodeId = info.id;
        group.add(hitMesh);
        hitMeshes.push(hitMesh);

        scene.add(group);
        disposableMats.push(cMat, hMat);

        nodeRigs.push({
          info,
          group,
          coreMesh: cMesh,
          coreMat: cMat,
          haloMesh: hMesh,
          haloMat: hMat,
          hitMesh,
          baseRadius,
          baseAngle,
          baseY,
          phase: i * 0.62,
        });
      });

      // === Dynamic Synergy Link Lines (Hub -> Nodes + Ring Cross-Links) ===
      const maxLinks = nodeRigs.length * 2;
      const linkPositions = new Float32Array(maxLinks * 2 * 3);
      const linkColors = new Float32Array(maxLinks * 2 * 3);
      const linkGeo = new THREE.BufferGeometry();
      linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPositions, 3));
      linkGeo.setAttribute('color', new THREE.BufferAttribute(linkColors, 3));
      const linkMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      });
      const linkLines = new THREE.LineSegments(linkGeo, linkMat);
      linkLines.frustumCulled = false;
      scene.add(linkLines);
      disposableGeos.push(linkGeo);
      disposableMats.push(linkMat);

      // Raycasting click-to-inspect
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let downX = 0;
      let downY = 0;

      const onPointerDown = (e: PointerEvent) => {
        downX = e.clientX;
        downY = e.clientY;
      };

      const onPointerUp = (e: PointerEvent) => {
        if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const id = hits[0].object.userData.nodeId as string;
          const match = stateRef.current.nodes.find((n) => n.id === id) || null;
          setSelectedId(id);
          stateRef.current.onSelectNode?.(match);
        } else {
          setSelectedId(null);
          stateRef.current.onSelectNode?.(null);
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      // Context loss listeners
      const onContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const onContextRestored = () => {
        setContextLost(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

      // Responsive ResizeObserver
      const resizeObserver = new ResizeObserver(() => {
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      });
      resizeObserver.observe(container);
      renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), false);

      // Software-GL-safe animation loop
      let rafId = 0;
      let timerId = 0;
      let disposed = false;
      let lastTime = performance.now();
      let simTime = 0;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const scheduleNext = () => {
        if (disposed) return;
        if (isSw) {
          timerId = window.setTimeout(() => {
            if (!disposed) rafId = requestAnimationFrame(tick);
          }, 42);
        } else {
          rafId = requestAnimationFrame(tick);
        }
      };

      const tick = (now: number) => {
        if (disposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const st = stateRef.current;
        const stage = TIME_STAGES[Math.max(0, Math.min(TIME_STAGES.length - 1, st.timeStage))];

        if (!st.paused && !reducedMotion) {
          simTime += dt;
        }

        // Camera reset or cinematic choreography (smooth damp)
        if (st.resetRequested) {
          st.cameraPosGoal.set(0, 9.2, 16.2);
          st.cameraTargetGoal.set(0, 1.4, 0);
          st.transitionActive = true;
          st.resetRequested = false;
        }

        if (st.transitionActive) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, st.cameraPosGoal.x, 3.2, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, st.cameraPosGoal.y, 3.2, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, st.cameraPosGoal.z, 3.2, dt);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, st.cameraTargetGoal.x, 3.6, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, st.cameraTargetGoal.y, 3.6, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, st.cameraTargetGoal.z, 3.6, dt);
          if (camera.position.distanceTo(st.cameraPosGoal) < 0.08) {
            st.transitionActive = false;
          }
        }

        // Animate hub core and orbital rings
        coreMesh.rotation.y = simTime * 0.45;
        coreMesh.rotation.x = Math.sin(simTime * 0.35) * 0.22;
        const hubScale = 0.85 + stage.skylineScale * 0.25;
        coreMesh.scale.setScalar(hubScale);
        orbitRingA.rotation.z = simTime * 0.28;
        orbitRingB.rotation.z = -simTime * 0.22;

        // Update skyline towers based on temporal evolution T0..T8
        const sScale = stage.skylineScale;
        for (let i = 0; i < towerCount; i++) {
          const ts = towerSeeds[i];
          const height = Math.max(0.18, ts.h * sScale);
          _vec3A.set(Math.cos(ts.angle) * ts.dist, height * 0.5, Math.sin(ts.angle) * ts.dist);
          _quat.setFromAxisAngle(_vec3B.set(0, 1, 0), -ts.angle);
          _scale.set(ts.w, height, ts.d);
          _mat4.compose(_vec3A, _quat, _scale);
          towers.setMatrixAt(i, _mat4);
        }
        towers.instanceMatrix.needsUpdate = true;

        // Position & highlight 12 ecosystem nodes + update synergy lines
        const posAttr = linkGeo.getAttribute('position') as THREE.BufferAttribute;
        const colAttr = linkGeo.getAttribute('color') as THREE.BufferAttribute;
        let lineIdx = 0;

        for (let i = 0; i < nodeRigs.length; i++) {
          const rig = nodeRigs[i];
          const liveInfo = st.nodes[i] || rig.info;
          const active = modeMatchesCategory(st.mapMode, liveInfo.category);
          const isBottleneck = st.bottleneckCat === liveInfo.category;
          const isSelected = st.selectedId === liveInfo.id;

          const angle = rig.baseAngle + simTime * (0.045 + (i % 2) * 0.015);
          const radius = rig.baseRadius * (0.72 + stage.networkDensity * 0.34);
          const y = rig.baseY + Math.sin(simTime * 0.9 + rig.phase) * 0.22 + (liveInfo.score / 100) * 1.1;

          rig.group.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);

          const targetScale = (0.75 + (liveInfo.score / 100) * 0.65) * (active ? 1 : 0.62) * (isSelected ? 1.25 : 1);
          rig.coreMesh.scale.setScalar(targetScale);
          rig.coreMesh.rotation.y = simTime * 0.55 + rig.phase;

          // Update pillar reaching cleanly to ground
          const pillar = rig.group.getObjectByName('pillar') as THREE.Mesh | undefined;
          if (pillar) {
            pillar.scale.set(1, Math.max(0.2, y), 1);
            pillar.position.y = -y * 0.5;
          }

          if (isBottleneck) {
            rig.coreMat.color.set('#EF4444');
            rig.coreMat.emissive.set('#DC2626');
            rig.coreMat.emissiveIntensity = 0.9;
            rig.haloMat.color.set('#EF4444');
            rig.haloMat.opacity = 0.85;
            rig.haloMesh.scale.setScalar(1.15 + Math.sin(simTime * 2.5) * 0.12);
          } else {
            _color.set(liveInfo.color);
            rig.coreMat.color.copy(_color);
            rig.coreMat.emissive.copy(_color);
            rig.coreMat.emissiveIntensity = active ? (isSelected ? 0.92 : 0.42) : 0.1;
            rig.haloMat.color.set(isSelected ? '#C8A96B' : active ? '#AAB7C8' : '#252F3D');
            rig.haloMat.opacity = isSelected ? 0.92 : active ? 0.38 : 0.14;
            rig.haloMesh.scale.setScalar(isSelected ? 1.3 : 1);
          }

          // Hub -> Node connection line
          const pArr = posAttr.array as Float32Array;
          const cArr = colAttr.array as Float32Array;
          const baseOffset = lineIdx * 6;
          pArr[baseOffset] = 0;
          pArr[baseOffset + 1] = 1.9;
          pArr[baseOffset + 2] = 0;
          pArr[baseOffset + 3] = rig.group.position.x;
          pArr[baseOffset + 4] = rig.group.position.y;
          pArr[baseOffset + 5] = rig.group.position.z;

          if (isBottleneck) {
            _color.set('#DC2626');
          } else if (active) {
            _color.set(i % 2 === 0 ? '#315D91' : '#C8A96B');
          } else {
            _color.set('#182233');
          }
          cArr[baseOffset] = _color.r;
          cArr[baseOffset + 1] = _color.g;
          cArr[baseOffset + 2] = _color.b;
          cArr[baseOffset + 3] = _color.r;
          cArr[baseOffset + 4] = _color.g;
          cArr[baseOffset + 5] = _color.b;
          lineIdx++;
        }

        // Cross-ring synergy links between adjacent nodes (scaled by density)
        const crossCount = Math.max(2, Math.floor(nodeRigs.length * stage.networkDensity));
        for (let i = 0; i < crossCount && lineIdx < maxLinks; i++) {
          const a = nodeRigs[i];
          const b = nodeRigs[(i + 1) % nodeRigs.length];
          const pArr = posAttr.array as Float32Array;
          const cArr = colAttr.array as Float32Array;
          const baseOffset = lineIdx * 6;
          pArr[baseOffset] = a.group.position.x;
          pArr[baseOffset + 1] = a.group.position.y;
          pArr[baseOffset + 2] = a.group.position.z;
          pArr[baseOffset + 3] = b.group.position.x;
          pArr[baseOffset + 4] = b.group.position.y;
          pArr[baseOffset + 5] = b.group.position.z;

          const bothActive =
            modeMatchesCategory(st.mapMode, (st.nodes[i] || a.info).category) &&
            modeMatchesCategory(st.mapMode, (st.nodes[(i + 1) % nodeRigs.length] || b.info).category);
          _color.set(bothActive ? '#C8A96B' : '#182233');
          cArr[baseOffset] = _color.r * 0.65;
          cArr[baseOffset + 1] = _color.g * 0.65;
          cArr[baseOffset + 2] = _color.b * 0.65;
          cArr[baseOffset + 3] = _color.r * 0.65;
          cArr[baseOffset + 4] = _color.g * 0.65;
          cArr[baseOffset + 5] = _color.b * 0.65;
          lineIdx++;
        }

        linkGeo.setDrawRange(0, lineIdx * 2);
        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;

        stars.rotation.y = simTime * 0.012;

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
        controls.removeEventListener('start', onControlsStart);
        controls.dispose();
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
        disposableGeos.forEach((g) => g.dispose());
        disposableMats.forEach((m) => m.dispose());
        envRT.dispose();
        renderer.dispose();
      };
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'Unable to initialize 3D WebGL view.');
      return undefined;
    }
  }, []);

  if (webglError) {
    return (
      <div
        className={`relative w-full ${heightClass} rounded-[14px] border border-[#252F3D] bg-[#080F1D] flex flex-col items-center justify-center p-6 text-center`}
      >
        <p className="font-display text-lg font-medium text-[#F4F3EF]">3D Universe Unavailable</p>
        <p className="mt-1.5 text-xs text-[#929CAB] max-w-sm">{webglError}</p>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${heightClass} rounded-[14px] overflow-hidden border border-[#252F3D] bg-[#030509]`}>
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {contextLost && (
        <div className="absolute inset-0 bg-[#030509]/95 flex flex-col items-center justify-center text-center p-6">
          <p className="font-display text-lg font-medium text-[#C8A96B]">WebGL Context Interrupted</p>
          <p className="mt-1 text-xs text-[#929CAB]">Restoring the Cloud Dynasty 3D Universe viewport…</p>
        </div>
      )}

      {/* Subtle corner orientation label (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-3.5 left-4 text-[10.5px] font-mono tracking-[0.06em] text-[#929CAB]">
        Drag to orbit · Scroll to zoom · Click any node
      </div>

      {/* Collapsible Bottom Control Dock (solid semi-opaque surface, NO backdrop-filter) */}
      {showDock && (
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between gap-2 pointer-events-none">
          {dockOpen ? (
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-[10px] border border-[#252F3D] bg-[#080F1D]/95">
              {onChangeMapMode && (
                <div className="flex flex-wrap items-center gap-1 pr-2 mr-1 border-r border-[#252F3D]">
                  {MAP_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onChangeMapMode(m.id)}
                      className={`font-nav px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors ${
                        mapMode === m.id
                          ? 'bg-[#315D91] text-[#F4F3EF]'
                          : 'text-[#929CAB] hover:text-[#F4F3EF] hover:bg-[#101827]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="font-nav inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#D9E0E8] hover:text-[#F4F3EF] hover:bg-[#101827] rounded-md transition-colors"
              >
                {paused ? <Play className="w-3 h-3 text-[#C8A96B]" /> : <Pause className="w-3 h-3 text-[#AAB7C8]" />}
                <span>{paused ? 'Resume' : 'Pause'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  stateRef.current.resetRequested = true;
                }}
                className="font-nav inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#D9E0E8] hover:text-[#F4F3EF] hover:bg-[#101827] rounded-md transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                onClick={() => setDockOpen(false)}
                className="font-nav px-2 py-1 text-[11px] font-medium text-[#929CAB] hover:text-[#F4F3EF] rounded-md transition-colors"
              >
                Hide Controls
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setDockOpen(true)}
              className="pointer-events-auto font-nav inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[#252F3D] bg-[#080F1D]/95 text-[11px] font-medium text-[#D9E0E8] hover:text-[#F4F3EF] hover:border-[#C8A96B]/60 transition-colors"
            >
              <SlidersHorizontal className="w-3 h-3 text-[#C8A96B]" />
              <span>Show Controls</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
