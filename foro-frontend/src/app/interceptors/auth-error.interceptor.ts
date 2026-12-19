import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { inject } from '@angular/core';

const errorMessages: Record<number, string> = {
  0: 'No se pudo conectar con el servidor. Verifica que los microservicios estén disponibles.',
  401: 'Las credenciales no son válidas o la sesión expiró.',
  403: 'No tienes permisos para realizar esta acción.',
  404: 'El recurso solicitado no existe.',
  500: 'Ocurrió un error interno en el servidor.'
};

export const authErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const isPublicAuthRequest = request.url.endsWith('/login')
    || request.url.includes('/password-reset/');
  const token = isPublicAuthRequest ? null : authService.basicToken;
  const authorizedRequest = token && !request.headers.has('Authorization')
    ? request.clone({ setHeaders: { Authorization: token } })
    : request;

  return next(authorizedRequest).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const respuesta = error.error;
        const mensajeServidor = typeof respuesta === 'object'
          && respuesta !== null
          && 'mensaje' in respuesta
          && typeof respuesta.mensaje === 'string'
          ? respuesta.mensaje
          : '';
        return throwError(() => new Error(
          mensajeServidor || errorMessages[error.status] || `Error HTTP ${error.status}.`
        ));
      }
      return throwError(() => error);
    })
  );
};
