# Proyecto Fullstack 3: Sistema de Foros en Línea

Este proyecto implementa una arquitectura basada en microservicios independientes con Spring Boot 3, un arquetipo Maven reutilizable, un frontend en Angular 22, patrones de diseño empresariales, persistencia en **Oracle Cloud Autonomous Database**, despliegue en contenedores con Docker y estrategia de control de versiones **Trunk Based Development (TBD)**.

---

## Arquitectura del Sistema

El sistema se compone de microservicios desacoplados, un arquetipo base, el frontend web y el script relacional de base de datos:

1. **`microservicio-arquetipo`**:
   - Plantilla Maven reutilizable (`maven-archetype`) preconfigurada con Java 21, Spring Boot 3.3.5, Spring Web, Data JPA, Validation, Lombok y dependencias de seguridad/conexión para Oracle Cloud (`ojdbc11`, `oraclepki`, `osdt_cert`, `osdt_core`).
2. **`usuarios` (Puerto `8081`)**:
   - Gestión de perfiles, roles y control de acceso (`ADMIN`, `MODERADOR`, `USUARIO`).
   - Autenticación (`POST /api/usuarios/login`), soporte de Basic Auth en `SecurityConfig`, protección de credenciales (`password` solo escritura) y respuestas estandarizadas con el **Patrón Builder** (`ApiResponse.Builder`).
3. **`foro` (Puerto `8082`)**:
   - Administración de categorías, publicaciones, búsqueda y comentarios. El autor se obtiene de la identidad autenticada al crear contenido, y los usuarios solo pueden editar sus propias publicaciones y comentarios; `ADMIN` y `MODERADOR` conservan sus permisos de gestión.
4. **`moderacion` (Puerto `8083`)**:
   - Baneo y restauración de publicaciones y comentarios.
   - API REST protegida por HTTP Basic y roles `ADMIN` y `MODERADOR`; comparte Oracle Cloud con `usuarios` y `foro`.
5. **`foro-frontend` (Puerto `4200` en dev / `80` en Nginx)**:
   - Interfaz web **Foro Vanguard** en Angular 22 con modo oscuro sobrio, 5 categorías, validación de contraseñas (8–24 caracteres, letras/números y carácter especial), `authGuard`, `roleGuard` y ocultamiento de acciones privadas sin sesión.
   - Integra las APIs de los tres microservicios e incluye una recuperación de contraseña de demostración que valida el correo registrado y muestra un aviso sin enviar email ni cambiar la contraseña.

---

## Patrones de Diseño y Lineamientos

- **Patrón Builder:** Implementado mediante la clase genérica `ApiResponse<T>` (`ApiResponse.Builder`) en los controladores de `usuarios` y `foro` para construir respuestas JSON consistentes (`exito`, `mensaje`, `datos`, `timestamp`).
- **Patrón Singleton y Arquitectura en Capas:** Gestión de beans únicos en Spring (`@Service`, `@Repository`) bajo el modelo `Controller -> Service -> Repository -> Model/DTO`, y servicios `providedIn: 'root'` en Angular.
- **Patrón Observer:** Implementado con `BehaviorSubject` en los servicios del frontend para reflejar en tiempo real la sesión activa, publicaciones y moderación.
- **Estrategia de Branching:** **Trunk Based Development (TBD)** con ramas de corta duración (`feature/*`) integradas hacia `main`.

---

## Tecnologías y Stack Tecnológico

- **Backend:** Java 21, Spring Boot 3.3.5, Apache Maven 3
- **Frontend:** Angular 22, TypeScript, Bootstrap 5, Bootstrap Icons, Zone.js
- **Seguridad:** Spring Security (`@PreAuthorize`, `httpBasic`, control de acceso basado en roles) y guards en Angular
- **Persistencia:** Spring Data JPA / Hibernate
- **Base de Datos:** Oracle Cloud Autonomous Database (Wallet de seguridad y `ojdbc11`)
- **Calidad y Pruebas:** JUnit 5, Mockito, MockMvc, Spring Security Test (`@WithMockUser`) y Postman
- **Contenedores y Cloud:** Docker, Nginx y Docker Hub / Cloud (`camo86`)

