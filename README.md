# El Recetario de Shir

Libro digital de recetas de Shirley María Herrera Rivera.

El proyecto comenzó como una aplicación web estática construida con HTML, CSS, JavaScript modular y JSON. Actualmente muestra recetas en cards, permite ver su detalle y ofrece filtros por categoría, país y búsqueda por nombre.

La meta del proyecto es evolucionar hacia una plataforma administrable donde Sergio y Shirley puedan gestionar recetas y contenido desde una zona privada, manteniendo separada la experiencia pública.

## Estado actual

El frontend existente:

- carga 26 recetas desde `data/recipes.json`;
- genera cards dinámicamente;
- muestra detalle de receta;
- filtra por categoría y país;
- permite búsqueda por nombre;
- utiliza imágenes locales;
- tiene una base responsive inicial.

El JSON actual seguirá siendo utilizado temporalmente como fuente legacy hasta que las recetas sean migradas a MySQL.

## Arquitectura objetivo

La arquitectura MVP aprobada separa el frontend y backend en dos repositorios.

### Frontend

Repositorio:

`Seruhio30/ElRecetarioDeShir`

Responsabilidades:

- sitio público;
- futura zona administrativa;
- HTML;
- CSS;
- JavaScript modular;
- consumo de la API REST.

### Backend

Repositorio previsto:

`Seruhio30/ElRecetarioDeShir-Back-End`

Stack previsto:

- Java;
- Spring Boot;
- Spring Security;
- MySQL;
- Flyway.

Responsabilidades:

- API pública;
- API administrativa;
- autenticación;
- gestión de recetas;
- persistencia;
- almacenamiento multimedia.

## Principios del MVP

- MySQL será la fuente de verdad de los datos estructurados.
- `recipes.json` se conservará únicamente como fuente legacy de migración.
- El área administrativa estará separada funcionalmente del sitio público.
- Solo las recetas con estado `PUBLISHED` serán visibles públicamente.
- Las recetas usarán el lifecycle `DRAFT → PUBLISHED → ARCHIVED`.
- No habrá borrado físico de recetas en el MVP.
- Las imágenes se almacenarán fuera del frontend y fuera de Git.
- MySQL guardará metadata y `storageKey`, no archivos BLOB.
- La autenticación administrativa utilizará Spring Security y sesión HTTP.
- JWT no forma parte del MVP.
- La monetización futura se tendrá en cuenta en la arquitectura, pero no se implementará todavía.

## Documentación

- [`docs/architecture.md`](docs/architecture.md): decisiones de arquitectura del MVP.
- [`docs/roadmap.md`](docs/roadmap.md): bloques de desarrollo y evolución prevista.

## Tecnologías

### Frontend

- HTML
- CSS
- JavaScript modular

### Backend previsto

- Java
- Spring Boot
- Spring Security
- MySQL
- Flyway

## Desarrollo local

El proyecto se trabaja desde Ubuntu sobre Windows mediante WSL, usando Warp como terminal.

El desarrollo se realiza de forma incremental, usando ramas Git específicas y validando cada bloque antes de continuar.

## Estado del proyecto

Fase actual:

**Architecture baseline**

El siguiente objetivo después de cerrar esta fase será crear la base del repositorio backend sin implementar todavía recetas, autenticación ni multimedia.
