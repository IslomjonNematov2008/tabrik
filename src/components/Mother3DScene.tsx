import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ChevronDown, ChevronUp, RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";

type CameraPresetId = "hero" | "bouquet" | "plaque" | "top";
type LightingMoodId = "golden" | "ivory" | "candle";

interface Mother3DSceneProps {
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onOpenLyrics: () => void;
}

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { label: "Markaziy", pos: [0, 3.1, 6.2], target: [0, 1.5, 0] },
  bouquet: { label: "Guldasta", pos: [2.4, 3.2, 3.2], target: [0, 2.2, 0] },
  plaque: { label: "Medalyon", pos: [0.3, 1.35, 3.4], target: [0, 0.85, 0.7] },
  top: { label: "Yuqoridan", pos: [0.01, 6.4, 1.4], target: [0, 1.7, 0] },
};

const LIGHTING_MOODS: Record<
  LightingMoodId,
  { label: string; bg: number; keyColor: number; keyInt: number; rimColor: number; petalColor: number }
> = {
  golden: {
    label: "Oltin Shom",
    bg: 0x0e0b11,
    keyColor: 0xffe4b5,
    keyInt: 2.8,
    rimColor: 0xf4b96a,
    petalColor: 0xf2b5b8,
  },
  ivory: {
    label: "Oq Marvarid",
    bg: 0x151319,
    keyColor: 0xfff8ef,
    keyInt: 3.1,
    rimColor: 0xd8c39e,
    petalColor: 0xfbf4ee,
  },
  candle: {
    label: "Kechki Sham",
    bg: 0x09070b,
    keyColor: 0xffc778,
    keyInt: 2.4,
    rimColor: 0xe67e73,
    petalColor: 0xe89ba2,
  },
};