---

## Estructura del Repositorio

```text
FullStack3-Sumativa/
│
├── microservicio-arquetipo/ # Arquetipo Maven base para microservicios Spring Boot 3
│   ├── src/
│   ├── CHANGELOG.md
│   └── pom.xml
│
├── usuarios/                # Microservicio de gestión de usuarios y login (Puerto 8081)
│   ├── src/
│   ├── Wallet_DBSumativa/   # Wallet de Oracle Cloud (local)
│   ├── Dockerfile
│   ├── CHANGELOG.md
│   └── pom.xml
│
├── foro/                    # Microservicio de categorías, temas y comentarios (Puerto 8082)
│   ├── src/
│   ├── Wallet_DBSumativa/   # Wallet de Oracle Cloud (local)
│   ├── Dockerfile
│   ├── CHANGELOG.md
│   └── pom.xml
│
├── moderacion/               # Microservicio de baneo de publicaciones y comentarios (Puerto 8083)
│   ├── src/
│   ├── Dockerfile
│   ├── CHANGELOG.md
│   └── pom.xml
│
├── foro-frontend/           # Aplicación web Angular 22 (Foro Vanguard)
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── CHANGELOG.md
│   ├── README.md
│   └── package.json
│
├── script_foro_bd.sql       # Script SQL de creación de tablas y datos base en Oracle Cloud
└── README.md                # Documentación principal del proyecto
```

---

## Requisitos Previos e Instalación por Sistema Operativo

### macOS (Apple Silicon / Intel con Homebrew)

1. Instalar herramientas base:
   ```bash
   brew install openjdk@21 maven node git
   brew install --cask docker visual-studio-code postman
   ```

2. Instalar Angular CLI globalmente:
   ```bash
   npm install -g @angular/cli
   ```

3. Importante (PATH en zsh): Si `ng` o `java` no son reconocidos en la terminal, agrega las rutas a `~/.zshrc` y recarga:
   ```bash
   echo 'export PATH="/opt/homebrew/bin:$(npm config get prefix)/bin:$PATH"' >> ~/.zshrc
   source ~/.zshrc
   ```

4. Verificar instalación:
   ```bash
   java -version && mvn -v && node -v && ng version && docker --version
   ```

### Windows (PowerShell / Git Bash)

1. Instalar JDK 21 (OpenJDK / Temurin), Apache Maven, Node.js (LTS), Git, Docker Desktop y Postman.

2. Configurar las variables de entorno del sistema (`JAVA_HOME`, `MAVEN_HOME` y agregar sus carpetas `\bin` al `Path`).

3. Instalar Angular CLI en PowerShell:
   ```powershell
   npm install -g @angular/cli
   ```

4. Verificar instalación:
   ```powershell
   java -version; mvn -v; node -v; ng version; docker --version
   ```

---

## Configuración de la Base de Datos (Oracle Cloud)

1. Ejecuta `script_foro_bd.sql` en tu instancia de **Oracle Cloud Autonomous Database**.
2. Recibe la carpeta `Wallet_DBSumativa` por separado y cópiala en las tres raíces de los microservicios:
   ```text
   usuarios/Wallet_DBSumativa/
   foro/Wallet_DBSumativa/
   moderacion/Wallet_DBSumativa/
   ```
   Cada copia debe contener `tnsnames.ora` y `sqlnet.ora`. Estas carpetas no se versionan porque contienen configuración sensible.
