# Roadmap MVP

## Objetivo

Evolucionar El Recetario de Shir desde un sitio estático basado en JSON hacia una plataforma administrable con frontend público, Admin privado, Spring Boot, MySQL y almacenamiento multimedia seguro.

La monetización queda fuera del MVP.

## Estado actual

Completado:

- auditoría del frontend actual;
- validación de las 26 recetas y sus imágenes;
- arquitectura MVP definida;
- estrategia de autenticación definida;
- estrategia multimedia definida.

En progreso:

- documentar la arquitectura base.

## Roadmap

### 1. Architecture baseline

- README
- arquitectura
- roadmap

Rama:

`docs/mvp-architecture-baseline`

### 2. Backend foundation

Crear el repositorio:

`Seruhio30/ElRecetarioDeShir-Back-End`

Base Spring Boot sin Recipe, auth ni multimedia.

Rama sugerida:

`chore/backend-foundation`

### 3. Database foundation

Configurar:

- MySQL;
- Flyway;
- variables de entorno.

Rama sugerida:

`feat/database-foundation`

### 4. Recipe persistence

Implementar:

- Recipe;
- RecipeIngredient;
- RecipeStep;
- RecipeImage;
- enums;
- lifecycle.

Rama sugerida:

`feat/recipe-persistence-foundation`

### 5. Public recipe API

Crear API para:

- recetas publicadas;
- detalle por slug;
- filtros;
- búsqueda;
- paginación.

Rama sugerida:

`feat/public-recipe-api`

### 6. Legacy migration preparation

Revisar las 26 recetas antes de importar:

- RecipeType;
- slugs;
- ingredientes;
- pasos;
- imágenes.

Rama sugerida:

`chore/legacy-recipe-migration-prep`

### 7. Private media storage

Crear almacenamiento privado desacoplado mediante MediaStorageService.

Rama sugerida:

`feat/private-media-storage-foundation`

### 8. Legacy recipe import

Migrar las 26 recetas, ingredientes, pasos e imágenes.

Validación principal:

`26 origen = 26 destino`

Rama sugerida:

`feat/legacy-recipe-import`

### 9. Public frontend API integration

Cambiar la fuente del frontend:

`recipes.json -> Spring Boot API`

Mantener cards, filtros y detalle.

Rama sugerida:

`feat/public-recipe-api-integration`

### 10. Admin security

Implementar:

- Spring Security;
- AdminUser;
- sesión HTTP;
- CSRF;
- login/logout.

Rama sugerida:

`feat/admin-security-foundation`

### 11. Admin Recipe API

Permitir:

- listar;
- crear draft;
- editar;
- publicar;
- archivar;
- restaurar.

Rama sugerida:

`feat/admin-recipe-api`

### 12. Admin multimedia

Backend y frontend para subir y gestionar imágenes de recetas.

Ramas previstas:

`feat/admin-recipe-media-api`

`feat/admin-recipe-media`

### 13. Admin frontend

Construir progresivamente:

- login;
- listado;
- editor;
- lifecycle.

HTML, CSS y JavaScript modular durante el MVP.

### 14. Calidad pública

Después de estabilizar backend y Admin:

- accesibilidad;
- navegación real;
- SEO básico;
- responsive;
- metadata.

## Futuro

Fuera del MVP:

- Cloudinary/S3/R2 si producción lo requiere;
- contenido premium;
- clientes;
- productos;
- compras;
- pagos.

No se diseñará la monetización en detalle hasta completar el flujo principal:

`crear -> editar -> subir imagen -> publicar -> mostrar públicamente`

## Siguiente bloque

Después de cerrar esta documentación:

`chore/backend-foundation`
