import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { NavService } from '../../../core/services/nav.service';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

@Component({
  selector: 'app-academy-countdown',
  standalone: true,
  imports: [NavbarComponent],
  template: `
    <app-navbar [navItems]="navService.navItems()" />

    <main class="academy-page">
      <div class="academy-page__bg" aria-hidden="true">
        <div class="academy-page__orb academy-page__orb--1"></div>
        <div class="academy-page__orb academy-page__orb--2"></div>
      </div>

      <div class="academy-page__content">
        <div class="academy-page__badge">Coming Soon</div>

        <h1 class="academy-page__title">
          Creolive Digital<br />
          <span class="academy-page__title--accent">Academy</span>
        </h1>

        <p class="academy-page__subtitle">
          We're building something exceptional — a learning platform designed to
          elevate your digital skills. Stay tuned.
        </p>

        <div class="countdown" aria-label="Countdown to launch">
          <div class="countdown__unit">
            <span class="countdown__value">{{ pad(timeLeft().days) }}</span>
            <span class="countdown__label">Days</span>
          </div>
          <span class="countdown__sep" aria-hidden="true">:</span>
          <div class="countdown__unit">
            <span class="countdown__value">{{ pad(timeLeft().hours) }}</span>
            <span class="countdown__label">Hours</span>
          </div>
          <span class="countdown__sep" aria-hidden="true">:</span>
          <div class="countdown__unit">
            <span class="countdown__value">{{ pad(timeLeft().minutes) }}</span>
            <span class="countdown__label">Minutes</span>
          </div>
          <span class="countdown__sep" aria-hidden="true">:</span>
          <div class="countdown__unit">
            <span class="countdown__value">{{ pad(timeLeft().seconds) }}</span>
            <span class="countdown__label">Seconds</span>
          </div>
        </div>

        <p class="academy-page__launch-date">Launching May 1, 2026</p>
      </div>
    </main>
  `,
  styles: [`
    .academy-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      background: linear-gradient(135deg, #001829 0%, #003c52 60%, #005a7a 100%);
      padding-top: 72px;
    }

    .academy-page__bg {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    .academy-page__orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.25;
    }

    .academy-page__orb--1 {
      width: 600px;
      height: 600px;
      background: #00b4d8;
      top: -150px;
      right: -100px;
    }

    .academy-page__orb--2 {
      width: 400px;
      height: 400px;
      background: #0077b6;
      bottom: -100px;
      left: -80px;
    }

    .academy-page__content {
      position: relative;
      z-index: 1;
      text-align: center;
      padding: 2rem 1.5rem;
      max-width: 700px;
      width: 100%;
    }

    .academy-page__badge {
      display: inline-block;
      padding: 0.35rem 1rem;
      background: rgba(0, 180, 216, 0.2);
      border: 1px solid rgba(0, 180, 216, 0.5);
      border-radius: 999px;
      color: #7dd3fc;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 1.5rem;
    }

    .academy-page__title {
      font-size: clamp(2rem, 6vw, 3.5rem);
      font-weight: 900;
      color: #ffffff;
      line-height: 1.15;
      margin: 0 0 1.25rem;
    }

    .academy-page__title--accent {
      background: linear-gradient(90deg, #00b4d8, #7dd3fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .academy-page__subtitle {
      color: #cbd5e1;
      font-size: 1.0625rem;
      line-height: 1.7;
      max-width: 520px;
      margin: 0 auto 2.5rem;
    }

    /* Countdown */
    .countdown {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      flex-wrap: wrap;
    }

    .countdown__unit {
      display: flex;
      flex-direction: column;
      align-items: center;
      background: rgba(255, 255, 255, 0.07);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 12px;
      padding: 1rem 1.25rem;
      min-width: 90px;
      backdrop-filter: blur(8px);
    }

    .countdown__value {
      font-size: clamp(2rem, 5vw, 3rem);
      font-weight: 800;
      color: #ffffff;
      line-height: 1;
      font-variant-numeric: tabular-nums;
    }

    .countdown__label {
      font-size: 0.7rem;
      font-weight: 600;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-top: 0.4rem;
    }

    .countdown__sep {
      font-size: 2.5rem;
      font-weight: 800;
      color: rgba(255, 255, 255, 0.3);
      line-height: 1;
      padding-bottom: 1.5rem;
    }

    .academy-page__launch-date {
      color: #7dd3fc;
      font-size: 0.9rem;
      font-weight: 600;
      letter-spacing: 0.05em;
    }

    @media (max-width: 480px) {
      .countdown__unit { min-width: 70px; padding: 0.75rem 0.875rem; }
      .countdown__sep { font-size: 1.75rem; }
    }
  `],
})
export class AcademyCountdownComponent implements OnInit, OnDestroy {
  readonly navService = inject(NavService);

  private readonly TARGET = new Date('2026-05-01T00:00:00');
  private intervalId: ReturnType<typeof setInterval> | null = null;

  timeLeft = signal<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  ngOnInit(): void {
    this.navService.load();
    this.tick();
    this.intervalId = setInterval(() => this.tick(), 1000);
  }

  ngOnDestroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  private tick(): void {
    const diff = this.TARGET.getTime() - Date.now();
    if (diff <= 0) {
      this.timeLeft.set({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      return;
    }
    const days    = Math.floor(diff / 86_400_000);
    const hours   = Math.floor((diff % 86_400_000) / 3_600_000);
    const minutes = Math.floor((diff % 3_600_000) / 60_000);
    const seconds = Math.floor((diff % 60_000) / 1_000);
    this.timeLeft.set({ days, hours, minutes, seconds });
  }

  pad(n: number): string {
    return n.toString().padStart(2, '0');
  }
}
