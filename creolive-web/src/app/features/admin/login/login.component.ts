import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NgIf } from '@angular/common';
import { LucideAngularModule, Eye, EyeOff } from 'lucide-angular';
import { AuthService } from '../../../core/services/auth.service';
import { ButtonComponent } from '../../../shared/components/button/button.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, NgIf, LucideAngularModule, ButtonComponent],
  template: `
    <div class="login-page" data-theme="dark">
      <div class="login-card">

        <!-- Logo -->
        <div class="login-card__logo">
          <img src="images/main-full-logo.png" alt="CREOLIVE DIGITAL" width="160" height="40" />
        </div>

        <h1 class="login-card__title">Admin Sign In</h1>
        <p class="login-card__subtitle">Access your content management panel</p>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="login-card__form">

          <!-- Username -->
          <div class="login-field">
            <label for="login-username" class="login-field__label">Username</label>
            <input
              id="login-username"
              type="text"
              class="login-field__input"
              [class.login-field__input--error]="usernameError"
              formControlName="username"
              autocomplete="username"
              placeholder="admin"
            />
          </div>

          <!-- Password -->
          <div class="login-field">
            <label for="login-password" class="login-field__label">Password</label>
            <div class="login-field__password-wrap">
              <input
                id="login-password"
                [type]="showPassword() ? 'text' : 'password'"
                class="login-field__input"
                [class.login-field__input--error]="passwordError"
                formControlName="password"
                autocomplete="current-password"
                placeholder="••••••••"
              />
              <button
                type="button"
                class="login-field__eye"
                (click)="showPassword.update(v => !v)"
                [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
              >
                <lucide-icon [img]="showPassword() ? eyeOff : eye" size="18" aria-hidden="true" />
              </button>
            </div>
          </div>

          <!-- Error message -->
          <div *ngIf="errorMessage()" class="login-error" role="alert">
            {{ errorMessage() }}
          </div>

          <!-- Submit -->
          <app-button
            type="submit"
            variant="primary"
            size="lg"
            [fullWidth]="true"
            [loading]="loading()"
          >Sign In</app-button>

        </form>

      </div>
    </div>
  `,
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  readonly form = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly showPassword = signal(false);

  readonly eye = Eye;
  readonly eyeOff = EyeOff;

  get usernameError(): boolean {
    const c = this.form.controls.username;
    return c.invalid && (c.dirty || c.touched);
  }

  get passwordError(): boolean {
    const c = this.form.controls.password;
    return c.invalid && (c.dirty || c.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.errorMessage.set('');
    const { username, password } = this.form.value;
    this.auth.login({ username: username!, password: password! }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/admin/dashboard';
          void this.router.navigateByUrl(returnUrl);
        } else {
          this.errorMessage.set(res.message ?? 'Invalid username or password');
        }
      },
      error: (err) => {
        this.loading.set(false);
        if (err?.status === 429) {
          const retry = err?.error?.message ?? 'Too many attempts. Please wait before trying again.';
          this.errorMessage.set(retry);
        } else {
          this.errorMessage.set('Invalid username or password');
        }
      },
    });
  }
}
