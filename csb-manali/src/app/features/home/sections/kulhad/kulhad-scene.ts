import * as THREE from 'three';
import { KULHAD, KulhadState, STATE_KEYS, kulhadProfile, wobble } from './kulhad-profile';
import { makeClayCanvases, makeWoodCanvas } from './clay-textures';
import { DUST_FRAG, DUST_VERT, STEAM_FRAG, STEAM_VERT } from './kulhad-shaders';

export interface SceneOptions { quality: 'full' | 'lite'; reduced: boolean; }

/**
 * The kulhad scene. Everything is generated in code: no model or texture downloads.
 *  - geometry: one lathe (a few thousand triangles) with hand-made wobble baked into its vertices
 *  - materials: MeshStandardMaterial everywhere; clay uses colour + normal + roughness maps, never glossy
 *  - light: PMREM environment from a tiny studio scene, warm key (with shadows), cool-green rim, hemisphere fill
 *  - steam: 2 billboard planes with a noise fragment shader; dust: one Points draw call
 * The scene only READS `state` (animated by GSAP ScrollTrigger elsewhere) and eases toward it each frame.
 */
export class KulhadScene {
  onContextLost?: () => void;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  private readonly root = new THREE.Group();
  private readonly steamGroup = new THREE.Group();
  private readonly steamMats: THREE.ShaderMaterial[] = [];
  private readonly steamMeshes: THREE.Mesh[] = [];
  private dustMat?: THREE.ShaderMaterial;
  private key!: THREE.DirectionalLight;
  private envTarget?: THREE.WebGLRenderTarget;
  private readonly disposables: Array<{ dispose(): void }> = [];

