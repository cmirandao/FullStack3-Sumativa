# Changelog

Todas las modificaciones notables de este microservicio serán documentadas en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto se adhiere a [Semantic Versioning](https://semver.org/lang/es/).

---

## [No publicado]

### Seguridad
- La creación de publicaciones y comentarios asigna el autor desde la identidad autenticada, ignorando `idUsuario` enviado por el cliente.
- Los usuarios solo pueden editar sus propias publicaciones y comentarios; `ADMIN` y `MODERADOR` conservan sus permisos existentes.

## [2.0.0] - 2026-12-12

### Agregado
- CORS global para el frontend local y lectura pública de categorías, publicaciones y comentarios.
- Autenticación Basic basada en los usuarios y roles compartidos con el microservicio de usuarios.

### Seguridad
- Las operaciones de escritura requieren autenticación y conservan sus restricciones por rol.
- Las acciones de baneo se delegan al microservicio independiente `moderacion`.

## [1.2.0] - 2026-11-22

### Agregado
- Estandarización de respuestas REST mediante el patrón Builder (`ApiResponse.Builder<T>`).
- Soporte de autenticación HTTP Basic en `SecurityConfig` (`httpBasic` y `UserDetailsService`) para validar roles en endpoints protegidos con `@PreAuthorize`.
- `Dockerfile` basado en `eclipse-temurin:21-jdk-jammy` empaquetando el `.jar` compilado y `Wallet_DBSumativa` en el puerto `8082`.

### Correcciones
- Ajuste de genéricos parametrizados en `ResponseEntity<ApiResponse<...>>` para evitar errores de compilación y tipos crudos.

---

## [1.1.0] - 2026-11-08

### Agregado
- Integración de Spring Security con `spring-security-test` para pruebas unitarias de controladores protegidos.
- Control de acceso por anotaciones (`@PreAuthorize`) restringiendo la creación de categorías a administradores (`ADMIN`), y la moderación/eliminación de contenido a roles `ADMIN` y `MODERADOR`.

### Cambios
- Actualización de `ForoControllerTest` incorporando `@WithMockUser` para simular autoridades y validar códigos HTTP `403 Forbidden` ante accesos no autorizados.

---

## [1.0.0] - 2026-11-01

### Agregado
- Estructuración inicial del microservicio con Spring Boot y Java 21.
- Configuración de persistencia con Oracle Cloud Autonomous Database mediante Wallet de seguridad (`Wallet_DBSumativa`) y driver JDBC.
- Endpoints principales para la gestión del dominio.
- Manejo centralizado de excepciones con `@ControllerAdvice` y validaciones de payloads.
- Pruebas unitarias e de integración con JUnit 5 y MockMvc (`BUILD SUCCESS`).

### Cambios
- Optimización de inyección de dependencias por constructor (`private final`) para cumplir con los estándares de calidad de código.
- Eliminación de anotaciones redundantes en las interfaces de repositorio (`@Repository`).

### Correcciones
- Corrección de tipado en los retornos de los controladores (`ResponseEntity` parametrizado).
- Depuración de advertencias de compilación en entorno de desarrollo (VS Code).