const filters = document.querySelector('.filters');
if (filters) {
  const search = document.querySelector('#search');
  const category = document.querySelector('#category');
  const count = document.querySelector('#count');
  const empty = document.querySelector('#empty');
  const items = [...document.querySelectorAll('[data-item]')];
  const normalize = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es-AR');
  const titles = items.map((item) => normalize(item.querySelector('h2').textContent + ' ' + item.querySelector('.product-description').textContent));

  function showMatches() {
    const query = normalize(search.value).trim().split(/\s+/);
    let shown = 0;
    items.forEach((item, index) => {
      const matchesCategory = !category.value || item.dataset.category === category.value;
      item.hidden = !(matchesCategory && query.every((word) => titles[index].includes(word)));
      if (!item.hidden) shown++;
    });
    count.textContent = shown + (shown === 1 ? ' producto' : ' productos');
    empty.hidden = shown > 0;
  }

  search.addEventListener('input', showMatches);
  category.addEventListener('change', showMatches);
  filters.hidden = false;
  showMatches();

  const viewer = document.querySelector('dialog');
  const photo = viewer.querySelector('img');
  document.querySelector('.products').addEventListener('click', (event) => {
    const link = event.target.closest('[data-photo]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || typeof viewer.showModal !== 'function') return;
    event.preventDefault();
    photo.src = link.href;
    photo.alt = link.querySelector('img').alt;
    viewer.showModal();
  });
}
