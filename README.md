# Ferretería Digital

Plataforma de comercio electrónico para una ferretería o corralón. Incluye una tienda responsiva en React y una API Spring Boot para catálogo, usuarios, carrito, pedidos, pagos, comprobantes e imágenes.

La aplicación está organizada como un backend Java con Spring Boot y una persistencia relacional en MariaDB. La lógica de negocio se concentra en servicios independientes, con repositorios JPA, DTOs de entrada/salida, mappers y excepciones de dominio.

## Estado actual

La aplicación cuenta con una experiencia de compra de punta a punta y una API con reglas de negocio:

- El dominio y el modelo de datos principal están definidos como entidades JPA.
- Las operaciones de usuarios, catálogo, carrito, pedidos, pagos, comprobantes e imágenes están implementadas en la capa de servicios.
- La integración de imágenes utiliza Cloudinary.
- La gestión de imágenes tiene controladores REST disponibles.
- La tienda React permite buscar productos, explorar categorías, registrarse, iniciar sesión, gestionar el carrito y confirmar pedidos.
- La búsqueda está integrada junto al catálogo y al borrarla vuelve a consultarse el catálogo sin filtro de texto.
- La autenticación utiliza JWT firmado con HS256, transportado en una cookie `HttpOnly`; las APIs validan los roles en el servidor y las contraseñas no se persisten en `localStorage`.
- Los clientes pueden crear una cuenta con email y contraseña o registrarse/iniciar sesión con Google.
- Los vendedores pueden solicitar el alta con email y contraseña o con Google; el alta con Google solicita celular y dirección antes de enviar la solicitud.
- Las cuentas vendedoras quedan inactivas hasta su aprobación administrativa; las publicaciones de productos tienen una revisión independiente.
- Los registros normalizan el email, validan los datos obligatorios y rechazan emails ya registrados; una cuenta existente no se vincula automáticamente a Google solo por coincidir el email.
- Las consultas por WhatsApp incluyen nombre y descripción del producto, disponibilidad y un enlace directo a su ficha.
- Los perfiles de clientes y vendedores permiten actualizar datos y foto; los perfiles públicos de vendedores muestran productos y reputación.
- El ranking público ordena vendedores por promedio de calificaciones y usa la cantidad de opiniones como desempate.
- Los perfiles privados muestran vendedores o clientes recurrentes a partir de dos pedidos no cancelados, sin exponer correos de clientes a vendedores.
- El panel de administración permite crear categorías y subcategorías, filtrar productos por ambas y buscar usuarios por rol.
- Los controladores y servicios registran inicio, resultado, duración y errores sin escribir argumentos, cuerpos, credenciales ni tokens en los logs.
- Cada solicitud HTTP recibe un `X-Request-ID`, incluido en los logs para correlacionar el recorrido por filtros, controladores y servicios.
- Las rutas de carrito y compra requieren un cliente autenticado y carrito no vacío; los recursos administrativos requieren el rol `ADMIN`.
- Docker Compose crea de manera idempotente dos administradores y dos clientes iniciales en MariaDB con contraseñas BCrypt.
- La lógica de negocio cuenta con pruebas unitarias de servicios usando JUnit 5, Mockito y AssertJ.
- Docker Compose levanta MariaDB, Adminer, backend y frontend juntos de forma predeterminada.

## Objetivo del proyecto

Construir una base sólida para un e-commerce de productos de ferretería que permita:

1. Administrar categorías, subcategorías y productos.
2. Registrar y administrar usuarios clientes y administradores.
3. Mantener un carrito por cliente y controlar cantidades contra el stock.
4. Confirmar pedidos y administrar sus estados.
5. Registrar y procesar pagos.
6. Emitir comprobantes internos asociados a pagos aprobados.
7. Gestionar imágenes de productos y fotografías de usuarios.
8. Responder errores de forma uniforme mediante una API de excepciones centralizada.

## Fases realizadas

### 1. Definición del dominio y modelo de datos

Se definieron las entidades principales del negocio y sus relaciones:

- `Usuario`, `UsuarioCliente`, `UsuarioVendedor` y `UsuarioAdmin`.
- `Categoria` y `Subcategoria`.
- `Producto`.
- `Carrito` y `CarritoItem`.
- `Pedido` y `DetallePedido`.
- `Pago`.
- `Comprobante`.

