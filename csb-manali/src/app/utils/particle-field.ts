interface Particle { x: number; y: number; r: number; vx: number; vy: number; a: number; ph: number; sw: number; warm: boolean; }

/**
 * Low-density 2D canvas particles: cold snow drifting down, warm dust motes drifting up.
 * Pauses when off-screen or when the tab is hidden. DPR capped for cheap fills.
 */
export class ParticleField {
  private readonly ctx: CanvasRenderingContext2D;
  private w = 0; private h = 0; private dpr = 1;
  private ps: Particle[] = [];
  private raf = 0; private last = 0; private t = 0;
  private inView = true; private running = false;
  private io?: IntersectionObserver; private ro?: ResizeObserver;
  private readonly onVisibility = () => this.sync();

  constructor(private readonly canvas: HTMLCanvasElement, private readonly count: number, private readonly maxDpr = 1.5) {
    this.ctx = canvas.getContext('2d')!;
  }

  mount(): void {
    this.resize();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.canvas);
    this.io = new IntersectionObserver(([e]) => { this.inView = e.isIntersecting; this.sync(); });
    this.io.observe(this.canvas);
    document.addEventListener('visibilitychange', this.onVisibility);
    this.sync();
  }

  destroy(): void {
    this.stop();
    this.ro?.disconnect(); this.io?.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  private resize(): void {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    this.dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
    this.w = r.width; this.h = r.height;
    this.canvas.width = Math.round(r.width * this.dpr);
    this.canvas.height = Math.round(r.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    if (!this.ps.length) this.seed();
  }

  private seed(): void {
    this.ps = Array.from({ length: this.count }, (_, i) => {
      const warm = i % 4 === 0;                       // ~25% warm dust, 75% snow
      const depth = Math.random();                    // 0 far .. 1 near
      return {
        x: Math.random() * this.w, y: Math.random() * this.h,
        r: warm ? 0.5 + depth * 1.1 : 0.7 + depth * 2.0,
        vx: (Math.random() - 0.5) * 6,
        vy: warm ? -(3 + depth * 7) : 6 + depth * 20,
        a: warm ? 0.25 + depth * 0.4 : 0.2 + depth * 0.5,
        ph: Math.random() * Math.PI * 2, sw: 4 + Math.random() * 10, warm,
      };
    });
  }

  private sync(): void {
    const should = this.inView && !document.hidden;
    if (should && !this.running) { this.running = true; this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); }
    else if (!should) this.stop();
  }

  private stop(): void { this.running = false; cancelAnimationFrame(this.raf); }

  private readonly tick = (now: number): void => {
    if (!this.running) return;
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now; this.t += dt;
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);
    for (const p of this.ps) {
      p.x += (p.vx + Math.sin(this.t * 0.6 + p.ph) * p.sw) * dt;
      p.y += p.vy * dt;
      if (p.y > h + 4) { p.y = -4; p.x = Math.random() * w; }
      else if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
      if (p.x < -4) p.x = w + 4; else if (p.x > w + 4) p.x = -4;
      const tw = p.warm ? 0.65 + 0.35 * Math.sin(this.t * 2 + p.ph) : 1;
      ctx.fillStyle = p.warm ? `rgba(226,160,79,${p.a * tw})` : `rgba(250,248,242,${p.a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
    }
    this.raf = requestAnimationFrame(this.tick);
  };
}
