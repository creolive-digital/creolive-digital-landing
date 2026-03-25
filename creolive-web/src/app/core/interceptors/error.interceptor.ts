import {
  HttpInterceptorFn, HttpErrorResponse, HttpRequest, HttpHandlerFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, throwError } from 'rxjs';
import { catchError, filter, switchMap, take, tap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

// Shared refresh-lock state (module-level singleton)
const refreshing$ = new BehaviorSubject<boolean>(false);

function waitForRefreshComplete() {
  return refreshing$.pipe(filter(v => !v), take(1));
}

export const errorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  const isAdminRequest = req.url.includes('/api/v1/admin');
  const isAuthRequest  = req.url.includes('/auth/');

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || !isAdminRequest || isAuthRequest) {
        return throwError(() => error);
      }

      // If already refreshing, queue this request until refresh completes
      if (refreshing$.getValue()) {
        return waitForRefreshComplete().pipe(
          switchMap(() => {
            const token = auth.accessToken();
            if (!token) return throwError(() => error);
            const retried = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
            return next(retried);
          }),
        );
      }

      // Start refresh
      refreshing$.next(true);
      return auth.refreshToken().pipe(
        tap(res => {
          refreshing$.next(false);
          if (!res.success) {
            auth.clearToken();
          }
        }),
        switchMap(res => {
          if (res.success && res.data) {
            const retried = req.clone({
              setHeaders: { Authorization: `Bearer ${res.data.accessToken}` },
            });
            return next(retried);
          }
          auth.clearToken();
          void router.navigate(['/admin/login']);
          toast.info('Session expired', 'Please log in again.');
          return throwError(() => error);
        }),
        catchError(() => {
          refreshing$.next(false);
          auth.clearToken();
          void router.navigate(['/admin/login']);
          toast.info('Session expired', 'Please log in again.');
          return throwError(() => error);
        }),
      );
    }),
  );
};
