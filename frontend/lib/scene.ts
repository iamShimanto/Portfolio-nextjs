import * as THREE from "three";
import { buildFormations } from "./formations";
import { sceneBridge } from "./scene-bridge";
import {
  backdropFragment,
  backdropVertex,
  glassFragment,
  glassVertex,
  particleFragment,
  particleVertex,
} from "./shaders";

type SceneOptions = {
  reducedMotion: boolean;
  onReady: () => void;
};

const CAMERA_KEYS = [
  { z: 7.4, y: 0.12, x: 0.0, rot: 0.0 },
  { z: 6.5, y: 0.28, x: 0.35, rot: 0.18 },
  { z: 6.1, y: -0.08, x: -0.28, rot: -0.12 },
  { z: 6.8, y: 0.18, x: 0.12, rot: 0.08 },
  { z: 5.3, y: 0.02, x: 0.0, rot: 0.0 },
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

// Phones zoom out so the shape stays clear of the text. 600px matches the hero breakpoint in globals.css.
function zoomForWidth(width: number) {
  return width <= 600 ? 0.76 : 1;
}

function sampleCamera(morph: number) {
  const clamped = Math.min(4, Math.max(0, morph));
  const i = Math.min(3, Math.floor(clamped));
  const f = clamped - i;
  const a = CAMERA_KEYS[i];
  const b = CAMERA_KEYS[i + 1];
  return {
    x: lerp(a.x, b.x, f),
    y: lerp(a.y, b.y, f),
    z: lerp(a.z, b.z, f),
    rot: lerp(a.rot, b.rot, f),
  };
}

export class PortfolioScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private backdropScene = new THREE.Scene();
  private backdropCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private particles: THREE.Points;
  private particleMaterial: THREE.ShaderMaterial;
  private backdropMaterial: THREE.ShaderMaterial;
  private glass: THREE.Mesh;
  private glassMaterial: THREE.ShaderMaterial;
  private wire: THREE.LineSegments;
  private rings: THREE.Group;
  private frame = 0;
  private running = false;
  private readySent = false;
  private startTime = performance.now();
  private pointer = new THREE.Vector2();
  private currentMorph = 0;
  private currentEnergy = 0.15;
  private colors = {
    a: new THREE.Color(0xe8a45c),
    b: new THREE.Color(0x7edcd4),
    c: new THREE.Color(0xf4efe6),
  };
  private targetColors = {
    a: new THREE.Color(0xe8a45c),
    b: new THREE.Color(0x7edcd4),
    c: new THREE.Color(0xf4efe6),
  };
  private reducedMotion: boolean;
  private onReady: () => void;
  private onResize: () => void;
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  constructor(canvas: HTMLCanvasElement, options: SceneOptions) {
    this.reducedMotion = options.reducedMotion;
    this.onReady = options.onReady;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mobile = width < 768;
    const count = this.reducedMotion ? 2600 : mobile ? 4800 : 11000;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !mobile,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(0x07080c, 1);
    this.renderer.autoClear = false;

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    this.camera.position.set(0, 0.12, 7.4);
    this.camera.zoom = zoomForWidth(width);
    this.camera.updateProjectionMatrix();

    const formations = buildFormations(count);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(formations.hero.slice(), 3));
    geometry.setAttribute("aHero", new THREE.BufferAttribute(formations.hero, 3));
    geometry.setAttribute("aGlobe", new THREE.BufferAttribute(formations.globe, 3));
    geometry.setAttribute("aLattice", new THREE.BufferAttribute(formations.lattice, 3));
    geometry.setAttribute("aWave", new THREE.BufferAttribute(formations.wave, 3));
    geometry.setAttribute("aFocus", new THREE.BufferAttribute(formations.focus, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(formations.seed, 1));
    geometry.setAttribute("aScale", new THREE.BufferAttribute(formations.scale, 1));
    this.geometries.push(geometry);

    this.particleMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uPointer: { value: new THREE.Vector2() },
        uVelocity: { value: 0 },
        uPixelRatio: { value: dpr },
        uEnergy: { value: 0.15 },
        uSize: { value: mobile ? 1.05 : 1.2 },
        uMotion: { value: this.reducedMotion ? 0.15 : 1 },
        uColorA: { value: this.colors.a },
        uColorB: { value: this.colors.b },
        uColorC: { value: this.colors.c },
      },
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.materials.push(this.particleMaterial);
    this.particles = new THREE.Points(geometry, this.particleMaterial);
    this.scene.add(this.particles);

    this.backdropMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2() },
        uColorA: { value: this.colors.a },
        uColorB: { value: this.colors.b },
        uScroll: { value: 0 },
      },
      vertexShader: backdropVertex,
      fragmentShader: backdropFragment,
      depthTest: false,
      depthWrite: false,
    });
    this.materials.push(this.backdropMaterial);
    const backdropGeo = new THREE.PlaneGeometry(2, 2);
    this.geometries.push(backdropGeo);
    const backdrop = new THREE.Mesh(backdropGeo, this.backdropMaterial);
    this.backdropScene.add(backdrop);

    this.glassMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorA: { value: this.colors.a },
        uColorB: { value: this.colors.b },
      },
      vertexShader: glassVertex,
      fragmentShader: glassFragment,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.materials.push(this.glassMaterial);
    const glassGeo = new THREE.IcosahedronGeometry(1.05, 1);
    this.geometries.push(glassGeo);
    this.glass = new THREE.Mesh(glassGeo, this.glassMaterial);
    this.scene.add(this.glass);

    const wireSource = new THREE.IcosahedronGeometry(1.72, 0);
    const wireGeo = new THREE.EdgesGeometry(wireSource);
    wireSource.dispose();
    this.geometries.push(wireGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0xe8a45c,
      transparent: true,
      opacity: 0.28,
    });
    this.materials.push(wireMat);
    this.wire = new THREE.LineSegments(wireGeo, wireMat);
    this.scene.add(this.wire);

    this.rings = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x7edcd4,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    this.materials.push(ringMat);
    for (let i = 0; i < 3; i += 1) {
      const ringGeo = new THREE.TorusGeometry(1.9 + i * 0.28, 0.006, 8, 128);
      this.geometries.push(ringGeo);
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2.4 + i * 0.35;
      ring.rotation.y = i * 0.4;
      this.rings.add(ring);
    }
    this.scene.add(this.rings);

    this.onResize = () => this.resize();
    window.addEventListener("resize", this.onResize);
  }

  start() {
    if (this.running) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.frame = requestAnimationFrame(loop);
      this.render();
    };
    this.frame = requestAnimationFrame(loop);
  }

  dispose() {
    this.running = false;
    cancelAnimationFrame(this.frame);
    window.removeEventListener("resize", this.onResize);
    for (const geometry of this.geometries) geometry.dispose();
    for (const material of this.materials) material.dispose();
    this.renderer.dispose();
  }

  private resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.camera.aspect = width / height;
    this.camera.zoom = zoomForWidth(width);
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.particleMaterial.uniforms.uPixelRatio.value = dpr;
  }

  private render() {
    const elapsed = (performance.now() - this.startTime) / 1000;
    const motion = this.reducedMotion ? 0.2 : 1;

    // The active section picks the shape, so it stays right whatever the page length.
    const targetMorph = sceneBridge.morphOverride ?? sceneBridge.morph;
    this.currentMorph += (targetMorph - this.currentMorph) * 0.05;
    this.currentEnergy += (sceneBridge.energy - this.currentEnergy) * 0.06;
    this.pointer.x += (sceneBridge.pointerX - this.pointer.x) * 0.06;
    this.pointer.y += (sceneBridge.pointerY - this.pointer.y) * 0.06;

    const palette = sceneBridge.palette;
    this.targetColors.a.setRGB(palette[0], palette[1], palette[2]);
    this.targetColors.b.setRGB(palette[3], palette[4], palette[5]);
    this.targetColors.c.setRGB(palette[6], palette[7], palette[8]);
    this.colors.a.lerp(this.targetColors.a, 0.04);
    this.colors.b.lerp(this.targetColors.b, 0.04);
    this.colors.c.lerp(this.targetColors.c, 0.04);

    const cam = sampleCamera(this.currentMorph);
    const parallax = this.reducedMotion ? 0 : 1;
    this.camera.position.x += (cam.x + this.pointer.x * 0.35 * parallax - this.camera.position.x) * 0.04;
    this.camera.position.y += (cam.y + this.pointer.y * 0.22 * parallax - this.camera.position.y) * 0.04;
    this.camera.position.z += (cam.z - this.camera.position.z) * 0.04;
    this.camera.lookAt(0, 0, 0);
    this.camera.rotation.z = cam.rot * 0.15;

    this.particles.rotation.y = elapsed * 0.04 * motion + this.currentMorph * 0.08;
    this.glass.rotation.y = elapsed * 0.12 * motion;
    this.glass.rotation.x = 0.3 + Math.sin(elapsed * 0.2) * 0.08 * motion;
    this.glass.scale.setScalar(lerp(1.05, 0.62, this.currentMorph / 4));
    this.wire.rotation.y = -elapsed * 0.08 * motion;
    this.wire.rotation.z = this.currentMorph * 0.2;
    this.wire.scale.setScalar(lerp(1, 0.72, Math.min(1, this.currentMorph / 4)));
    this.rings.rotation.y = elapsed * 0.06 * motion;
    this.rings.rotation.x = 0.4 + this.currentMorph * 0.08;

    const wireMat = this.wire.material as THREE.LineBasicMaterial;
    wireMat.color.copy(this.colors.a);
    wireMat.opacity = 0.18 + this.currentEnergy * 0.2;

    this.particleMaterial.uniforms.uTime.value = elapsed;
    this.particleMaterial.uniforms.uMorph.value = this.currentMorph;
    this.particleMaterial.uniforms.uPointer.value.set(this.pointer.x, this.pointer.y);
    this.particleMaterial.uniforms.uVelocity.value = THREE.MathUtils.clamp(sceneBridge.velocity, -2.5, 2.5);
    this.particleMaterial.uniforms.uEnergy.value = this.currentEnergy;
    this.backdropMaterial.uniforms.uTime.value = elapsed;
    this.backdropMaterial.uniforms.uPointer.value.set(this.pointer.x, this.pointer.y);
    this.backdropMaterial.uniforms.uScroll.value = sceneBridge.scroll;
    this.glassMaterial.uniforms.uTime.value = elapsed;

    this.renderer.clear();
    this.renderer.render(this.backdropScene, this.backdropCamera);
    this.renderer.clearDepth();
    this.renderer.render(this.scene, this.camera);

    if (!this.readySent) {
      this.readySent = true;
      // Ready flag is consumed by the preloader through the onReady callback.
      this.onReady();
    }
  }
}
