# Arquitectura MVP

## Objetivo

El Recetario de Shir evolucionará desde un sitio estático basado en JSON hacia una plataforma administrable con:

- frontend público;
- área administrativa privada;
- backend Spring Boot;
- MySQL;
- almacenamiento multimedia desacoplado.

La arquitectura debe ser simple, segura y preparada para crecer sin introducir complejidad innecesaria.

## Repositorios

Se utilizarán dos repositorios.

Frontend:

Seruhio30/ElRecetarioDeShir

Contendrá:

- sitio público;
- futura área Admin;
- HTML;
- CSS;
- JavaScript modular.

Backend:

Seruhio30/ElRecetarioDeShir-Back-End

Contendrá:

- Java;
- Spring Boot;
- Spring Security;
- Spring Data JPA;
- MySQL;
- Flyway;
- API pública;
- API administrativa;
- autenticación;
- persistencia;
- multimedia.

El Admin permanecerá inicialmente en el mismo repositorio frontend, separado mediante rutas y módulos propios.

No se utilizarán microservicios en el MVP.

## Flujo general

Sitio público:

Browser
-> Frontend
-> API pública
-> Spring Boot
-> MySQL

Administración:

Admin
-> Frontend Admin
-> API administrativa protegida
-> Spring Boot
-> MySQL + almacenamiento multimedia

La base de datos nunca será accedida directamente desde el frontend.

## Persistencia

MySQL será la fuente de verdad para los datos estructurados.

El modelo conceptual inicial será:

- AdminUser
- Recipe
- RecipeIngredient
- RecipeStep
- RecipeImage

### AdminUser

Representa una cuenta administrativa individual.

Campos conceptuales:

- id;
- username o email;
- passwordHash;
- enabled;
- createdAt;
- updatedAt.

Inicialmente no se necesita un sistema complejo de roles.

### Recipe

Entidad principal.

Campos conceptuales:

- id;
- slug;
- name;
- cuisine;
- category;
- countryCode;
- type;
- difficulty;
- time;
- status;
- createdAt;
- updatedAt;
- publishedAt;
- archivedAt.

El id será interno.

El slug será utilizado como identificador estable para URLs públicas.

### RecipeIngredient

Campos conceptuales:

- id;
- recipeId;
- position;
- text.

Los ingredientes permanecerán como texto libre durante el MVP para conservar fielmente los datos existentes.

### RecipeStep

Campos conceptuales:

- id;
- recipeId;
- position;
- instruction.

### RecipeImage

Campos conceptuales:

- id;
- recipeId;
- storageKey;
- originalFilename;
- mediaType;
- altText;
- position;
- primaryImage;
- createdAt.

Una receta podrá tener varias imágenes.

## Clasificaciones

Durante el MVP no se crearán tablas independientes para:

- Category;
- RecipeType;
- Difficulty;
- Country.

Se usarán valores controlados.

Category inicial:

- NATIONAL
- INTERNATIONAL

RecipeType inicial:

- MAIN_COURSE
- SIDE_DISH
- SAUCE
- BASE
- DESSERT
- DRINK

Difficulty inicial:

- EASY
- MEDIUM
- HARD

Country se almacenará mediante códigos como:

- CR
- ES
- FR
- PE
- MX
- JP

## Lifecycle de Recipe

Estados:

- DRAFT
- PUBLISHED
- ARCHIVED

DRAFT:

- editable;
- puede estar incompleta;
- nunca es pública.

PUBLISHED:

- visible públicamente;
- debe cumplir las reglas mínimas de publicación;
- puede editarse durante el MVP.

ARCHIVED:

- deja de ser pública;
- conserva todos sus datos;
- no implica borrado físico.

Flujo:

DRAFT -> PUBLISHED -> ARCHIVED

Una receta archivada vuelve primero a DRAFT antes de republicarse.

No habrá DELETE físico de recetas en el MVP.

## API conceptual

### Pública

Base:

/api/recipes

Responsabilidades:

- listar recetas PUBLISHED;
- obtener detalle por slug;
- búsqueda;
- filtros;
- paginación.

### Administrativa

Base:

