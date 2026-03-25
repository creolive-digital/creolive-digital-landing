import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && req.url.includes('/api/v1/admin') && !req.url.includes('/auth/')) {
        // Attempt silent token refresh
        return authService.refreshToken().pipe(
          switchMap((response) => {
            if (response.success && response.data) {
              const retried = req.clone({
                setHeaders: { Authorization: `Bearer ${response.data.accessToken}` },
              });
              return next(retried);
            }
            authService.clearToken();
            void router.navigate(['/admin/login']);
            return throwError(() => error);
          }),
          catchError(() => {
            authService.clearToken();
            void router.navigate(['/admin/login']);
            return throwError(() => error);
          }),
        );
      }

      return throwError(() => error);
    }),
  );
};
