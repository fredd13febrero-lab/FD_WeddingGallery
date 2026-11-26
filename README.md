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
- Categorías generadas desde JSON, sin categorías vacías, filtros y enlaces `#categoria=ceremonia`.
- Galería Masonry real por columnas y cuadrícula uniforme, carga en lotes de 36 y dimensiones explícitas.
- PhotoSwipe con navegación, zoom, swipe, teclado, contador, favorito, descarga y enlace directo `#foto=id`.
- Favoritos persistentes en `localStorage`, filtro dedicado y contador.
- ZIP de favoritos o categoría dividido en grupos máximos de 50 imágenes o 50 MB, con progreso y cancelación.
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

## Organizar los originales

Coloca las fotos sin cambiar la estructura:

```text
originals/
├── portada/               # se usa la primera imagen por orden natural
├── preparativos/
├── ceremonia/
├── pareja/
├── detalles/
├── familia-amigos/
└── celebracion/
```

Se aceptan JPG, JPEG, PNG y WebP. HEIC/HEIF se detectan y omiten con una instrucción clara: conviértelos previamente a JPEG o integra opcionalmente `pillow-heif`. El script nunca modifica ni elimina originales.

## Generar la galería

```powershell
python tools/prepare_gallery.py
python tools/validate_gallery.py
```

La generación crea miniaturas WebP de hasta 480 px y copias web JPEG progresivas de hasta 2400 px. Aplica orientación EXIF, intenta convertir perfiles compatibles a sRGB y no conserva EXIF/GPS. Los archivos pequeños no se amplían. La caché `.gallery-cache.json` evita reprocesar imágenes sin cambios.

Opciones disponibles:

```powershell
python tools/prepare_gallery.py --max-size 2000 --cover-size 2560 --thumbnail-size 420 --jpeg-quality 82 --webp-quality 76
```

Si el sitio se acerca a 800 MB, reduce primero `--max-size` a 2000 o 1800 y luego `--jpeg-quality` gradualmente. El script advierte por encima de 800 MB y la validación falla por encima de 1 GB. Nunca borres originales para ajustar la publicación: permanecen fuera del repositorio.

## Ejecución local

Los módulos ES y `fetch()` requieren servidor HTTP; no abras `index.html` con doble clic.

```powershell
python -m http.server 8000
```

Visita `http://localhost:8000/`. Detén el servidor con `Ctrl+C`.

## Configuración

Edita `js/config.js` para la URL final, tamaño de lote, límites ZIP, posición de portada y crédito del fotógrafo. Deja `photographer` vacío hasta disponer de un nombre real. `coverPosition` también puede generarse en `gallery.json` (por ejemplo, `50% 30%`).

## Actualizar fotografías

1. Añade, sustituye o elimina archivos dentro de `originals/`.
2. Ejecuta `python tools/prepare_gallery.py`.
3. Ejecuta `python tools/validate_gallery.py`.
4. Revisa localmente portada, filtros, imágenes y enlaces directos.
5. Confirma únicamente `assets/photos`, `assets/cover`, `data/gallery.json` y el código; nunca `originals/`.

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

`tools/validate_gallery.py` verifica JSON, IDs únicos, categorías, rutas, ausencia de referencias a originales, dimensiones reales, imágenes legibles, rutas compatibles con GitHub Pages y límites de almacenamiento.

## Limitaciones y mejoras futuras

- Los ZIP se generan en memoria; los límites reducen el riesgo, pero teléfonos con poca memoria pueden necesitar grupos menores.
- Compartir archivos físicos mediante Web Share depende del navegador; actualmente se comparte el enlace estable.
- Google Fonts requiere conexión externa. Se pueden autoalojar WOFF2 licenciados en `assets/fonts` para funcionamiento totalmente offline.
- GitHub Pages es público y no ofrece control de acceso por visitante.
- Con fotografías reales será necesario revisar encuadres, textos alternativos específicos, `coverPosition` y métricas Lighthouse.
- Posibles mejoras: búsqueda por momentos, selección exportable para el fotógrafo, soporte HEIF opcional y generación automática de descripciones asistidas y revisadas manualmente.

## Licencia

El código del proyecto puede licenciarse al publicar el repositorio. Las fotografías y la identidad del evento no se presumen bajo una licencia abierta. Las licencias de terceros se conservan dentro de `assets/vendor`.