/api/admin/**

Responsabilidades:

- autenticación;
- listar todas las recetas;
- crear DRAFT;
- editar;
- publicar;
- archivar;
- restaurar;
- gestionar imágenes.

Las acciones de lifecycle serán controladas por reglas del backend.

## Autenticación Admin

La estrategia MVP será:

- Spring Security;
- AdminUser almacenado en MySQL;
- BCrypt o Argon2;
- HttpSession;
- cookie de sesión;
- CSRF habilitado.

No se utilizará JWT.

Cada administrador tendrá su propia cuenta.

Las contraseñas y secretos nunca se almacenarán en Git.

## Seguridad

Desde el inicio deberán existir:

- autorización backend para /api/admin/**;
- protección contra session fixation;
- CSRF;
- CORS restringido por entorno;
- Bean Validation;
- errores sanitizados;
- secretos mediante variables de entorno;
- logging sin passwords, cookies ni secretos;
- límites de request;
- límites de upload;
- validación de archivos;
- paginación con límites máximos.

## Multimedia

Los archivos físicos no se almacenarán como BLOB en MySQL.

MySQL guardará:

- metadata;
- storageKey.

Los archivos vivirán fuera:

- del frontend;
- de Git;
- del webroot público.

Durante desarrollo y primer MVP se utilizará almacenamiento local privado.

El backend deberá depender de una abstracción conceptual:

MediaStorageService

Implementación inicial:

LocalMediaStorageService

Más adelante podrá sustituirse por:

- Cloudinary;
- S3;
- Cloudflare R2;
- otro object storage.

Recipe no debe depender de rutas físicas ni del proveedor utilizado.

## Migración de recetas existentes

Las 26 recetas actuales se conservarán.

data/recipes.json será una fuente legacy de migración, no la fuente definitiva.

Antes de importar se deberá:

- validar nuevamente las 26 recetas;
- revisar slugs;
- conservar orden de ingredientes;
- conservar orden de pasos;
- revisar clasificación;
- revisar imágenes;
- corregir manualmente RecipeType.

Actualmente todas las recetas tienen type = main-course, por lo que ese valor no se importará ciegamente como clasificación definitiva.

Después de la migración se deberá comprobar:

26 recetas origen = 26 recetas destino

recipes.json no se eliminará hasta que frontend y backend hayan sido validados correctamente.

## Frontend público

El frontend actual será reutilizado.

El flujo actual:

recipes.json -> JavaScript -> cards

evolucionará hacia:

Spring Boot API -> JavaScript -> cards

renderRecipes() continuará siendo una responsabilidad de presentación.

La obtención de datos se separará en un módulo de servicio.

El detalle podrá solicitarse por slug.

Los filtros pasarán progresivamente al backend.

No se introducirá React, Vue o Angular durante el MVP salvo que aparezca una necesidad concreta que lo justifique.

## Frontend Admin

Pantallas mínimas previstas:

- login;
- dashboard sencillo;
- listado de recetas;
- crear receta;
- editar receta;
- gestionar imágenes;
- publicar;
- archivar;
- restaurar.

Se utilizará inicialmente HTML, CSS y JavaScript modular.

La seguridad siempre estará en backend, no en ocultar elementos del frontend.

## Monetización futura

La monetización no forma parte del MVP.

No se crearán todavía:

- Customer;
- Product;
- Purchase;
- RecipeAccess;
- Payment;
- Subscription.

La arquitectura deja espacio futuro mediante:

- IDs estables;
- slugs;
- dominio Recipe desacoplado;
- API como frontera;
- almacenamiento seguro;
- separación entre Admin y futuros clientes.

## Deploy conceptual

Producción deberá utilizar HTTPS.

Se preferirá una topología donde frontend y API compartan el mismo site o una configuración compatible con sesiones seguras.

Backend:

- una aplicación Spring Boot.

Persistencia:

- MySQL separado.

Multimedia:

- almacenamiento persistente privado o cloud.

Configuración:

- variables de entorno;
- ningún secreto en Git.

Docker podrá evaluarse si el proveedor lo requiere, pero no es obligatorio para el MVP.

## Fuera de alcance del MVP

- microservicios;
- Kubernetes;
- JWT;
- pagos;
- clientes;
- compras;
- suscripciones;
- versionado editorial;
- publicación programada;
- media library global;
- BLOB de imágenes;
- borrado físico de recetas;
- framework frontend sin necesidad demostrada.