// Pre-allocated math helpers outside render loop
const _dummyObj = new THREE.Object3D();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement("canvas");
    const gl = probeCanvas.getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createPlaqueTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, "#1c1619");
  grad.addColorStop(0.5, "#2b2024");
  grad.addColorStop(1, "#181316");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Ornamental double border
  ctx.strokeStyle = "#d9b061";
  ctx.lineWidth = 8;
  ctx.strokeRect(24, 24, 976, 464);
  ctx.strokeStyle = "rgba(217, 176, 97, 0.45)";
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, 940, 428);

  ctx.textAlign = "center";
  ctx.fillStyle = "#e5c887";
  ctx.font = "600 34px Georgia, serif";
  ctx.fillText("TUG'ILGAN KUNINGIZ MUBORAK", 512, 138);

  ctx.fillStyle = "#fff8ee";
  ctx.font = "700 94px Georgia, serif";
  ctx.fillText("XAMIDAXON", 512, 260);

  ctx.fillStyle = "#d9b061";
  ctx.font = "500 42px monospace";
  ctx.fillText("26.11.1984  ·  42 YOSH", 512, 344);

  ctx.fillStyle = "rgba(255, 248, 238, 0.78)";
  ctx.font = "italic 30px Georgia, serif";
  ctx.fillText("Ikromjon · Islomjon · Abubakir · Rayyonaxon", 512, 416);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createMarbleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#efe8dc";
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 48; i++) {
    ctx.strokeStyle =
      i % 2 === 0 ? "rgba(182, 155, 118, 0.14)" : "rgba(255, 255, 255, 0.3)";
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    let y = (i / 48) * 512;
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      y += Math.sin(x * 0.02 + i) * 7;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildSculptedRose(
  petalMat: THREE.MeshPhysicalMaterial,
  goldMat: THREE.MeshStandardMaterial,
  stemMat: THREE.MeshStandardMaterial,
  scale = 1
): THREE.Group {
  const roseGroup = new THREE.Group();

  // Stem
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.05, 0.45, 0.02),
    new THREE.Vector3(0, 0.95, 0),
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 16, 0.035, 8, false);
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  stemMesh.castShadow = true;
  roseGroup.add(stemMesh);

  // Sculpted leaves
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.18, 0.14, 0.02, 0.38);
  leafShape.quadraticCurveTo(-0.16, 0.16, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.006,
    bevelThickness: 0.006,
  });

  for (let i = 0; i < 2; i++) {
    const leaf = new THREE.Mesh(leafGeo, stemMat);
    leaf.position.set(i === 0 ? 0.04 : -0.04, 0.42 + i * 0.16, 0);
    leaf.rotation.set(0.55, i === 0 ? 0.4 : -2.6, 0.6);
    leaf.castShadow = true;
    roseGroup.add(leaf);
  }

  // Rose calyx cup
  const calyxGeo = new THREE.ConeGeometry(0.16, 0.22, 8);
  const calyx = new THREE.Mesh(calyxGeo, goldMat);
  calyx.position.set(0, 0.92, 0);
  calyx.rotation.x = Math.PI;
  roseGroup.add(calyx);

  // Layered petals (Lathe + curved petal rings)
  const petalShape = new THREE.Shape();
  petalShape.moveTo(0, 0);
  petalShape.bezierCurveTo(0.24, 0.08, 0.32, 0.42, 0, 0.48);
  petalShape.bezierCurveTo(-0.32, 0.42, -0.24, 0.08, 0, 0);
  const petalGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });

  const rings = [
    { count: 5, radius: 0.08, tilt: 0.32, y: 1.02, s: 0.72 },
    { count: 7, radius: 0.15, tilt: 0.58, y: 1.0, s: 0.92 },
    { count: 9, radius: 0.22, tilt: 0.88, y: 0.98, s: 1.08 },
  ];

  rings.forEach((ring, rIdx) => {
    for (let i = 0; i < ring.count; i++) {
      const angle = (i / ring.count) * Math.PI * 2 + rIdx * 0.45;
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.position.set(
        Math.cos(angle) * ring.radius,
        ring.y,
        Math.sin(angle) * ring.radius
      );
      petal.rotation.order = "YXZ";
      petal.rotation.y = -angle + Math.PI / 2;
      petal.rotation.x = ring.tilt;
      petal.scale.setScalar(ring.s);
      petal.castShadow = true;
      roseGroup.add(petal);
    }
  });

  // Inner golden pearl core
  const coreGeo = new THREE.SphereGeometry(0.08, 16, 16);
  const core = new THREE.Mesh(coreGeo, goldMat);
  core.position.set(0, 1.18, 0);
  roseGroup.add(core);

  roseGroup.scale.setScalar(scale);
  return roseGroup;
}