También se definieron enumeraciones para los roles y estados del sistema:

- Roles: `ADMIN`, `CLIENTE` y `VENDEDOR`.
- Estado de usuario.
- Estado de pedido.
- Estado de pago.

El detalle conceptual del modelo se encuentra en [Documentación del modelo de datos - Ferretería (Parte 1).docx](./Documentación%20del%20modelo%20de%20datos%20-%20Ferretería%20(Parte%201).docx).

### 2. Organización de la arquitectura backend

El backend se separó en capas:

- **Modelos**: entidades JPA persistentes.
- **Repositorios**: acceso a datos mediante Spring Data JPA.
- **Servicios**: reglas y casos de uso del negocio.
- **DTOs**: contratos de entrada y salida.
- **Mappers**: conversión entre entidades y DTOs.
- **Controladores**: entrada HTTP para los casos de uso expuestos.
- **Excepciones**: errores de negocio y respuestas HTTP uniformes.
- **Configuración**: seguridad de contraseñas, Cloudinary y aplicación.

### 3. Implementación de los casos de uso

Se implementaron servicios para:

- Usuarios y perfiles.
- Categorías y subcategorías.
- Productos y búsquedas paginadas.
- Carritos y sus ítems.
- Pedidos y cambios de estado.
- Pagos y comprobantes.
- Imágenes de usuarios y productos.

Las reglas importantes, como validación de duplicados, disponibilidad de productos, stock, propiedad de los recursos, estados válidos y transiciones de pedidos/pagos, se aplican en la capa de servicios.

### 4. Integración de imágenes

La carga y eliminación de imágenes se delega a Cloudinary. El backend configura explícitamente el soporte multipart del servlet, con un máximo de 5 MB por archivo y 6 MB por solicitud. El flujo contempla:

- Validación del tamaño máximo de archivos.
- Generación y almacenamiento de URL y `public_id`.
- Actualización de la imagen de perfil del usuario autenticado.
- Actualización o eliminación de la imagen de un producto por parte de un administrador.
- Eliminación diferida de imágenes anteriores al finalizar correctamente una transacción.
- Traducción de fallas de Cloudinary a respuestas HTTP controladas.

### 5. Validación mediante pruebas

Se agregaron pruebas unitarias para la lógica de servicios. Las pruebas utilizan mocks para repositorios y servicios externos, por lo que no dependen de una base de datos real ni de Cloudinary para validar las reglas principales.

En los resultados Maven disponibles en `backend/target/surefire-reports` se registran **175 pruebas ejecutadas, sin fallos ni errores**.

### 6. Preparación para ejecución local y contenedores

Se configuraron:

- Maven Wrapper para compilar sin instalar Maven manualmente.
- Java 25 como versión de compilación.
- MariaDB 11.4 para persistencia.
- Adminer para inspección de la base de datos.
- Dockerfile multi-etapa para el backend.
- Docker Compose para levantar el entorno completo.
- Nginx como proxy del frontend.

### Ejecutar el frontend en desarrollo

Con el backend disponible en `http://localhost:8080`, ejecutá:

```powershell
cd frontend
npm install
npm run dev
```

Vite queda disponible en `http://localhost:5173` y reenvía `/api` al backend. Para otro host, definí `VITE_BACKEND_URL` antes de iniciar Vite. El frontend y el backend leen las variables del `.env` central en la raíz; `VITE_API_BASE_URL` suele ser `/api` y `VITE_GOOGLE_CLIENT_ID` debe coincidir con `GOOGLE_CLIENT_ID`. En producción, configurá `VITE_GOOGLE_CLIENT_ID` en el entorno de compilación del frontend y `GOOGLE_CLIENT_ID` en el backend.

Para evitar el error «The given origin is not allowed for the given client ID», agregá el origen exacto del frontend (por ejemplo, `http://localhost:5173` o el dominio publicado) a **Orígenes autorizados de JavaScript** del cliente OAuth de tipo aplicación web en Google Cloud Console. No incluyas una ruta después del dominio.

