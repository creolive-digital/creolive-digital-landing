import {
  Component, inject, signal, ElementRef, ViewChild, AfterViewChecked,
  HostListener,
} from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { LucideAngularModule, LogOut, X, AlertTriangle } from 'lucide-angular';

@Component({
  selector: 'app-logout-button',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <!-- Logout trigger button -->
    <button
      class="logout-btn"
      (click)="openDialog()"
      aria-label="Log out"
      title="Log out"
    >
      <lucide-icon [img]="LogOutIcon" size="18" aria-hidden="true" />
      <span>Log out</span>
    </button>

    <!-- Confirmation dialog backdrop -->
    @if (showDialog()) {
      <div
        class="dialog-backdrop"
        role="presentation"
        (click)="onBackdropClick($event)"
      >
        <div
          #dialogEl
          class="dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
          aria-describedby="logout-dialog-desc"
          tabindex="-1"
        >
          <div class="dialog__icon">
            <lucide-icon [img]="AlertTriangleIcon" size="22" aria-hidden="true" />
          </div>

          <h2 class="dialog__title" id="logout-dialog-title">Log out?</h2>
          <p class="dialog__desc" id="logout-dialog-desc">
            Your session will be terminated. You will need to log in again to
            access the admin panel.
          </p>

          <div class="dialog__actions">
            <button
              class="dialog__btn dialog__btn--cancel"
              (click)="cancel()"
              [disabled]="loading()"
            >
              Cancel
            </button>
            <button
              #confirmBtn
              class="dialog__btn dialog__btn--confirm"
              (click)="confirmLogout()"
              [disabled]="loading()"
              aria-label="Confirm log out"
            >
              @if (loading()) {
                <span class="dialog__spinner" aria-hidden="true"></span>
                Logging out…
              } @else {
                <lucide-icon [img]="LogOutIcon" size="16" aria-hidden="true" />
                Log out
              }
            </button>
          </div>

          <button
            class="dialog__close"
            (click)="cancel()"
            [disabled]="loading()"
            aria-label="Close dialog"
          >
            <lucide-icon [img]="XIcon" size="16" aria-hidden="true" />
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    /* ── Trigger button ─────────────────────────────────────────────── */
    .logout-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.45rem 0.85rem;
      border: 1px solid rgba(255,255,255,.18);
      border-radius: 8px;
      background: transparent;
      color: rgba(255,255,255,.75);
      font-size: 0.82rem;
      font-weight: 500;
      cursor: pointer;
      transition: background .15s, color .15s, border-color .15s;
    }
    .logout-btn:hover {
      background: rgba(255,255,255,.08);
      color: #fff;
      border-color: rgba(255,255,255,.3);
    }
    .logout-btn:focus-visible {
      outline: 2px solid var(--color-primary, #00b4d8);
      outline-offset: 2px;
    }

    /* ── Backdrop ───────────────────────────────────────────────────── */
    .dialog-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,.55);
      backdrop-filter: blur(3px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn .15s ease;
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

    /* ── Dialog ─────────────────────────────────────────────────────── */
    .dialog {
      position: relative;
      background: var(--bg-surface, #1a2332);
      border: 1px solid var(--border-color, rgba(255,255,255,.12));
      border-radius: 14px;
      padding: 2rem 2rem 1.75rem;
      width: min(420px, calc(100vw - 2rem));
      box-shadow: 0 20px 60px rgba(0,0,0,.4);
      animation: slideUp .2s ease;
      outline: none;
    }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(12px) scale(.97); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }

    .dialog__icon {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(234,179,8,.12);
      border: 1px solid rgba(234,179,8,.25);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1.1rem;
      color: #eab308;
    }

    .dialog__title {
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--text-primary, #f1f5f9);
      margin-bottom: 0.5rem;
    }

    .dialog__desc {
      font-size: 0.85rem;
      color: var(--text-secondary, #94a3b8);
      line-height: 1.55;
      margin-bottom: 1.5rem;
    }

    .dialog__actions {
      display: flex;
      gap: 0.6rem;
      justify-content: flex-end;
    }

    .dialog__btn {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.55rem 1.1rem;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: background .15s, opacity .15s;
    }
    .dialog__btn:disabled { opacity: .6; cursor: not-allowed; }
    .dialog__btn:focus-visible {
      outline: 2px solid var(--color-primary, #00b4d8);
      outline-offset: 2px;
    }

    .dialog__btn--cancel {
      background: transparent;
      border: 1px solid var(--border-color, rgba(255,255,255,.15));
      color: var(--text-secondary, #94a3b8);
    }
    .dialog__btn--cancel:hover:not(:disabled) {
      background: rgba(255,255,255,.06);
      color: var(--text-primary, #f1f5f9);
    }

    .dialog__btn--confirm {
      background: #dc2626;
      border: 1px solid #dc2626;
      color: #fff;
    }
    .dialog__btn--confirm:hover:not(:disabled) { background: #b91c1c; border-color: #b91c1c; }

    .dialog__spinner {
      width: 14px;
      height: 14px;
      border: 2px solid rgba(255,255,255,.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin .7s linear infinite;
      display: inline-block;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .dialog__close {
      position: absolute;
      top: 0.85rem;
      right: 0.85rem;
      width: 30px;
      height: 30px;
      border-radius: 6px;
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-secondary, #94a3b8);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background .15s, color .15s;
    }
    .dialog__close:hover:not(:disabled) {
      background: rgba(255,255,255,.08);
      color: var(--text-primary, #f1f5f9);
    }
    .dialog__close:focus-visible {
      outline: 2px solid var(--color-primary, #00b4d8);
      outline-offset: 2px;
    }
  `],
})
export class LogoutButtonComponent implements AfterViewChecked {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  protected readonly LogOutIcon = LogOut;
  protected readonly AlertTriangleIcon = AlertTriangle;
  protected readonly XIcon = X;

  readonly showDialog = signal(false);
  readonly loading = signal(false);

  @ViewChild('dialogEl') private dialogEl?: ElementRef<HTMLElement>;
  private shouldFocus = false;

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showDialog() && !this.loading()) this.cancel();
  }

  openDialog(): void {
    this.showDialog.set(true);
    this.shouldFocus = true;
  }

  cancel(): void {
    this.showDialog.set(false);
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('dialog-backdrop')) {
      this.cancel();
    }
  }

  confirmLogout(): void {
    this.loading.set(true);
    this.auth.logout().subscribe({
      next: () => {
        // AuthService.logout() already clears the token and navigates to /admin/login
        this.loading.set(false);
        this.showDialog.set(false);
      },
      error: () => {
        // Even if the server call fails, clear the local session
        this.auth.clearToken();
        this.loading.set(false);
        this.showDialog.set(false);
        this.toast.info('Logged out', 'Session cleared locally.');
      },
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldFocus && this.dialogEl) {
      this.dialogEl.nativeElement.focus();
      this.shouldFocus = false;
    }
  }
}