export function Mother3DScene({
  isMusicPlaying,
  onToggleMusic,
  onOpenLyrics,
}: Mother3DSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPresetId>("hero");
  const [activeMood, setActiveMood] = useState<LightingMoodId>("golden");
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const presetRef = useRef<CameraPresetId>("hero");
  const transitionRef = useRef(false);
  const moodRef = useRef<LightingMoodId>("golden");

  useEffect(() => {
    presetRef.current = activePreset;
    transitionRef.current = true;
  }, [activePreset]);

  useEffect(() => {
    moodRef.current = activeMood;
  }, [activeMood]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", handleContextRestored);

    const scene = new THREE.Scene();
    const initialMood = LIGHTING_MOODS[moodRef.current];
    scene.background = new THREE.Color(initialMood.bg);
    scene.fog = new THREE.FogExp2(initialMood.bg, 0.045);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      100
    );
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.4;
    controls.maxDistance = 11.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 0.55;

    controls.addEventListener("start", () => {
      transitionRef.current = false;
    });

    // 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xd9e4ff, 0x3b261d, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialMood.keyColor, initialMood.keyInt);
    keyLight.position.set(4.5, 7.5, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(initialMood.rimColor, 6.5, 18, 1.5);
    rimLight.position.set(-4.2, 4.0, -3.5);
    scene.add(rimLight);

    // Materials
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const marbleTex = createMarbleTexture(maxAnisotropy);
    const plaqueTex = createPlaqueTexture(maxAnisotropy);

    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x141016,
      roughness: 0.72,
      metalness: 0.15,
    });
    const marbleMat = new THREE.MeshStandardMaterial({
      map: marbleTex,
      roughness: 0.34,
      metalness: 0.05,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9b061,
      roughness: 0.22,
      metalness: 0.92,
    });
    const petalMat = new THREE.MeshPhysicalMaterial({
      color: initialMood.petalColor,
      roughness: 0.38,
      metalness: 0.08,
      clearcoat: 0.45,
      clearcoatRoughness: 0.28,
    });
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x2d4f3c,
      roughness: 0.56,
      metalness: 0.1,
    });
    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: 0xfff8f0,
      roughness: 0.14,
      metalness: 0.1,
      clearcoat: 1.0,
    });
    const plaqueMat = new THREE.MeshStandardMaterial({
      map: plaqueTex,
      roughness: 0.28,
      metalness: 0.35,
    });

    // Grounded Floor & Contact Shadow Plane
    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Hero Composite Group (grounded at y = 0)
    const centerpiece = new THREE.Group();
    scene.add(centerpiece);

    // 1. Stepped Lathe Pedestal
    const pedestalPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.55, 0),
      new THREE.Vector2(1.55, 0.16),
      new THREE.Vector2(1.32, 0.22),
      new THREE.Vector2(1.22, 0.95),
      new THREE.Vector2(1.35, 1.08),
      new THREE.Vector2(1.1, 1.18),
      new THREE.Vector2(0, 1.18),
    ];
    const pedestalGeo = new THREE.LatheGeometry(pedestalPoints, 32);
    const pedestalMesh = new THREE.Mesh(pedestalGeo, marbleMat);
    pedestalMesh.castShadow = true;
    pedestalMesh.receiveShadow = true;
    centerpiece.add(pedestalMesh);

    // 2. Gold Trim Rings on Pedestal
    const baseRing = new THREE.Mesh(new THREE.TorusGeometry(1.54, 0.035, 14, 64), goldMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = 0.16;
    centerpiece.add(baseRing);

    const topRing = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.04, 14, 64), goldMat);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = 1.08;
    centerpiece.add(topRing);

    // 3. Engraved Medallion Plaque facing front (+Z)
    const plaqueFrame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.76, 0.08), goldMat);
    plaqueFrame.position.set(0, 0.62, 1.24);
    plaqueFrame.rotation.x = -0.14;
    plaqueFrame.castShadow = true;
    centerpiece.add(plaqueFrame);

    const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.66), plaqueMat);
    plaqueFace.position.set(0, 0.625, 1.283);
    plaqueFace.rotation.x = -0.14;
    centerpiece.add(plaqueFace);

    // 4. Sculpted Golden Bowl Urn on top of Pedestal
    const urnPoints = [
      new THREE.Vector2(0, 1.18),
      new THREE.Vector2(0.55, 1.18),
      new THREE.Vector2(0.42, 1.38),
      new THREE.Vector2(0.78, 1.72),
      new THREE.Vector2(0.72, 1.76),
      new THREE.Vector2(0, 1.55),
    ];
    const urnGeo = new THREE.LatheGeometry(urnPoints, 32);
    const urnMesh = new THREE.Mesh(urnGeo, goldMat);
    urnMesh.castShadow = true;
    centerpiece.add(urnMesh);

    // 5. Bouquet of 5 Sculpted 3D Roses inside Urn
    const bouquetGroup = new THREE.Group();
    bouquetGroup.position.set(0, 1.38, 0);
    centerpiece.add(bouquetGroup);

    const roseConfigs = [
      { pos: [0, 0.15, 0], rot: [0, 0, 0], s: 1.15 },
      { pos: [-0.36, 0.04, 0.2], rot: [0.22, 0.3, 0.34], s: 0.92 },
      { pos: [0.36, 0.04, 0.18], rot: [0.2, -0.3, -0.32], s: 0.92 },
      { pos: [-0.22, 0.02, -0.32], rot: [-0.26, 0.4, 0.24], s: 0.88 },
      { pos: [0.24, 0.02, -0.3], rot: [-0.24, -0.35, -0.24], s: 0.88 },
    ];
    roseConfigs.forEach((cfg) => {
      const rose = buildSculptedRose(petalMat, goldMat, stemMat, cfg.s);
      rose.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      rose.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      bouquetGroup.add(rose);
    });

    // 6. Orbiting Uzbek Heritage Filigree Halo Ring with 8 Pearl Beads
    const haloGroup = new THREE.Group();
    haloGroup.position.set(0, 2.32, 0);
    centerpiece.add(haloGroup);

    const haloTorus = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.026, 16, 80), goldMat);
    haloTorus.rotation.x = Math.PI / 2.25;
    haloGroup.add(haloTorus);

    const pearlGeo = new THREE.SphereGeometry(0.065, 16, 16);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bead = new THREE.Mesh(pearlGeo, pearlMat);
      bead.position.set(Math.cos(a) * 1.52, Math.sin(a) * 0.26, Math.sin(a) * 1.52);
      haloGroup.add(bead);
    }

    // 7. Instanced Golden Shimmer Particles (36 instances)
    const particleCount = 36;
    const particleGeo = new THREE.OctahedronGeometry(0.042, 0);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xffe29a,
      emissive: 0xc59b48,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.8,
    });
    const instancedParticles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    instancedParticles.frustumCulled = false;
    scene.add(instancedParticles);

    const particleSeeds = Array.from({ length: particleCount }, (_, i) => ({
      radius: 1.4 + (i % 6) * 0.38,
      speed: 0.22 + (i % 5) * 0.07,
      heightOffset: 0.7 + (i % 8) * 0.42,
      phase: (i / particleCount) * Math.PI * 2,
      scale: 0.65 + (i % 4) * 0.22,
    }));

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Apply mood transitions smoothly
      const mood = LIGHTING_MOODS[moodRef.current];
      (scene.background as THREE.Color).lerp(new THREE.Color(mood.bg), 1 - Math.exp(-3 * delta));
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(scene.background as THREE.Color);
      }
      keyLight.color.lerp(new THREE.Color(mood.keyColor), 1 - Math.exp(-3 * delta));
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, mood.keyInt, 4, delta);
      rimLight.color.lerp(new THREE.Color(mood.rimColor), 1 - Math.exp(-3 * delta));
      petalMat.color.lerp(new THREE.Color(mood.petalColor), 1 - Math.exp(-3 * delta));

      // Gentle alive motion on halo & bouquet
      haloGroup.rotation.y = elapsed * 0.28;
      haloGroup.position.y = 2.32 + Math.sin(elapsed * 1.4) * 0.06;
      bouquetGroup.rotation.y = Math.sin(elapsed * 0.5) * 0.06;

      // Update instanced particles without allocating vectors
      for (let i = 0; i < particleCount; i++) {
        const s = particleSeeds[i];
        const angle = elapsed * s.speed + s.phase;
        _dummyObj.position.set(
          Math.cos(angle) * s.radius,
          s.heightOffset + Math.sin(elapsed * 1.2 + s.phase) * 0.25,
          Math.sin(angle) * s.radius
        );
        _dummyObj.rotation.set(elapsed + i, elapsed * 0.8, 0);
        _dummyObj.scale.setScalar(s.scale);
        _dummyObj.updateMatrix();
        instancedParticles.setMatrixAt(i, _dummyObj.matrix);
      }
      instancedParticles.instanceMatrix.needsUpdate = true;

      // Smooth damped camera preset transitions
      if (transitionRef.current) {
        const p = CAMERA_PRESETS[presetRef.current];
        _targetCamPos.set(p.pos[0], p.pos[1], p.pos[2]);
        _targetLookAt.set(p.target[0], p.target[1], p.target[2]);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 5, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, 5, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, 5, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, 5, delta);

        if (camera.position.distanceTo(_targetCamPos) < 0.02) {
          transitionRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", handleContextRestored);
      controls.dispose();
      envTex.dispose();
      marbleTex.dispose();
      plaqueTex.dispose();
      pedestalGeo.dispose();
      urnGeo.dispose();
      particleGeo.dispose();
      pearlGeo.dispose();
      floorMat.dispose();
      marbleMat.dispose();
      goldMat.dispose();
      petalMat.dispose();
      stemMat.dispose();
      pearlMat.dispose();
      plaqueMat.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section
      id="sahna-3d"
      className="relative w-full h-[86vh] min-h-[620px] max-h-[880px] bg-[#0E0B11] overflow-hidden"
    >
      {/* Dedicated WebGL Mount Container (isolated from HUD overlays) */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {webglError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0E0B11] text-[#FAF8F5] p-8 text-center">
          <p className="font-display text-4xl font-semibold">Xamidaxon</p>
          <p className="mt-2 text-sm text-[#D9B061]">26.11.1984 · 42 Yoshingiz Muborak</p>
        </div>
      )}

      {/* Top-Left Editorial Title Overlay (no backdrop-blur over WebGL, clean readable contrast) */}
      <div className="pointer-events-none absolute top-6 left-6 sm:top-10 sm:left-10 z-10 max-w-xl">
        <p className="text-xs font-mono-tabular tracking-[0.22em] uppercase text-[#E5C887]">
          26.11.1984 · 26.11.2026 · 42 Yosh
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-6xl font-semibold text-[#FAF8F5] leading-[1.04] tracking-tight text-balance">
          Tug'ilgan Kuningiz Muborak, Xamidaxon
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#EAE3D9]/85 max-w-md leading-relaxed">
          Aziz umr yo'ldoshingiz Ikromjon hamda farzandlaringiz Islomjon, Abubakir va
          Rayyonaxondan samimiy 3D guldasta sovg'asi.
        </p>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-auto absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center w-[min(920px,94vw)]">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="mb-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-[#FAF8F5] bg-[#1D1722]/90 border border-[#D9B061]/35 rounded-t-lg hover:bg-[#2A2230] transition-colors whitespace-nowrap shrink-0"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#D9B061]" />
              <span>Boshqaruvni ko'rsatish</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#D9B061]" />
              <span>Boshqaruvni yashirish</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full bg-[#18131C]/95 border border-[#D9B061]/30 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
            {/* Camera Presets */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActivePreset(id);
                    transitionRef.current = true;
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    activePreset === id
                      ? "bg-[#D9B061] text-[#141016]"
                      : "bg-white/5 text-[#EAE3D9] hover:bg-white/10"
                  }`}
                >
                  {CAMERA_PRESETS[id].label}
                </button>
              ))}
              <button
                type="button"
                title="Ko'rinishni tiklash"
                onClick={() => {
                  setActivePreset("hero");
                  transitionRef.current = true;
                }}
                className="p-1.5 text-[#EAE3D9]/80 hover:text-[#FAF8F5] rounded-lg hover:bg-white/10 transition-colors shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Lighting Moods */}
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D9B061] shrink-0 hidden sm:block" />
              {(Object.keys(LIGHTING_MOODS) as LightingMoodId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveMood(id)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    activeMood === id
                      ? "bg-[#8C3B4A] text-[#FAF8F5]"
                      : "bg-white/5 text-[#EAE3D9]/80 hover:bg-white/10"
                  }`}
                >
                  {LIGHTING_MOODS[id].label}
                </button>
              ))}
            </div>

            {/* Music Bar Shortcut ("Bu mening onam") */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleMusic}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isMusicPlaying
                    ? "bg-[#D9B061]/20 text-[#F2D594] border border-[#D9B061]/50"
                    : "bg-white/10 text-[#FAF8F5] hover:bg-white/15"
                }`}
              >
                {isMusicPlaying ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                <span>Bu mening onam</span>
              </button>
              <button
                type="button"
                onClick={onOpenLyrics}
                className="px-2.5 py-1.5 text-xs font-medium text-[#EAE3D9]/85 hover:text-[#FAF8F5] underline underline-offset-4 whitespace-nowrap shrink-0"
              >
                Matni
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