En Render, publicá el frontend como **Static Site**. Configurá `VITE_API_BASE_URL` con la URL pública del backend terminada en `/api` y `CORS_ALLOWED_ORIGINS` en el backend con el origen exacto del sitio estático. Para los dominios actuales: `https://e-commerce-corralon.onrender.com/api` y `https://e-commerce-corralon-fontend.onrender.com`, respectivamente. Cambios en variables `VITE_*` requieren una nueva compilación del sitio.

Docker Compose también levanta el frontend junto con la base de datos y el backend; no hace falta activar perfiles. Antes del primer inicio, completá en `.env` la clave JWT y las cuatro contraseñas iniciales. Las cuentas son `admin1@corralon.local`, `admin2@corralon.local`, `cliente1@corralon.local` y `cliente2@corralon.local`; consultá sus contraseñas en las variables `SEED_*_PASSWORD` de tu `.env` local. Las contraseñas deben ser distintas, tener entre 8 y 72 bytes y no se guardan en el repositorio:

```powershell
docker compose up -d --build
```

La tienda queda disponible en `http://localhost:3000` (o en el puerto configurado por `FRONTEND_PORT`). El inicio de sesión usa un JWT en una cookie `HttpOnly`; el navegador y la API se sirven desde el mismo origen mediante Nginx.

La referencia de endpoints, parámetros y cuerpos JSON está en [API & Service Communication Contracts](./.github/modernize/assessment/engines/facts/api-service-contracts.md), incluyendo los roles requeridos y los usuarios de prueba.

## Funcionalidades por área

### Usuarios

- Registro de clientes con email/contraseña o Google; el registro Google crea un carrito vacío y una sesión de cliente.
- Solicitud pública de cuenta vendedora con email/contraseña o Google; ambas quedan inicialmente inactivas y pendientes de aprobación.
- El alta vendedora con Google obtiene nombre y email del token verificado y exige celular y dirección.
- Rechazo de email duplicado y de vinculación automática de una identidad Google a una cuenta existente.
- Listado paginado de usuarios con filtro por rol y activación/desactivación administrativa.
- Creación de usuarios por parte de un administrador.
- Normalización y validación de emails.
- Encriptación de contraseñas mediante BCrypt.
- Consulta y actualización del perfil.
- Consulta de vendedores recurrentes del cliente y clientes habituales del vendedor.
- Perfil público del vendedor con productos y reputación.
- Actualización y eliminación de la foto del usuario autenticado.

### Catálogo

- Alta, modificación y cambio de estado de categorías.
- Listado de categorías activas y listado completo.
- Alta, modificación y cambio de estado de subcategorías.
- Listado de subcategorías por categoría.
- Alta y modificación de productos.
- Consulta pública de productos activos.
- Consulta administrativa incluyendo productos inactivos.
- Búsqueda paginada por filtros.
- Filtro de catálogo por intervalo de precios y acceso al perfil del vendedor que publicó cada producto.
- Ranking público de vendedores según promedio y cantidad de calificaciones.
- Filtros administrativos por categoría, subcategoría y tipo de usuario.
- Actualización y eliminación de imágenes de productos.
- Publicación de productos por vendedores con asignación de categoría y subcategoría.
- Revisión administrativa antes de mostrar publicaciones nuevas en el catálogo.

### Consultas por WhatsApp