  private readonly cur: KulhadState;
  private readonly pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private readonly lite: boolean;
  private dpr: number;
  private readonly maxDpr: number;
  private ro?: ResizeObserver;
  private raf = 0; private last = 0; private t = 0; private slow = 0;
  private running = false; private active = true; private disposed = false;
  private w = 1; private h = 1;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly state: KulhadState, private readonly opts: SceneOptions) {
    this.lite = opts.quality === 'lite';
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !this.lite, alpha: true, powerPreference: 'high-performance' });
    this.maxDpr = this.lite ? 1.5 : 2;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    canvas.addEventListener('webglcontextlost', this.handleLost);
    document.addEventListener('visibilitychange', this.handleVisibility);

    this.buildEnvironment();
    this.buildLights();
    this.buildKulhad();
    this.buildCoaster();
    this.buildSteam();
    this.buildDust();
    this.scene.add(this.root, this.steamGroup);

    this.cur = { ...state };
    const parent = canvas.parentElement;
    if (parent) { this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(parent); }
    this.resize();
    if (opts.reduced) this.renderStill();
  }

  /* ------------------------------------------------------------------ build ------------------------------------------------------------------ */
  private track<T extends { dispose(): void }>(o: T): T { this.disposables.push(o); return o; }

  private buildEnvironment(): void {
    // A miniature studio, baked once into a PMREM cube: warm softbox left, cool-green strip right, dim floor.
    const env = new THREE.Scene(); env.background = new THREE.Color(0x0f0b09);
    const panel = (w: number, h: number, color: THREE.ColorRepresentation, k: number, pos: [number, number, number]) => {
      const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); mesh.position.set(...pos); mesh.lookAt(0, 0, 0); env.add(mesh);
      return { mesh, m };
    };
    const parts = [panel(6, 4, 0xffb070, 7, [-6, 3, 4]), panel(2, 6, 0x6fb59a, 3, [6, 2, -3]), panel(8, 3, 0x7a4a2a, 1.2, [0, -4, 0]), panel(10, 2, 0xffe2c0, 1.5, [0, 7, 0])];
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTarget = pmrem.fromScene(env, 0.04);
    this.scene.environment = this.envTarget.texture;
    this.scene.environmentIntensity = 0.6;
    pmrem.dispose();
    parts.forEach(({ mesh, m }) => { mesh.geometry.dispose(); m.dispose(); });
  }

  private buildLights(): void {
    this.key = new THREE.DirectionalLight(0xffb77a, 2.4);
    this.key.position.set(-3, 4.5, 3.2);
    this.key.castShadow = true;
    const size = this.lite ? 512 : 1024;
    this.key.shadow.mapSize.set(size, size);
    const sc = this.key.shadow.camera; sc.left = -2.4; sc.right = 2.4; sc.top = 3; sc.bottom = -1.5; sc.near = 0.5; sc.far = 14;
    this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.02; this.key.shadow.radius = 4;
    const rim = new THREE.DirectionalLight(0x8fd0b4, 1.3); rim.position.set(3.2, 2.6, -3);
    const fill = new THREE.HemisphereLight(0xffe2c0, 0x1b2a24, 0.3);
    this.scene.add(this.key, rim, fill);
  }

  private buildKulhad(): void {
    const lite = this.lite;
    const profile = kulhadProfile(lite ? 14 : 24).map(([r, y]) => new THREE.Vector2(r, y));
    const geo = this.track(new THREE.LatheGeometry(profile, lite ? 56 : 96));
    // hand-made wobble: periodic in theta, so the seam stays closed; Lathe's own smooth normals are kept
    const pos = geo.attributes['position'] as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), th = Math.atan2(z, x), { k, dy } = wobble(th, y);
      pos.setXYZ(i, x * k, y + dy, z * k * 0.985);
    }
    pos.needsUpdate = true; geo.computeBoundingSphere();

    const tex = makeClayCanvases(lite ? 256 : 512);
    const aniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), lite ? 2 : 8);
    const mk = (c: HTMLCanvasElement, srgb: boolean) => {
      const t = this.track(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); t.anisotropy = aniso;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    const mat = this.track(new THREE.MeshStandardMaterial({
      map: mk(tex.color, true), normalMap: mk(tex.normal, false), roughnessMap: mk(tex.rough, false),
      roughness: 1, metalness: 0, normalScale: new THREE.Vector2(0.9, 0.9), envMapIntensity: 0.55,
    }));
    const cup = new THREE.Mesh(geo, mat); cup.castShadow = true; cup.receiveShadow = true;

    // the chai: a slightly glossy disc a little below the rim
    const liquidGeo = this.track(new THREE.CircleGeometry(0.58, lite ? 32 : 56)); liquidGeo.rotateX(-Math.PI / 2);
    const liquidMat = this.track(new THREE.MeshStandardMaterial({ color: 0xb8742f, roughness: 0.2, metalness: 0, envMapIntensity: 1.4, emissive: 0x2a1204, emissiveIntensity: 0.6 }));
    const liquid = new THREE.Mesh(liquidGeo, liquidMat); liquid.position.y = KULHAD.liquidY; liquid.receiveShadow = true;
    this.root.add(cup, liquid);
  }

  private buildCoaster(): void {
    const lite = this.lite;
    const wood = this.track(new THREE.CanvasTexture(makeWoodCanvas(lite ? 256 : 512))); wood.colorSpace = THREE.SRGBColorSpace; wood.anisotropy = 4;
    const geo = this.track(new THREE.CylinderGeometry(1.3, 1.34, 0.07, lite ? 40 : 72));
    const mat = this.track(new THREE.MeshStandardMaterial({ map: wood, roughness: 0.85, metalness: 0, envMapIntensity: 0.35 }));
    const coaster = new THREE.Mesh(geo, mat); coaster.position.y = -0.035; coaster.receiveShadow = true;
    // invisible floor that only catches the shadow, so the cup grounds itself on the CSS backdrop
    const floorGeo = this.track(new THREE.PlaneGeometry(14, 14)); floorGeo.rotateX(-Math.PI / 2);
    const floorMat = this.track(new THREE.ShadowMaterial({ opacity: 0.5 }));
    const floor = new THREE.Mesh(floorGeo, floorMat); floor.position.y = -0.071; floor.receiveShadow = true;
    this.scene.add(coaster, floor);
  }

  private buildSteam(): void {
    const geo = this.track(new THREE.PlaneGeometry(1.5, 2.4));
    const defs = this.lite ? [{ seed: 0.0, x: 0, s: 1, speed: 0.32 }] : [{ seed: 0.0, x: -0.04, s: 1, speed: 0.34 }, { seed: 3.7, x: 0.07, s: 0.8, speed: 0.27 }];
    for (const d of defs) {
      const m = this.track(new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uIntensity: { value: 1 }, uSeed: { value: d.seed }, uSpeed: { value: d.speed } },
        vertexShader: STEAM_VERT, fragmentShader: STEAM_FRAG, transparent: true, depthWrite: false, toneMapped: false,
      }));
      const mesh = new THREE.Mesh(geo, m); mesh.scale.setScalar(d.s); mesh.position.set(d.x, KULHAD.rimY + 1.2 * d.s, 0); mesh.renderOrder = 2;
      this.steamMats.push(m); this.steamMeshes.push(mesh); this.steamGroup.add(mesh);
    }
  }

  private buildDust(): void {
    const n = this.lite ? 40 : 120, pos = new Float32Array(n * 3), seed = new Float32Array(n), speed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = 0.5 + Math.random() * 2.2;
      pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.random() * 4; pos[i * 3 + 2] = Math.sin(a) * r * 0.8; seed[i] = Math.random(); speed[i] = 0.05 + Math.random() * 0.12;
    }
    const geo = this.track(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1)); geo.setAttribute('aSpeed', new THREE.BufferAttribute(speed, 1));
    this.dustMat = this.track(new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPx: { value: this.dpr * 8 } }, vertexShader: DUST_VERT, fragmentShader: DUST_FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    }));
    const pts = new THREE.Points(geo, this.dustMat); pts.frustumCulled = false; this.scene.add(pts);
  }

  /* ------------------------------------------------------------------ public API ------------------------------------------------------------------ */
  setPointer(nx: number, ny: number): void { this.pointer.tx = nx; this.pointer.ty = ny; }

  /** Called with the section's visibility: the render loop only runs while the section is on screen. */
  setActive(on: boolean): void { this.active = on; this.sync(); }

  resize(): void {
    if (this.disposed) return;
    const parent = this.canvas.parentElement; if (!parent) return;
    const w = Math.max(1, parent.clientWidth), h = Math.max(1, parent.clientHeight);
    this.w = w; this.h = h;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.dustMat) this.dustMat.uniforms['uPx'].value = this.dpr * 8;
    if (!this.running) this.renderStill();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true; this.stop();
    this.ro?.disconnect();
    this.canvas.removeEventListener('webglcontextlost', this.handleLost);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    this.disposables.forEach((d) => d.dispose());
    this.envTarget?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /* ------------------------------------------------------------------ loop ------------------------------------------------------------------ */
  private readonly handleLost = (e: Event): void => { e.preventDefault(); this.stop(); this.onContextLost?.(); };
  private readonly handleVisibility = (): void => this.sync();

  private sync(): void {
    const should = this.active && !document.hidden && !this.opts.reduced && !this.disposed;
    if (should && !this.running) { this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); }
    else if (!should && this.running) this.stop();
  }
  private stop(): void { this.running = false; cancelAnimationFrame(this.raf); }

  private readonly tick = (now: number): void => {
    if (!this.running) return;
    if (this.lite && now - this.last < 22) { this.raf = requestAnimationFrame(this.tick); return; } // lite tier: ~45fps cap (steam does not need 60)
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.t += dt;
    this.update(dt);
    this.renderer.render(this.scene, this.camera);
    this.adapt(dt);
    this.raf = requestAnimationFrame(this.tick);
  };

  /** Reduced motion / paused: one calm frame, no animation. */
  private renderStill(): void {
    if (this.disposed) return;
    for (const k of STATE_KEYS) this.cur[k] = this.state[k];
    this.update(1, 2.0); this.renderer.render(this.scene, this.camera);
  }

  /** If frames stay slow, quietly lower the pixel ratio (never below 1). */
  private adapt(dt: number): void {
    this.slow = dt > 0.03 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow > 90 && this.dpr > 1) { this.dpr = Math.max(1, this.dpr - 0.25); this.slow = 0; this.resize(); }
  }

  private update(dt: number, timeOverride?: number): void {
    const k = 1 - Math.pow(0.0001, dt), time = timeOverride ?? this.t, calm = this.opts.reduced;
    for (const key of STATE_KEYS) this.cur[key] += (this.state[key] - this.cur[key]) * k;
    this.pointer.x += (this.pointer.tx - this.pointer.x) * k * 0.7; this.pointer.y += (this.pointer.ty - this.pointer.y) * k * 0.7;
    const c = this.cur, p = this.pointer;

    this.root.rotation.y = c.rotY + p.x * 0.3 + (calm ? 0 : Math.sin(time * 0.35) * 0.04); // elegant, never a spin
    this.root.rotation.x = c.rotX + p.y * 0.05;
    this.root.position.set(c.x, c.y, 0); this.root.scale.setScalar(c.scale);
    this.steamGroup.position.set(c.x, c.y, 0); this.steamGroup.scale.setScalar(c.scale);

    const aspect = this.w / this.h, fit = aspect < 0.8 ? 1 + (0.8 - aspect) * 1.1 : 1, dist = c.camZ * fit, az = c.camAz + p.x * 0.05;
    this.camera.position.set(Math.sin(az) * dist, c.camY - p.y * 0.07, Math.cos(az) * dist);
    this.camera.lookAt(c.x * 0.15, KULHAD.lookY, 0);
    for (const m of this.steamMeshes) m.quaternion.copy(this.camera.quaternion); // billboards
    for (const m of this.steamMats) { m.uniforms['uTime'].value = time; m.uniforms['uIntensity'].value = c.steam; }
    if (this.dustMat) this.dustMat.uniforms['uTime'].value = time;
    this.key.intensity = 2.2 + c.glow * 1.2;
  }
}
