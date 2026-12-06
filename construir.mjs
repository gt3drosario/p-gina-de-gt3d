import { readFile, writeFile, stat } from 'node:fs/promises';

const relative = (path) => new URL(path, import.meta.url);
const readJson = async (path) => JSON.parse((await readFile(relative(path), 'utf8')).replace(/^\uFEFF/, ''));
const setting = await readJson('sitio.json');
const products = await readJson('catalogo.json');

if (!/^549\d{10}$/.test(setting.whatsapp)) throw new Error('WhatsApp requiere el formato 549 y diez dígitos.');
if (!Number.isInteger(setting.anticipo) || setting.anticipo < 0 || setting.anticipo > 100) {
  throw new Error('El anticipo debe expresarse como un porcentaje entero entre 0 y 100.');
}
if (new URL(setting.instagram).origin !== 'https://www.instagram.com' || !/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(setting.email)) {
  throw new Error('Revisá el Instagram y el correo comercial.');
}

const ids = new Set();
for (const product of products) {
  const { id, nombre, categoria, descripcion, imagen, precio } = product;
  if (!/^[A-Za-z0-9_-]+$/.test(id) || ids.has(id)
      || [nombre, categoria, descripcion].some((value) => typeof value !== 'string' || !value.trim())
      || !/^assets\/catalog\/[a-z0-9_-]+\.(webp|jpg|jpeg|png)$/i.test(imagen)
      || !Number.isFinite(precio) || precio < 0) {
    throw new Error('Revisá el producto ' + id);
  }
  ids.add(id);
  if (!(await stat(relative('public/' + imagen))).isFile()) throw new Error('Falta la foto de ' + id);
}

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));
const wa = (message) => 'https://wa.me/' + setting.whatsapp + '?text=' + encodeURIComponent('Hola, GT-3D. ' + message);
const whatsappLabel = setting.whatsapp.replace(/^54(9)(\d{3})(\d{3})(\d{4})$/, '+54 $1 $2 $3-$4');
const consult = 'Quiero consultar por un proyecto de impresión o diseño 3D. ¿Qué datos necesitan para cotizarlo?';
const money = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2 });

function page(title, description, current, content) {
  return `<!doctype html>
<html lang="es-AR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#181818">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" href="assets/isotipo.svg" type="image/svg+xml">
  <link rel="stylesheet" href="estilos.css">
  <script src="catalogo.js" defer></script>
</head>
<body>
<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="top">
  <div class="wrap top-inner">
    <a class="logo" href="./index.html" aria-label="GT-3D inicio"><img src="assets/logo.svg" alt="" width="122" height="36"></a>
    <nav aria-label="Navegación principal">
      <a href="index.html#servicios">Servicios</a>
      <a href="catalogo.html"${current === 'catalogo' ? ' aria-current="page"' : ''}>Catálogo</a>
      <a href="index.html#plazos">Plazos y pagos</a>
    </nav>
    <a class="top-contact" href="${wa(consult)}">WhatsApp</a>
  </div>
</header>
<main id="contenido">${content}</main>
<footer class="footer" id="contacto">
  <div class="wrap footer-inner">
    <div><img src="assets/logo.svg" alt="GT-3D" width="123" height="37"><p>Impresión y diseño 3D en Rosario.</p></div>
    <div><strong>Contacto</strong><a href="${wa(consult)}">WhatsApp ${whatsappLabel}</a><a href="mailto:${setting.email}">${setting.email}</a><a href="${escapeHtml(setting.instagram)}">@gt3d.impresiones</a></div>
    <div><strong>Atención y retiro</strong><span>Días hábiles de 8:00 a 19:00</span><span>Retiro coordinado en Rosario</span></div>
  </div>
</footer>
</body>
</html>
`;
}

const services = [
  ['Impresión 3D por encargo', 'Si ya tenés un modelo, revisamos el archivo y te ayudamos a elegir material, color y terminación.', 'Quiero imprimir un archivo 3D. Les paso el archivo, las medidas, la cantidad y el color.'],
  ['Diseño y modelado 3D', 'Convertimos un croquis, una referencia o una pieza existente en un archivo 3D.', 'Necesito diseño y modelado 3D. Les paso referencias, medidas y el uso previsto.'],
  ['Modelado + impresión', 'Diseñamos la pieza, revisamos el modelo con vos y la fabricamos una vez aprobado.', 'Necesito modelado e impresión. Les paso referencias, medidas, cantidad y color.'],
  ['Repuestos a medida', 'Evaluamos si podemos reproducir o adaptar una pieza a partir de fotos, medidas o una muestra.', 'Necesito un repuesto a medida. Les paso fotos, medidas y cómo se usa la pieza.'],
  ['Prototipos', 'Hacemos piezas de prueba para evaluar forma, encastre o funcionamiento antes de seguir con el diseño.', 'Quiero cotizar un prototipo. Les paso el modelo o boceto, dimensiones y qué necesito comprobar.'],
  ['Maquetas y proyectos universitarios', 'Piezas a escala para Arquitectura y Urbanismo, Ingeniería y otros proyectos que requieran prototipos.', 'Necesito una maqueta o pieza para un proyecto universitario. Les paso escala, carrera, cantidad, archivos y fecha.']
];
const serviceCards = services.map(([title, description, message]) => `<article class="service">
  <h3>${title}</h3><p>${description}</p>
  <a href="${wa(message)}" aria-label="Consultar por ${title}">Consultar por WhatsApp</a>
</article>`).join('\n');

