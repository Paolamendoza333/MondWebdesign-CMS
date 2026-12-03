# Mond Web Design: versión editable con Pages CMS (solo inicio)

Es la misma página de inicio, pero los textos, botones e imágenes ya no están escritos dentro de `index.html`: viven en `_data/home.yml`. Pages CMS te muestra ese archivo como un formulario, y GitHub Pages arma la página sola cada vez que guardas.

## Archivos

| Archivo | Qué es |
|---|---|
| `_data/home.yml` | Todos los textos, links de botones e imágenes del inicio. Es lo que editas desde Pages CMS. |
| `index.html` | El diseño. Tiene marcadores como `{{ site.data.home.seccion_02.titulo_01 }}` donde va cada texto. Mejor no tocarlo. |
| `.pages.yml` | Le dice a Pages CMS qué campos mostrar y con qué nombre (en español). |
| `_config.yml` | Configuración mínima para que GitHub Pages procese la plantilla. |
| `privacy.html`, `css/`, `js/`, `fonts/`, `images/` | Igual que en la versión normal. |

Importante: esta carpeta **no** lleva el archivo `.nojekyll`. Si lo agregas, GitHub deja de llenar los textos y verás los `{{ … }}` en la página.

## Subirla a GitHub

Esta versión reemplaza al inicio de la versión normal, así que tienes dos caminos:

- **Repositorio nuevo (para probar primero):** crea uno nuevo, sube todo el contenido de esta carpeta y activa **Settings → Pages → Deploy from a branch → main / (root)**.
- **Reemplazar el actual:** en tu repositorio `MondWebdesign`, borra `.nojekyll` y sube estos archivos encima (`index.html`, `_config.yml`, `_data/`, `.pages.yml`). Las carpetas `pets/` y `case-studies-pets/` siguen funcionando igual.

La subida por la web de GitHub no muestra archivos que empiezan con punto. Si `.pages.yml` no aparece al arrastrarlo, créalo con **Add file → Create new file**, ponle de nombre `.pages.yml` y pega su contenido.

## Editar con Pages CMS

1. Entra a https://app.pagescms.org e inicia sesión con tu cuenta de GitHub.
2. Dale acceso al repositorio y ábrelo.
3. En el menú verás **Página de inicio**. Cada sección aparece en orden (01, 02, 03 …, nombrada con su título) con sus títulos, textos, botones e imágenes.
4. Cambia lo que quieras y dale **Save**. GitHub tarda 1 o 2 minutos en publicar el cambio.

## Qué sí y qué no se puede editar

- **Sí:** cualquier texto, el link de cada botón, el título y la descripción para Google, y cambiar cualquier imagen por otra (se sube a `images/`).
- **Negritas y colores:** algunos textos traen etiquetas como `<strong>`, `<em>` o `<span class="sqsrte-text-highlight">`. Puedes cambiar las palabras de adentro, pero no borres las etiquetas: son las que dan las negritas, las cursivas y el subrayado dorado.
- **No:** agregar secciones nuevas, más tarjetas al portafolio, más preguntas frecuentes o más testimonios. El diseño de cada bloque está fijo; para eso hay que tocar `index.html` (pídemelo y lo agregamos).
- **Imágenes nuevas:** usa una proporción parecida a la original para que el recorte se vea igual.