El botón aparece en productos publicados por vendedores que tienen un celular configurado. El mensaje se completa con el nombre, la descripción (o un aviso si no hay descripción), el origen donde se encontró el producto y una consulta por disponibilidad y detalles. También incluye un enlace directo `/producto/{idProducto}`; el dominio se toma del origen actual de la tienda, por lo que en producción apunta a [https://e-commerce-corralon-fontend.onrender.com](https://e-commerce-corralon-fontend.onrender.com).

### Carrito

- Creación automática del carrito de un cliente cuando corresponde.
- Consulta del carrito y cálculo del total.
- Agregado de productos.
- Suma de cantidades de un producto ya existente.
- Actualización de cantidad de un ítem.
- Eliminación de ítems.
- Vaciado del carrito.
- Validación de producto activo y stock disponible.

### Pedidos

- Confirmación de pedidos desde el carrito.
- Validación de cliente y productos.
- Validación de productos activos.
- Control y descuento de stock.
- Consulta paginada de pedidos propios.
- Consulta administrativa y filtrado de pedidos.
- Cambios de estado con validación de transiciones permitidas.

### Pagos y comprobantes

- Registro de pagos por cliente o administrador.
- Consulta de pagos por pedido.
- Cambio del estado de un pago.
- Validación de pagos ya procesados.
- Aprobación y rechazo de pagos.
- Emisión de comprobantes internos para pagos aprobados.
- Consulta de comprobantes propios y administrativa.

### Manejo de errores

`GlobalExceptionHandler` transforma las excepciones del dominio en respuestas consistentes:

- `404 Not Found`: recurso inexistente.
- `400 Bad Request`: datos inválidos o operación inválida.
- `409 Conflict`: duplicados, stock insuficiente, producto no disponible o transición no permitida.
- `502 Bad Gateway`: indisponibilidad del servicio de imágenes.

## Endpoints REST disponibles actualmente

### Registro y autenticación

```text
POST /api/auth/registro
POST /api/auth/registro-vendedor
POST /api/auth/google
POST /api/auth/registro-vendedor/google
POST /api/auth/login
POST /api/auth/logout
GET  /api/admin/usuarios?rol=VENDEDOR
PATCH /api/admin/usuarios/{idUsuario}/estado
```

`POST /api/auth/google` verifica la credencial de Google en el backend. Si el `sub` ya pertenece a una cuenta activa, inicia sesión; si es nuevo y el email no está registrado, crea un cliente activo con carrito. No vincula automáticamente una cuenta existente por coincidencia de email.

`POST /api/auth/registro-vendedor/google` recibe la credencial, el celular y la dirección. Crea una solicitud `VENDEDOR` inactiva y no inicia sesión hasta que un administrador la apruebe. La aprobación o desactivación se gestiona desde el panel o mediante `PATCH /api/admin/usuarios/{idUsuario}/estado` con `{"activo":true}` o `{"activo":false}`. Un administrador puede revisar las solicitudes filtrando por `rol=VENDEDOR`.

### Registro y publicaciones de vendedor

```text
POST /api/auth/registro-vendedor
GET  /api/vendedor/productos
POST /api/vendedor/productos
PUT  /api/vendedor/productos/{idProducto}
PUT  /api/vendedor/productos/{idProducto}/imagen
```

La solicitud de vendedor se aprueba con `PATCH /api/admin/usuarios/{idUsuario}/estado` y el body `{"activo":true}`. Los productos enviados por vendedores quedan inactivos hasta que un administrador los apruebe con `PATCH /api/admin/productos/{idProducto}/activar`. Los vendedores solo pueden modificar sus propias publicaciones; al editarlas vuelven a quedar pendientes de revisión.

### Foto del usuario autenticado

```text
PUT    /api/usuarios/me/foto
DELETE /api/usuarios/me/foto
GET    /api/usuarios/me/perfil
GET    /api/vendedores/recomendados
GET    /api/vendedores/{idVendedor}
```

El resumen privado requiere autenticación. Los clientes habituales y vendedores recurrentes se calculan con pedidos no cancelados y un mínimo de dos pedidos; el perfil del vendedor solo expone nombre y foto de sus clientes habituales, nunca sus correos.

El `PUT` recibe un formulario `multipart/form-data` con el campo `archivo`.

### Ubicación y vendedores cercanos

El registro de clientes y vendedores, el inicio de sesión Google de clientes y la edición del perfil aceptan `latitud` y `longitud` como campos opcionales, pero deben enviarse juntos. En el perfil se guardan las coordenadas en la cuenta; no se publican en el perfil público del vendedor. El selector usa Leaflet y los mapas de OpenStreetMap; el navegador solo solicita la ubicación actual cuando la persona pulsa el botón correspondiente.

```text
POST /api/vendedores/cercanos
```

El body acepta `{"latitud":-34.60,"longitud":-58.38,"radioKm":10,"orden":"distancia"}`. El radio debe ser mayor que cero y no superar 10 km. `orden` admite `distancia` o `calificacion`; para este último, los empates se ordenan por cantidad de calificaciones y luego por distancia. La respuesta incluye la distancia y la reputación, pero no expone las coordenadas del cliente ni del vendedor.

El mapa incluye atribución a OpenStreetMap. El servicio público de tiles de OSM está sujeto a su política de uso y no ofrece garantía de disponibilidad; para un tráfico de producción significativo se debe evaluar un proveedor de tiles o alojamiento propio.

### Imagen de producto para administrador

```text
PUT    /api/admin/productos/{idProducto}/imagen
DELETE /api/admin/productos/{idProducto}/imagen
```

El `PUT` recibe un formulario `multipart/form-data` con el campo `archivo` y requiere el rol `ADMIN`.

## Arquitectura del proyecto

```text
.
├── backend
│   ├── pom.xml
│   ├── mvnw
│   ├── Dockerfile
│   └── src
│       ├── main
│       │   ├── java/e/commerce/digital
│       │   │   ├── config
│       │   │   ├── controller
│       │   │   ├── dto
│       │   │   ├── exception
│       │   │   ├── mapper
│       │   │   ├── models
│       │   │   ├── repository
│       │   │   ├── service
│       │   │   └── util
│       │   └── resources/application.properties
│       └── test/java/e/commerce/digital
│           └── service
├── frontend
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## Tecnologías utilizadas

### Backend

- Java 25.
- Spring Boot 4.1.1.
- Spring Web MVC.
- Spring Data JPA.
- Spring Security.
- Spring Validation.
- Spring Cloud Gateway Server MVC.
- MariaDB Java Client.
- Lombok.
- Cloudinary HTTP5.

### Pruebas

- JUnit 5.
- Mockito.
- AssertJ.
- Spring Boot Test.

### Infraestructura

- Maven Wrapper.
- Docker y Docker Compose.
- MariaDB 11.4.
- Adminer.
- Eclipse Temurin JDK/JRE 25.
- Nginx para servir el frontend y reenviar las solicitudes a la API.

## Requisitos previos

Para ejecutar el backend de forma local:

- JDK 25.
- Una instancia de MariaDB accesible.
- PowerShell o una terminal compatible con el Maven Wrapper.

Para ejecutar el entorno completo:

- Docker Desktop con Docker Compose habilitado.

## Configuración de variables de entorno

El archivo [.env.example](./.env.example) contiene la plantilla de configuración. Para crear la configuración local:

```powershell
Copy-Item .env.example .env
```

Completar, como mínimo, las credenciales de MariaDB:

```dotenv
DB_NAME=ferreteria
DB_USER=ferreteria_user
DB_PASSWORD=una-contraseña-segura
DB_ROOT_PASSWORD=otra-contraseña-segura
```

Variables disponibles:

| Variable | Uso | Valor habitual |
|---|---|---|
| `DB_NAME` | Nombre de la base de datos | `ferreteria` |
| `DB_USER` | Usuario de MariaDB | `ferreteria_user` |
| `DB_PASSWORD` | Contraseña del usuario de MariaDB | Obligatoria con Docker Compose |
| `DB_ROOT_PASSWORD` | Contraseña root de MariaDB | Obligatoria con Docker Compose |
| `MARIADB_HOST_PORT` | Puerto local publicado por MariaDB | `3308` |
| `ADMINER_PORT` | Puerto local de Adminer | `8081` |
| `BACKEND_PORT` | Puerto local del backend | `8080` |
| `FRONTEND_PORT` | Puerto local del frontend | `3000` |
| `JPA_DDL_AUTO` | Estrategia de generación/actualización de tablas | `update` |
| `CLOUDINARY_CLOUD_NAME` | Cloud de Cloudinary | Vacío si no se usa |
| `CLOUDINARY_API_KEY` | API key de Cloudinary | Vacío si no se usa |
| `CLOUDINARY_API_SECRET` | API secret de Cloudinary | Vacío si no se usa |
| `TZ` | Zona horaria de la aplicación | `America/Argentina/Jujuy` |
| `JWT_SECRET` | Clave de firma JWT en Base64 (mínimo 32 bytes) | Obligatoria con Docker Compose |
| `JWT_EXPIRATION_MINUTES` | Duración de cada JWT | `60` |
| `AUTH_COOKIE_SECURE` | Restringe la cookie a HTTPS | `false` en localhost; `true` en producción |
| `GOOGLE_CLIENT_ID` | ID de cliente OAuth Web que valida el backend | El mismo ID configurado para el frontend |
| `VITE_GOOGLE_CLIENT_ID` | ID de cliente OAuth Web compilado en el frontend | Igual a `GOOGLE_CLIENT_ID` |
| `VITE_API_BASE_URL` | URL base de la API usada por el frontend | `/api` local; URL pública terminada en `/api` en Render |
| `CORS_ALLOWED_ORIGINS` | Orígenes web autorizados para llamar al backend | Origen exacto del frontend |
| `SEED_ADMIN1_EMAIL/PASSWORD` | Credenciales de la primera cuenta ADMIN | Definir en `.env` |
| `SEED_ADMIN2_EMAIL/PASSWORD` | Credenciales de la segunda cuenta ADMIN | Definir en `.env` |
| `SEED_RESET_ADMIN_PASSWORDS` | Restablece las contraseñas de las cuentas ADMIN iniciales usando el `.env` | `false`; activar solo para un reinicio de recuperación |
| `SEED_CLIENT1_EMAIL/PASSWORD` | Credenciales de la primera cuenta CLIENTE | Definir en `.env` |
| `SEED_CLIENT2_EMAIL/PASSWORD` | Credenciales de la segunda cuenta CLIENTE | Definir en `.env` |

No subir `.env` al repositorio ni colocar credenciales reales en el README.

Para recuperar el acceso de `admin1@corralon.local` o `admin2@corralon.local`, definí una contraseña nueva en el `.env`, activá temporalmente `SEED_RESET_ADMIN_PASSWORDS=true` y reiniciá el backend una vez. Luego volvé a dejarlo en `false`; iniciá sesión en `/ingresar` con el email y la contraseña definidos. Esta opción no cambia contraseñas de clientes.

## Ejecución local del backend

Desde la terminal integrada de Visual Studio Code:

```powershell
cd F:\proyecto-e-commerce\backend
.\mvnw.cmd spring-boot:run
```

El backend queda disponible en:

```text
http://localhost:8080
```

La configuración usa por defecto:

- Host de MariaDB: `localhost`.
- Puerto de MariaDB: `3306`.
- Base de datos: `ferreteria`.
- `spring.jpa.hibernate.ddl-auto=update`.

Si la base de datos utiliza otros valores, definir `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` y `DB_PASSWORD` en el entorno antes de arrancar.

## Ejecución con Docker Compose

Si ya ejecutabas la configuración anterior con MySQL, detené los contenedores obsoletos antes del primer inicio de MariaDB:

```powershell
docker compose down --remove-orphans
```

Este comando no elimina volúmenes. MariaDB usará `ferreteria_mariadb_data`, una base nueva; el volumen anterior de MySQL quedará intacto y sus datos no se migran automáticamente.

Desde la raíz del proyecto:

```powershell
docker compose up -d --build
```

Este comando levanta:

| Servicio | Dirección |
|---|---|
| MariaDB (red Docker) | `mariadb:3306` |
| Adminer | `http://localhost:8081` |
| Backend | `http://localhost:8080` |
| MariaDB (host) | `localhost:3308` |

El frontend queda disponible en:

```text
http://localhost:3000
```

Comandos útiles:

```powershell
# Ver los servicios activos
docker compose ps

# Ver los logs del backend
docker compose logs -f backend

# Detener los contenedores y conservar los datos
docker compose down

# Detener los contenedores y eliminar también el volumen de MariaDB
docker compose down -v
```

## Ejecución de pruebas

Los tests deben ejecutarse con Maven para que se incluyan automáticamente:

- Las clases de `src/main/java`.
- Las dependencias de Spring.
- JUnit 5.
- Mockito.
- AssertJ.
- Los procesadores de anotaciones de Lombok.

Desde `F:\proyecto-e-commerce\backend`:

```powershell
# Todas las pruebas
.\mvnw.cmd test
```

Pruebas individuales:

```powershell
.\mvnw.cmd -Dtest=CategoriaServiceTest test
.\mvnw.cmd -Dtest=ComprobanteServiceTest test
.\mvnw.cmd -Dtest=UsuarioServiceTest test
.\mvnw.cmd -Dtest=CarritoServiceTest test
.\mvnw.cmd -Dtest=ImagenServiceTest test
.\mvnw.cmd -Dtest=PagoServiceTest test
.\mvnw.cmd -Dtest=PedidoServiceTest test
.\mvnw.cmd -Dtest=ProductoImagenServiceTest test
.\mvnw.cmd -Dtest=ProductoServiceTest test
.\mvnw.cmd -Dtest=SubcategoriaServiceTest test
.\mvnw.cmd -Dtest=UsuarioImagenServiceTest test
.\mvnw.cmd -Dtest=DigitalApplicationTests test
```

No se deben ejecutar estos tests con:

```powershell
javac NombreDelTest.java
java NombreDelTest
```

Ese flujo compila únicamente el archivo abierto, no agrega el classpath de Maven y produce errores como `package ... does not exist` o `cannot find symbol`. En Visual Studio Code se puede utilizar el botón **Run Test** del explorador de pruebas Java, siempre que el proyecto se haya abierto desde la carpeta `backend` o se ejecute mediante Maven.

## Matriz de pruebas

| Clase | Área | Casos registrados |
|---|---|---:|
| `DigitalApplicationTests` | Contexto de la aplicación | 1 |
| `CategoriaServiceTest` | Categorías | 11 |
| `SubcategoriaServiceTest` | Subcategorías | 11 |
| `ProductoServiceTest` | Productos | 13 |
| `ProductoImagenServiceTest` | Imágenes de productos | 5 |
| `CarritoServiceTest` | Carrito | 16 |
| `PedidoServiceTest` | Pedidos | 32 |
| `PagoServiceTest` | Pagos | 29 |
| `ComprobanteServiceTest` | Comprobantes | 7 |
| `UsuarioServiceTest` | Usuarios | 14 |
| `ImagenServiceTest` | Cloudinary y validación de archivos | 15 |
| `UsuarioImagenServiceTest` | Fotos de usuarios | 6 |
| **Total** |  | **160** |

Las pruebas cubren tanto flujos correctos como errores de negocio: recursos inexistentes, duplicados, stock insuficiente, productos inactivos, estados no permitidos, pagos repetidos, autorización por propiedad y fallos controlados del servicio de imágenes.

## Persistencia y datos

En desarrollo, Hibernate utiliza `ddl-auto=update` para crear o ajustar las tablas a partir de las entidades. Esta configuración es conveniente para desarrollo y pruebas, pero debe revisarse antes de un entorno productivo.

Al iniciar, el backend también actualiza las restricciones MariaDB obsoletas de `usuarios.rol` y `usuarios.tipo_usuario` para aceptar los roles actuales, incluido `VENDEDOR`; conserva los demás controles y los datos existentes.

La base de datos MariaDB de Docker utiliza un volumen persistente llamado `ferreteria_mariadb_data`. Por eso `docker compose down` conserva la información, mientras que `docker compose down -v` la elimina. Este volumen es nuevo; el volumen anterior de MySQL no se migra ni se elimina automáticamente.

Adminer está disponible en `http://localhost:8081`. Cuando se ejecuta con Docker Compose, el servidor de base de datos es `mariadb`, no `localhost`.

## Próximas etapas sugeridas

- Completar los controladores REST para autenticación, usuarios, catálogo, carrito, pedidos, pagos y comprobantes.
- Definir y documentar el contrato HTTP completo de la API.
- Integrar y validar el frontend con el backend.
- Incorporar pruebas de integración de endpoints.
- Incorporar migraciones versionadas de base de datos para reemplazar `ddl-auto=update` en producción.
- Completar la configuración de seguridad HTTP y los flujos de autenticación/autorización.
- Añadir documentación OpenAPI/Swagger.
- Definir perfiles separados para desarrollo, pruebas y producción.

## Licencia y credenciales

Este proyecto es de uso académico o interno mientras no se indique lo contrario. Las credenciales, claves de Cloudinary y archivos `.env` son información sensible y deben mantenerse fuera del control de versiones.