const home = `
<section class="hero">
  <div class="wrap hero-inner">
    <div>
      <p class="eyebrow">Taller de fabricación digital en Rosario</p>
      <h1>Diseño e <em>impresión 3D.</em></h1>
      <p class="lede">Fabricamos piezas a medida, prototipos y productos personalizados. Contanos qué necesitás o mandanos el archivo para cotizarlo.</p>
      <div class="actions"><a class="button primary" href="${wa(consult)}">Pedí un presupuesto</a><a class="button outline" href="catalogo.html">Explorá el catálogo</a></div>
    </div>
    <figure class="hero-photo">
      <img src="assets/catalog/11.webp" alt="Maceta blanca impresa en 3D con textura geométrica" fetchpriority="high">
      <figcaption>Maceta con textura geométrica</figcaption>
    </figure>
  </div>
</section>
<section class="wrap section" id="servicios">
  <div class="section-heading"><h2>Servicios</h2><p>Elegí el tipo de trabajo. Cada consulta abre WhatsApp con los datos que conviene enviar.</p></div>
  <div class="services">${serviceCards}
  <article class="service catalog-promo"><h3>Productos de catálogo</h3><p>Llaveros, macetas, soportes, figuras y más. Consultá por variantes y disponibilidad.</p><div class="catalog-actions"><a href="catalogo.html">Ver catálogo y pedir</a><a href="${wa('Quiero consultar por un producto del catálogo. Les paso el nombre, la cantidad y el color.')}" aria-label="Consultar por productos de catálogo">Consultar por WhatsApp</a></div></article></div>
</section>
<section class="process section">
  <div class="wrap"><h2>Cómo trabajamos</h2>
  <div class="process-grid">
    <div><h3>Mandanos tu idea o archivo</h3><p>Sumá medidas, cantidad, uso, color y fecha deseada. Podés adjuntar archivos o fotos dentro de WhatsApp.</p></div>
    <div><h3>Recibí el presupuesto</h3><p>Revisamos si se puede fabricar, qué material conviene y qué plazo podemos ofrecerte.</p></div>
    <div><h3>Confirmá y coordiná el retiro</h3><p>Empezamos cuando aceptás el presupuesto y se acredita el anticipo. Te avisamos cuando esté listo.</p></div>
  </div></div>
</section>
<section class="wrap section timing" id="plazos">
  <div><h2>Plazos y pagos</h2><p>Te confirmamos la fecha según el proyecto y la capacidad del taller. El plazo corre desde la aprobación y la acreditación del anticipo, con las referencias necesarias para avanzar.</p>
  <p>Anticipo del ${setting.anticipo}% por transferencia. Saldo por transferencia o efectivo antes de la entrega. Retiro coordinado en Rosario.</p></div>
  <dl>
    <div><dt>Impresión con archivo listo</dt><dd>${escapeHtml(setting.plazos.impresion)}</dd></div>
    <div><dt>Diseño o trabajo con modelado</dt><dd>${escapeHtml(setting.plazos.modelado)}</dd></div>
    <div><dt>Maquetas y proyectos universitarios</dt><dd>${escapeHtml(setting.plazos.universitarios)}</dd></div>
    <div><dt>Catálogo estándar</dt><dd>${escapeHtml(setting.plazos.catalogo)}</dd></div>
  </dl>
</section>`;

const categories = [...new Set(products.map((p) => p.categoria))].sort((a, b) => a.localeCompare(b, 'es-AR'));
const cards = products.map((p) => {
  const name = escapeHtml(p.nombre);
  const photo = escapeHtml(p.imagen);
  const message = 'Quiero consultar por ' + p.nombre + ' (' + p.id + '). Les paso la cantidad, el color y la fecha en que lo necesito.';
  return `<article class="product" data-item data-category="${escapeHtml(p.categoria)}">
  <a class="product-photo" href="${photo}" data-photo aria-label="Ampliar foto de ${name}"><img src="${photo}" alt="${name}" loading="lazy" decoding="async" width="320" height="280"></a>
  <div class="product-body"><p class="product-category">${escapeHtml(p.categoria)}</p><h2>${name}</h2>
  <p class="product-description">${escapeHtml(p.descripcion)}</p><strong>${p.precio > 0 ? money.format(p.precio) : 'A cotizar'}</strong>
  <a class="button primary" href="${wa(message)}" aria-label="Pedir ${name} por WhatsApp">Pedir por WhatsApp</a></div>
</article>`;
}).join('\n');

const catalog = `
<section class="catalog-head"><div class="wrap"><h1>Catálogo GT-3D</h1>
  <p>Piezas por encargo. Consultá por colores, medidas, disponibilidad y pedidos en cantidad.</p></div></section>
<section class="wrap section catalog-section" aria-label="Productos">
  <div class="filters" hidden>
    <label>Buscar producto<input id="search" type="search" placeholder="Ej. maceta o llavero"></label>
    <label>Categoría<select id="category"><option value="">Todas</option>${categories.map((c) => `<option>${escapeHtml(c)}</option>`).join('')}</select></label>
    <p id="count" aria-live="polite"></p>
  </div>
  <p id="empty" hidden>Probá con otro nombre o elegí otra categoría.</p>
  <div class="products">${cards}</div>
  <dialog aria-label="Foto del producto">
    <form method="dialog"><button type="submit" aria-label="Cerrar foto">Cerrar</button></form>
    <img alt="">
  </dialog>
</section>`;

await Promise.all([
  writeFile(relative('public/index.html'), page('GT-3D Rosario | Diseño e impresión 3D', 'Impresión 3D, modelado, repuestos, prototipos y maquetas en Rosario. Pedí presupuesto por WhatsApp.', 'inicio', home)),
  writeFile(relative('public/catalogo.html'), page('Catálogo GT-3D | Productos impresos en 3D', 'Explorá productos impresos en 3D para pedir en Rosario.', 'catalogo', catalog))
]);
console.log(products.length + ' productos listos en public/.');
