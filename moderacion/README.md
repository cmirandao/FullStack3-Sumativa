# Microservicio de Moderación

Microservicio Spring Boot 3.3.5 generado desde `microservicio-arquetipo`.

## Ejecución local

La conexión usa la Wallet local `Wallet_DBSumativa` y la configuración incluida en `application.properties`. Luego ejecuta:

```bash
mvn spring-boot:run
```

El servicio escucha en `http://localhost:8083`. CORS permite el frontend local en `http://localhost:4200`.

## API

Las rutas requieren HTTP Basic y el rol `ADMIN` o `MODERADOR`:

- `PUT /api/moderacion/publicaciones/{id}/estado?estado=ACTIVO|BANEADO`
- `PUT /api/moderacion/comentarios/{id}/estado?estado=ACTIVO|BANEADO`

El frontend obtiene publicaciones y comentarios desde `foro`; este microservicio es dueño de las modificaciones de estado.

## Pruebas

```bash
mvn test
```