3. Si ejecutas los microservicios desde IntelliJ o VS Code, usa cada carpeta del módulo como directorio de trabajo. La ruta relativa `./Wallet_DBSumativa` debe apuntar a la copia correspondiente.
4. Verifica en `application.properties` de los tres microservicios la conexión al servicio `dbsumativa_high` en el puerto `1522`.
5. La recuperación de contraseña es una demostración: valida que el correo esté registrado y muestra un aviso, pero no envía correos ni cambia la contraseña.
6. Si la base de datos ya contiene los usuarios de prueba, ejecuta únicamente las actualizaciones de contraseña del archivo `script_foro_bd.sql` antes de iniciar los microservicios. Los usuarios existentes deben usar los hashes BCrypt y no sus contraseñas en texto plano.

---

## Instalación del Arquetipo Maven

Para registrar el arquetipo en tu repositorio local (`~/.m2`):

### macOS / Linux:
```bash
cd microservicio-arquetipo
mvn clean install
```

### Windows (PowerShell):
```powershell
cd microservicio-arquetipo
mvn clean install
```

---

## Ejecución, Compilación y Pruebas

### 1. Compilar (solo Build `.jar`)
Ejecuta dentro de `usuarios`, `foro` o `moderacion`:

| Acción | macOS / Linux | Windows (PowerShell) |
| :--- | :--- | :--- |
| Build con tests | `mvn clean package` | `mvn clean package` |
| Build sin tests | `mvn clean package -DskipTests` | `mvn clean package -DskipTests` |
| Solo pruebas unitarias | `mvn test` (o `./mvnw test`) | `mvn test` (o `.\mvnw.cmd test`) |

### 2. Levantar los microservicios y frontend en desarrollo
Abre terminales independientes:

- **Terminal 1 (`usuarios` - Puerto `8081`):**
  - **macOS / Linux:** `cd usuarios && mvn spring-boot:run`
  - **Windows:** `cd usuarios; mvn spring-boot:run`
- **Terminal 2 (`foro` - Puerto `8082`):**
  - **macOS / Linux:** `cd foro && mvn spring-boot:run`
  - **Windows:** `cd foro; mvn spring-boot:run`
- **Terminal 3 (`moderacion` - Puerto `8083`):**
  - **macOS / Linux:** `cd moderacion && mvn spring-boot:run`
  - **Windows:** `cd moderacion; mvn spring-boot:run`
- **Terminal 4 (`foro-frontend` - Puerto `4200`):**
  - **macOS / Linux:** `cd foro-frontend && ng serve --open`
  - **Windows:** `cd foro-frontend; ng serve --open`

---

## Docker y Despliegue

### Ejecutar el Full Stack completo

Los comandos se ejecutan desde la raíz del repositorio, donde se encuentra `docker-compose.yml`. Antes de construir las imágenes, genera los archivos `.jar` de los tres microservicios:

```bash
cd /Users/caro/Desktop/Proyects/FullStack3-Sumativa

cd usuarios && mvn clean package
cd ../foro && mvn clean package
cd ../moderacion && mvn clean package
cd ..

docker compose build
docker compose up -d
docker compose ps

until curl -fsS http://localhost:4200/api/foro/categorias >/dev/null; do
  echo "Esperando que los microservicios estén disponibles..."
  sleep 3
done

curl -I http://localhost:4200
docker compose logs --tail=50
```

El frontend queda disponible en `http://localhost:4200` y Nginx enruta `/api/usuarios`, `/api/foro` y `/api/moderacion` hacia los contenedores correspondientes. Los archivos `.jar` deben existir en `usuarios/target/usuarios-2.0.0.jar`, `foro/target/foro-2.0.0.jar` y `moderacion/target/moderacion-2.0.0.jar` antes de construir las imágenes.

Los backends permanecen aislados en la red interna de Docker y no publican puertos en el host. Esta configuración evita conflictos con otros servicios locales y permite que el frontend sea el único punto público.

Si se usa el frontend de Docker, no ejecutes `npm start` al mismo tiempo. Angular local utiliza `localhost:8082` desde el sistema anfitrión, mientras que los backends de Compose solo son accesibles dentro de la red Docker.

