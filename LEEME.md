# Web de GT-3D Rosario

Abrí `public/index.html` para revisar la versión estática. Para actualizar el sitio, editá `sitio.json` o `catalogo.json` y ejecutá `node construir.mjs`. Las fotos del catálogo están en `public/assets/catalog/`.

La web ofrece consultas y pedidos mediante enlaces de WhatsApp con mensajes específicos. El cliente puede adjuntar sus archivos en el chat. Los productos se muestran a cotizar mientras su precio público sea cero.

## Cambiar fotos del catálogo

1. Buscá el producto por nombre en `catalogo.json` y mirá su campo `"imagen"`. Por ejemplo, el Llavero QR de Spotify usa `assets/catalog/01.webp`.
2. Si la nueva foto es WebP, podés reemplazar `public/assets/catalog/01.webp` con otra foto WebP que conserve el mismo nombre. Recargá el catálogo para verla.
3. Si preferís usar otro nombre o una foto JPG o PNG, guardala en `public/assets/catalog/`, actualizá la ruta en el campo `"imagen"` y ejecutá `node construir.mjs` desde esta carpeta. Por ejemplo, podés usar `"imagen": "assets/catalog/llavero-spotify.jpg"`.
4. Cuando la web esté publicada, subí al repositorio de GitHub la foto y, si cambió, `catalogo.json`. Render aplica el cambio en el siguiente despliegue.

Si usás el Excel como catálogo principal, actualizá también **Ruta de foto pública** en la pestaña **Catálogo** cuando cambies un nombre o extensión. Así se conserva la ruta en la próxima exportación.

Para actualizar desde el Excel privado, generá `catalogo.json` con el módulo VBA, copiá solo ese JSON a esta carpeta e incorporá las fotos nuevas en `public/assets/catalog/`. Los campos públicos son SKU, nombre, categoría, descripción, foto y precio. Pasá `node construir.mjs` antes de subir cambios.

## GitHub y Render

El repositorio para Render contiene exclusivamente esta carpeta. En Render, conectá ese repositorio como Static Site con el comando `node construir.mjs` y directorio de publicación `public`. El archivo `render.yaml` declara esos ajustes. [Documentación de Render](https://render.com/docs/static-sites).
