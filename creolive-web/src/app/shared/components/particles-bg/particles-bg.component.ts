import {
  Component, ElementRef, ViewChild, AfterViewInit,
  OnDestroy, inject, PLATFORM_ID, NgZone,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  radius: number; opacity: number;
}

@Component({
  selector: 'app-particles-bg',
  standalone: true,
  template: `<canvas #canvas></canvas>`,
  styles: [`
    canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 0;
    }
  `],
})
export class ParticlesBgComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly zone = inject(NgZone);

  private rafId: number | null = null;
  private particles: Particle[] = [];
  private readonly COUNT = 70;
  private readonly MAX_DIST = 130;
  private mouse = { x: -9999, y: -9999 };
  private ro: ResizeObserver | null = null;

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const canvas = this.canvasRef.nativeElement;
    this.resize(canvas);
    this.spawnParticles(canvas);
    this.zone.runOutsideAngular(() => this.tick(canvas));

    this.ro = new ResizeObserver(() => { this.resize(canvas); this.spawnParticles(canvas); });
    if (canvas.parentElement) this.ro.observe(canvas.parentElement);

    window.addEventListener('mousemove', this.onMouse, { passive: true });
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.ro?.disconnect();
    window.removeEventListener('mousemove', this.onMouse);
  }

  private onMouse = (e: MouseEvent): void => {
    const canvas = this.canvasRef?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    this.mouse.x = e.clientX - rect.left;
    this.mouse.y = e.clientY - rect.top;
  };

  private resize(canvas: HTMLCanvasElement): void {
    const parent = canvas.parentElement;
    canvas.width  = parent ? parent.offsetWidth  : window.innerWidth;
    canvas.height = parent ? parent.offsetHeight : window.innerHeight;
  }

  private spawnParticles(canvas: HTMLCanvasElement): void {
    this.particles = Array.from({ length: this.COUNT }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 1.5 + 0.4,
      opacity: Math.random() * 0.55 + 0.15,
    }));
  }

  private tick(canvas: HTMLCanvasElement): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const p of this.particles) {
      // Mouse repulsion
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const d  = Math.hypot(dx, dy);
      if (d < 90 && d > 0) {
        const f = (90 - d) / 90 * 0.25;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }

      // Speed cap
      const spd = Math.hypot(p.vx, p.vy);
      if (spd > 1.2) { p.vx = (p.vx / spd) * 1.2; p.vy = (p.vy / spd) * 1.2; }

      p.x += p.vx;
      p.y += p.vy;

      // Wrap
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width)  p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      // Draw dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,212,255,${p.opacity})`;
      ctx.fill();
    }

    // Draw connections
    for (let i = 0; i < this.particles.length; i++) {
      for (let j = i + 1; j < this.particles.length; j++) {
        const a = this.particles[i], b = this.particles[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < this.MAX_DIST) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(0,212,255,${(1 - dist / this.MAX_DIST) * 0.18})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }

    this.rafId = requestAnimationFrame(() => this.tick(canvas));
  }
}