Para detener los servicios:

```bash
docker compose down
```

### Verificar la base de datos con SQLcl

Los comandos de SQLcl se ejecutan en una terminal de macOS, no dentro de Docker ni dentro de la aplicación Angular. SQLcl debe estar instalado y disponible en el `PATH`.

Desde la raíz del proyecto:

```bash
cd /Users/caro/Desktop/Proyects/FullStack3-Sumativa

sql /nolog
set cloudconfig /Users/caro/Desktop/Proyects/FullStack3-Sumativa/usuarios/Wallet_DBSumativa
connect ADMIN@dbsumativa_high
SELECT table_name FROM user_tables ORDER BY table_name;
exit
```

La ruta indicada debe apuntar a la carpeta `Wallet_DBSumativa` que contiene `tnsnames.ora`. SQLcl solicitará la contraseña de `ADMIN`. Si la consulta muestra las tablas del proyecto, la conexión y los datos están disponibles aunque falle la interfaz web **Database Actions** de Oracle.

### Imágenes en Docker Hub / Cloud
Las imágenes publicadas bajo la cuenta **`camo86`** pueden consultarse en Docker Hub y descargarse/ejecutarse con `docker pull` / `docker run`:

- `camo86/foro-usuarios:1.0`
- `camo86/foro-servicio:1.0`
- `camo86/foro-frontend:1.0`

Para publicar una nueva versión desde este repositorio:

```bash
docker tag fullstack3-sumativa-usuarios:latest camo86/foro-usuarios:2.0
docker tag fullstack3-sumativa-foro:latest camo86/foro-servicio:2.0
docker tag fullstack3-sumativa-moderacion:latest camo86/foro-moderacion:2.0
docker tag fullstack3-sumativa-frontend:latest camo86/foro-frontend:2.0
docker push camo86/foro-usuarios:2.0
docker push camo86/foro-servicio:2.0
docker push camo86/foro-moderacion:2.0
docker push camo86/foro-frontend:2.0
```

En el proveedor Cloud, publica el frontend con `camo86/foro-frontend:2.0` y configura las rutas `/api/usuarios`, `/api/foro` y `/api/moderacion` hacia los servicios backend. El despliegue Cloud requiere autenticar Docker y configurar las credenciales de Oracle en el proveedor; no deben incluirse en imágenes ni repositorios.

---

## Pruebas Frontend y SonarQube Local

SonarScanner es el cliente de análisis; también necesitas que el servidor SonarQube esté instalado localmente y activo en `http://localhost:9000` (no basta con instalar el scanner). En macOS, instala el cliente con Homebrew:

```bash
brew install sonar-scanner
sonar-scanner --version
```

Inicia el servidor SonarQube local desde su instalación y confirma que responda antes de analizar:

```bash
curl http://localhost:9000/api/system/status
```

La respuesta debe incluir `"status":"UP"`. En `foro-frontend`, instala dependencias, ejecuta las pruebas y genera LCOV:

```bash
cd foro-frontend
npm ci
npm run test:ci
test -s coverage/foro-frontend/lcov.info
```

La configuración del proyecto apunta explícitamente a `http://localhost:9000`. Crea un token de análisis desde la interfaz de SonarQube y pásalo mediante una variable de entorno; no lo guardes en el repositorio:

```bash
export SONAR_TOKEN="<token-generado-en-sonarqube>"
sonar-scanner
unset SONAR_TOKEN
```

Ejecuta `sonar-scanner` desde `foro-frontend`. Luego revisa el proyecto `foro-vanguard-frontend` en SonarQube y confirma la métrica **Coverage**. El análisis importa el reporte generado por Vitest en `coverage/foro-frontend/lcov.info`.

## Autores y Versión

- **Asignatura:** Desarrollo Fullstack 3
- **Versión del Proyecto:** 3.0.0