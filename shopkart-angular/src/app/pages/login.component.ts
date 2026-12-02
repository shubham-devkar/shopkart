
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],

  template: `
    <section class="auth-wrap">

      <div class="auth-art">
        <span class="eyebrow">WELCOME TO SHOPKART</span>

        <h1>Your next favourite thing is waiting.</h1>

        <p>
          Discover great finds across mobiles, electronics,
          fashion and more.
        </p>

        <div class="auth-benefits">
          <div class="benefit">
            <i class="bi bi-truck"></i>
            <span>Easy shopping experience</span>
          </div>

          <div class="benefit">
            <i class="bi bi-shield-check"></i>
            <span>Secure account access</span>
          </div>

          <div class="benefit">
            <i class="bi bi-heart"></i>
            <span>Your favourites in one place</span>
          </div>
        </div>

        <div class="auth-art-icon">
          <i class="bi bi-bag-heart-fill"></i>
        </div>
      </div>

      <div class="auth-card">

        <div class="brand-mini">
          <span class="brand-icon">
            <i class="bi bi-bag-check-fill"></i>
          </span>

          <span>
            Shop<span class="brand-yellow">Kart</span>
          </span>
        </div>

        <div class="auth-tabs">
          <button
            type="button"
            [class.selected]="mode === 'login'"
            (click)="switchMode('login')">
            Login
          </button>

          <button
            type="button"
            [class.selected]="mode === 'register'"
            (click)="switchMode('register')">
            Create account
          </button>
        </div>

        <h2>
          {{ mode === 'login' ? 'Welcome back!' : 'Create your account' }}
        </h2>

        <p class="muted">
          {{
            mode === 'login'
              ? 'Sign in to continue shopping.'
              : 'Join ShopKart and discover great deals.'
          }}
        </p>

        <form (ngSubmit)="submit()" #authForm="ngForm">

          <!-- Full Name -->
          <ng-container *ngIf="mode === 'register'">
            <label for="fullName">Full name</label>

            <div class="input-wrap">
              <i class="bi bi-person"></i>

              <input
                id="fullName"
                type="text"
                name="name"
                [(ngModel)]="name"
                required
                minlength="2"
                maxlength="100"
                placeholder="Enter your full name"
                autocomplete="name">
            </div>
          </ng-container>

          <!-- Email -->
          <label for="email">Email address</label>

          <div class="input-wrap">
            <i class="bi bi-envelope"></i>

            <input
              id="email"
              type="email"
              name="email"
              [(ngModel)]="email"
              required
              email
              placeholder="you@example.com"
              autocomplete="email">
          </div>

          <!-- Password -->
          <label for="password">Password</label>

          <div class="input-wrap">
            <i class="bi bi-lock"></i>

            <input
              id="password"
              [type]="showPassword ? 'text' : 'password'"
              name="password"
              [(ngModel)]="password"
              required
              minlength="6"
              maxlength="72"
              placeholder="At least 6 characters"
              [autocomplete]="mode === 'login'
                ? 'current-password'
                : 'new-password'">

            <button
              class="password-toggle"
              type="button"
              (click)="showPassword = !showPassword"
              [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'">

              <i
                [class]="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'">
              </i>
            </button>
          </div>

          <!-- Confirm Password -->
          <ng-container *ngIf="mode === 'register'">

            <label for="confirmPassword">Confirm Password</label>

            <div class="input-wrap">
              <i class="bi bi-lock-fill"></i>

              <input
                id="confirmPassword"
                [type]="showConfirmPassword ? 'text' : 'password'"
                name="confirmPassword"
                [(ngModel)]="confirmPassword"
                required
                minlength="6"
                maxlength="72"
                placeholder="Re-enter your password"
                autocomplete="new-password">

              <button
                class="password-toggle"
                type="button"
                (click)="showConfirmPassword = !showConfirmPassword"
                [attr.aria-label]="showConfirmPassword
                  ? 'Hide confirm password'
                  : 'Show confirm password'">

                <i
                  [class]="showConfirmPassword
                    ? 'bi bi-eye-slash'
                    : 'bi bi-eye'">
                </i>
              </button>
            </div>

          </ng-container>

          <!-- Submit -->
          <button
            class="submit-button"
            type="submit"
            [disabled]="busy || authForm.invalid">

            <span>
              {{
                busy
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Login to ShopKart'
                    : 'Create Account'
              }}
            </span>

            <i
              [class]="busy
                ? 'bi bi-arrow-repeat'
                : 'bi bi-arrow-right'">
            </i>
          </button>

        </form>

        <!-- Success -->
        <div class="status-message success" *ngIf="message">
          <i class="bi bi-check-circle-fill"></i>
          <span>{{ message }}</span>
        </div>

        <!-- Error -->
        <div class="status-message error" *ngIf="error">
          <i class="bi bi-exclamation-circle-fill"></i>
          <span>{{ error }}</span>
        </div>

        <div class="auth-footer">
          <i class="bi bi-shield-lock"></i>
          Your account is protected by ShopKart.
        </div>

      </div>
    </section>
  `,

  styleUrl: './login.component.css'
})

export class LoginComponent {

  private auth = inject(AuthService);
  private router = inject(Router);

  mode: 'login' | 'register' = 'login';

  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  message = '';
  error = '';

  busy = false;
  showPassword = false;
  showConfirmPassword = false;

  switchMode(mode: 'login' | 'register'): void {
    this.mode = mode;

    this.name = '';
    this.email = '';
    this.password = '';
    this.confirmPassword = '';

    this.message = '';
    this.error = '';

    this.showPassword = false;
    this.showConfirmPassword = false;
  }

  submit(): void {
    if (this.busy) {
      return;
    }

    this.error = '';
    this.message = '';

    if (this.mode === 'register') {

      if (this.password !== this.confirmPassword) {
        this.error = 'Password and Confirm Password do not match.';
        return;
      }

      this.busy = true;

      this.auth.register(
        this.name.trim(),
        this.email.trim(),
        this.password,
        this.confirmPassword
      ).subscribe({

        next: (response) => {
          this.busy = false;

          this.message =
            response.message || 'Account created successfully!';

          setTimeout(() => {
            this.router.navigateByUrl('/');
          }, 700);
        },

        error: (e) => {
          this.busy = false;

          this.error =
            e?.error?.message ||
            (e?.status === 0
              ? 'Cannot connect to backend. Check the server.'
              : 'Registration failed. Please try again.');
        }

      });

      return;
    }

    // LOGIN
    this.busy = true;

    this.auth.login(
      this.email.trim(),
      this.password
    ).subscribe({

      next: (response) => {
        this.busy = false;

        this.message =
          response.message || 'Login successful!';

        setTimeout(() => {
          this.router.navigateByUrl('/');
        }, 700);
      },

      error: (e) => {
        this.busy = false;

        this.error =
          e?.error?.message ||
          e?.error?.error ||
          (e?.status === 0
            ? 'Cannot connect to backend. Check the server.'
            : 'Invalid email or password.');
      }

    });
  }
}
