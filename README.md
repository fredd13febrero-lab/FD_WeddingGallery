# FD_WeddingGallery

Galería fotográfica estática para la boda de **Pame & Freddy**, celebrada el 8 de agosto de 2026 en Atuntaqui, Ecuador. El proyecto propone una experiencia editorial, romántica y minimalista inspirada en las mejores prácticas de galerías profesionales, con código y diseño originales.

La futura URL pública es `https://fredd13febrero-lab.github.io/boda-freddy-pame-galeria/`. El proyecto de invitación es independiente y no se modifica.

## Objetivos

- Presentar cientos de fotografías sin escribir rutas en el HTML.
- Ofrecer una experiencia rápida, adaptable, accesible y centrada en la imagen.
- Publicar sin backend, base de datos ni proceso de compilación.
- Mantener los originales fuera del repositorio y eliminar metadatos privados de las copias públicas.
- Servir como proyecto de portafolio frontend y de automatización de activos.

## Tecnologías

- HTML5 semántico, CSS moderno y módulos ES de JavaScript puro.
- [PhotoSwipe 5.4.4](https://photoswipe.com/) para lightbox, zoom y gestos (MIT, guardado en `assets/vendor`).
- [JSZip 3.10.1](https://stuk.github.io/jszip/) para descargas agrupadas (MIT/GPLv3, guardado en `assets/vendor`).
- Python 3.10+ y Pillow 12.0.0 para procesar imágenes.
- GitHub Pages como alojamiento estático.
- Cormorant Garamond y Montserrat se solicitan desde Google Fonts; existen fallbacks seguros si no hay conexión.

## Arquitectura

`index.html` contiene la estructura semántica y los controles accesibles. `js/app.js` coordina módulos pequeños para datos, galería, lightbox, favoritos, descargas y presentación. `data/gallery.json` es la única fuente de contenido fotográfico y se genera automáticamente. Los estilos se dividen entre sistema visual, galería y adaptaciones responsive.

```text
FD_WeddingGallery/
├── index.html, README.md, robots.txt, .nojekyll
├── css/                    # estilos base, galería y responsive
├── js/                     # módulos ES
├── data/gallery.json       # manifiesto generado
├── assets/
│   ├── cover/              # portada y placeholder
│   ├── icons/              # favicon SVG
│   ├── vendor/             # dependencias fijadas y licencias
│   └── photos/{thumbnails,web}/
├── originals/              # fotografías privadas; ignorada por Git
└── tools/                  # preparación y validación
```

## Funcionalidades

- Hero cinematográfico configurable y placeholder local cuando no hay portada.
- Galería general generada automáticamente con todas las fotografías publicadas.
- Galería Masonry real por columnas y cuadrícula uniforme, carga en lotes de 36 y dimensiones explícitas.
- PhotoSwipe con navegación, zoom, swipe, teclado, contador, favorito, descarga y enlace directo `#foto=id`.
- Favoritos persistentes en `localStorage`, filtro dedicado y contador.
- ZIP de favoritos o de la galería dividido en grupos máximos de 50 imágenes o 50 MB, con progreso y cancelación.
- Descarga individual de la copia web publicada.
- Presentación a pantalla completa con pausa, navegación e intervalos de 3, 5 y 8 segundos.
- Web Share API, copia al portapapeles y WhatsApp.
- Modo claro/oscuro y preferencia de vista persistentes.
- Navegación por teclado, foco visible, mensajes `aria-live`, cierre con Escape y reducción de movimiento.
- Estado vacío funcional y manejo de errores de datos e imágenes.

Los favoritos son locales al navegador: **no se sincronizan entre dispositivos ni sobreviven si se eliminan los datos del sitio**.

## Preparar el entorno

En PowerShell, desde la raíz:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

En macOS/Linux, la activación es `source .venv/bin/activate`.

## Añadir fotografías

Coloca las fotografías directamente en `assets/photos/web/`. Se permiten subcarpetas y no es necesario clasificarlas ni cambiar sus nombres:

```text
assets/photos/web/
├── foto-001.jpg
└── cualquier-subcarpeta/
    └── foto-002.webp
```

Se aceptan JPG, JPEG, PNG y WebP. HEIC/HEIF se detectan y omiten con una instrucción clara: conviértelos previamente a JPEG o integra opcionalmente `pillow-heif`. El script nunca modifica ni elimina originales.

## Generar la galería

```powershell
python tools/prepare_gallery.py
python tools/validate_gallery.py
```

La generación recorre esa carpeta de forma recursiva, lee las dimensiones y crea `data/gallery.json`. Las imágenes se utilizan directamente como vista previa, ampliación y descarga. El script advierte por encima de 800 MB y la validación falla por encima de 1 GB.

## Ejecución local

Los módulos ES y `fetch()` requieren servidor HTTP; no abras `index.html` con doble clic.

```powershell
python -m http.server 8000
```

Visita `http://localhost:8000/`. Detén el servidor con `Ctrl+C`.

## Configuración

Edita `js/config.js` para la URL final, tamaño de lote, límites ZIP, posición de portada y crédito del fotógrafo. Deja `photographer` vacío hasta disponer de un nombre real. `coverPosition` también puede generarse en `gallery.json` (por ejemplo, `50% 30%`).

## Actualizar fotografías

1. Añade, sustituye o elimina archivos dentro de `assets/photos/web/`, incluidas sus subcarpetas.
2. Ejecuta `python tools/prepare_gallery.py`.
3. Ejecuta `python tools/validate_gallery.py`.
4. Revisa localmente portada, imágenes y enlaces directos.
5. Confirma `assets/photos/web`, `assets/cover`, `data/gallery.json` y el código.

## Publicar en GitHub Pages

1. Crea el repositorio `boda-freddy-pame-galeria` en GitHub.
2. Revisa que `git status` no incluya `originals/` ni credenciales.
3. Confirma y sube la rama principal cuando decidas publicarla.
4. En **Settings → Pages**, selecciona **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
5. Espera el despliegue y verifica la URL final.

`.nojekyll` evita transformaciones de Jekyll. Todas las rutas son relativas para funcionar bajo el subdirectorio de GitHub Pages.

## Rendimiento y accesibilidad

La portada es el único recurso visual precargado. La galería usa miniaturas independientes, `loading="lazy"`, `decoding="async"`, dimensiones explícitas y renderizado progresivo. El lightbox precarga solo vecinos. El sitio respeta `prefers-reduced-motion`.

No se declaran puntuaciones de Lighthouse: deben medirse con fotografías reales, en una publicación o servidor local equivalente. Antes de publicar conviene ejecutar Lighthouse móvil, comprobar contraste, navegación de teclado, textos alternativos y peso de portada.

## Seguridad y privacidad

- Sin analítica, cookies de seguimiento, API keys, cuentas ni recopilación de datos.
- Los datos dinámicos se validan y los textos provenientes del JSON se insertan con `textContent`/propiedades seguras.
- Las copias publicadas se guardan sin EXIF, incluidos datos GPS.
- `originals/`, cachés, IDE, entornos, ZIP y credenciales están en `.gitignore`.
- `robots.txt` y `noindex,nofollow` reducen la indexación, pero **no son un mecanismo de seguridad**. Cualquiera con el enlace puede acceder a las fotografías publicadas.
- Una web estática pública no puede implementar una contraseña segura solo con JavaScript.

## Validación

`tools/validate_gallery.py` verifica JSON, IDs únicos, cobertura completa de `assets/photos/web/`, dimensiones reales, imágenes legibles, rutas compatibles con GitHub Pages y límites de almacenamiento.

## Limitaciones y mejoras futuras

- Los ZIP se generan en memoria; los límites reducen el riesgo, pero teléfonos con poca memoria pueden necesitar grupos menores.
- Compartir archivos físicos mediante Web Share depende del navegador; actualmente se comparte el enlace estable.
- Google Fonts requiere conexión externa. Se pueden autoalojar WOFF2 licenciados en `assets/fonts` para funcionamiento totalmente offline.
- GitHub Pages es público y no ofrece control de acceso por visitante.
- Con fotografías reales será necesario revisar encuadres, textos alternativos específicos, `coverPosition` y métricas Lighthouse.
- Posibles mejoras: búsqueda por momentos, selección exportable para el fotógrafo, soporte HEIF opcional y generación automática de descripciones asistidas y revisadas manualmente.

## Licencia

El código del proyecto puede licenciarse al publicar el repositorio. Las fotografías y la identidad del evento no se presumen bajo una licencia abierta. Las licencias de terceros se conservan dentro de `assets/vendor`.

## Recuerdos de invitados

`recuerdos.html` es una galería multimedia independiente de la galería profesional. Solo al visitar esta página se carga Supabase JS y se consulta `public.guest_memories`; `index.html`, `gallery.json` y los scripts de fotografías profesionales no dependen de Supabase.

El flujo permite seleccionar o arrastrar archivos, previsualizarlos, retirar elementos, optimizar fotografías localmente y cargar como máximo dos archivos a la vez. Las fotografías se convierten a JPEG de hasta 1920 px en su lado mayor y calidad 0.80. Al dibujarlas en un canvas nuevo no se conservan EXIF ni coordenadas GPS. Los videos no se recomprimen en el navegador.

Límites por envío:

- Hasta 20 fotografías JPG, JPEG, PNG o WebP, con máximo de 20 MB por original.
- Hasta 3 videos MP4 o MOV, con máximo de 30 MB cada uno.
- HEIC/HEIF se detecta, pero no se convierte: las implementaciones JavaScript disponibles son pesadas y no son confiables en todos los Safari móviles. El usuario recibe instrucciones para exportar la imagen como JPEG.

La carga usa el método estándar de Supabase Storage. No se implementó TUS porque Supabase JS v2 no expone progreso de bytes ni subida resumible por sí solo; añadirla requeriría `tus-js-client` y comprobar la configuración del endpoint resumible. La interfaz muestra progreso real por número de archivos finalizados, nunca porcentajes de bytes simulados.

### Configurar Supabase

Edita `js/supabase-config.js` y reemplaza exclusivamente este marcador por la clave pública `anon`/publishable del proyecto:

```js
anonKey: '[REEMPLAZAR CON MI CLAVE PÚBLICA DE SUPABASE]'
```

La clave pública está diseñada para frontend. Nunca coloques `service_role`, secret keys ni credenciales administrativas en el repositorio. La seguridad depende de RLS y de las políticas de Storage, no de las validaciones JavaScript.

En Supabase Dashboard confirma que el bucket privado `guest-memories` tenga un límite de archivo de 30 MB y permita estos MIME types: `image/jpeg`, `image/png`, `image/webp`, `video/mp4` y `video/quicktime`.

Si las políticas existentes no equivalen a las siguientes, aplícalas desde SQL Editor sin desactivar RLS. Los nombres de políticas pueden adaptarse si ya existen:

```sql
alter table public.guest_memories enable row level security;

revoke all on table public.guest_memories from anon;
grant select on table public.guest_memories to anon;
grant insert (
  storage_path, uploader_name, message, original_name,
  media_type, mime_type, file_size
) on table public.guest_memories to anon;

create policy "guest memories approved read"
on public.guest_memories for select to anon
using (is_approved = true);

create policy "guest memories anonymous insert"
on public.guest_memories for insert to anon
with check (
  is_approved = true
  and storage_path like 'uploads/%'
  and media_type in ('photo', 'video')
  and file_size > 0
  and file_size <= 31457280
  and char_length(coalesce(uploader_name, '')) <= 100
  and char_length(coalesce(message, '')) <= 250
);

create policy "guest memories storage upload"
on storage.objects for insert to anon
with check (
  bucket_id = 'guest-memories'
  and (storage.foldername(name))[1] = 'uploads'
);

create policy "guest memories storage signed read"
on storage.objects for select to anon
using (
  bucket_id = 'guest-memories'
  and (storage.foldername(name))[1] = 'uploads'
);
```

No concedas `UPDATE` ni `DELETE` a `anon`. La concesión de `INSERT` por columnas impide que clientes anónimos envíen directamente `id`, `created_at` o `is_approved`; estos valores quedan bajo control de la base de datos. Si ya existen políticas con otros nombres, evita crear duplicados.

### Publicación y enlaces privados

La galería consulta únicamente filas con `is_approved = true`, ordenadas por `created_at` descendente, en páginas de 24 elementos. Genera enlaces firmados de una hora solo para la página visible y nunca guarda esos enlaces en la base de datos. Cuando se oculta una fila, desaparece en la siguiente actualización; un enlace firmado emitido previamente puede continuar funcionando hasta su expiración.

La publicación es inmediata y anónima. Esto implica riesgo de abuso, consumo de cuota y contenido no deseado. Las validaciones del navegador no sustituyen las políticas del servidor. Si el enlace recibe abuso, una evolución recomendable es Cloudflare Turnstile validado por una Supabase Edge Function; no debe confiarse en un CAPTCHA validado únicamente desde JavaScript.

### Administración desde Supabase Dashboard

- **Consultar cargas:** Table Editor → `guest_memories`, ordenando por `created_at`.
- **Ocultar un recuerdo:** cambia `is_approved` a `false`. No es necesario borrar el archivo.
- **Eliminar definitivamente:** copia primero `storage_path`; elimina el objeto correspondiente en Storage → `guest-memories` y después elimina su fila. No concedas eliminación pública.
- **Descargar:** abre el objeto desde Storage y usa la acción Download del Dashboard.
- **Consultar espacio:** Storage muestra el contenido del bucket; el uso agregado también aparece en los reportes de uso del proyecto.
- **Detectar huérfanos:** compara `storage.objects.name` del bucket con `guest_memories.storage_path`. La consola del navegador registra la ruta cuando Storage se completó pero falló el INSERT; el botón Reintentar vuelve a ejecutar únicamente el registro.
- **Deshabilitar cargas temporalmente:** elimina o desactiva las políticas de `INSERT` de la tabla y de `storage.objects`. Conserva las políticas `SELECT` para que la galería continúe visible.

Una consulta administrativa útil para detectar objetos sin registro es:

```sql
select o.name, o.created_at
from storage.objects o
left join public.guest_memories g on g.storage_path = o.name
where o.bucket_id = 'guest-memories'
  and g.id is null;
```

### Probar localmente

```powershell
python -m http.server 8000
```

Abre `http://localhost:8000/recuerdos.html`. No uses `file://`, porque los módulos ES, Supabase y PhotoSwipe requieren un origen HTTP. Para publicar manualmente:

```powershell
git status
git add index.html recuerdos.html css/recuerdos.css js/recuerdos.js js/guest-storage.js js/supabase-config.js README.md
git commit -m "Agrega recuerdos multimedia de invitados"
git push origin main
```

GitHub Pages desplegará `recuerdos.html` en la misma rama configurada para el sitio.
