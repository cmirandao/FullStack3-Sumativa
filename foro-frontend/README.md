# Foro Vanguard (`foro-frontend`)

Aplicación frontend desarrollada en **Angular 22** con **Bootstrap 5** y **Bootstrap Icons** para el sistema de foros en línea (**Desarrollo Full Stack III**).

## Características implementadas
- **Modo oscuro sobrio:** Superficies en tonos oscuros de baja fatiga visual con acentos azul y morado mate, sin fondos blancos.
- **Integración REST:** `HttpClient` consume `usuarios` en `http://localhost:8081/api/usuarios`, `foro` en `http://localhost:8082/api/foro` y `moderacion` en `http://localhost:8083/api/moderacion`.
- **Autenticación HTTP Basic:** La sesión se conserva de forma reactiva y el interceptor adjunta credenciales a las peticiones privadas y muestra errores HTTP comprensibles.
- **Foro y categorías:** Filtrado por categoría, búsqueda remota, creación de publicaciones, comentarios y acciones de moderación.
- **Control de sesión y roles:** Ocultamiento de opciones restringidas cuando no hay sesión iniciada y protección de rutas mediante `authGuard` y `roleGuard` (`ADMIN`, `MODERADOR`, `USUARIO`).
- **Validación de contraseñas:** Reglas aplicadas en registro y modificación de perfil (8 a 24 caracteres, letras y números, y al menos un carácter especial).
- **Recuperación de contraseña:** Validación del correo registrado y aviso de demostración; no envía emails ni cambia la contraseña.
- **Pruebas y análisis:** Tests unitarios con Vitest y reporte LCOV para SonarQube local.

## Desarrollo local

```bash
npm install
ng serve --open
```

El frontend requiere que los microservicios de usuarios (`8081`), foro (`8082`) y moderación (`8083`) estén en ejecución. CORS permite el origen `http://localhost:4200`.

La recuperación de contraseña consulta al servicio de usuarios para validar que el correo exista. Si está registrado, muestra un aviso de confirmación y un enlace para volver al foro; no envía emails ni restablece la contraseña.

## Pruebas

```bash
npm test -- --watch=false
npm run test:ci
```

`npm run test:ci` genera `coverage/foro-frontend/lcov.info`.

## SonarQube local

Inicia SonarQube local en `http://localhost:9000`, genera el reporte de cobertura y ejecuta el scanner desde esta carpeta:

```bash
npm run test:ci
sonar-scanner
```

La configuración se encuentra en `sonar-project.properties`.

## Compilación para producción

```bash
npm run build -- --configuration production
```

## Docker

```bash
docker build -t camo86/foro-frontend:3.0.0 .
docker run -d -p 4200:80 camo86/foro-frontend:3.0.0
```