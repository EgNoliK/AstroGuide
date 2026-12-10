document.addEventListener('DOMContentLoaded', function() {
  const cards = document.querySelectorAll('.card-item');
  const searchInput = document.getElementById('searchInput');
  const typeCheckboxes = document.querySelectorAll('.type-filter');
  const visCheckboxes = document.querySelectorAll('.vis-filter');
  const constellationSelect = document.getElementById('constellationFilter');
  const magnitudeSlider = document.getElementById('magnitudeFilter');
  const magnitudeValue = document.getElementById('magnitudeValue');
  const resultCount = document.getElementById('resultCount');
  const resetBtn = document.getElementById('resetFilters');
  const quickTags = document.querySelectorAll('.quick-tag');
  const bookmarkIcons = document.querySelectorAll('.icon-bookmark');
  const favoritesCheckbox = document.getElementById('favoritesOnly');
  const sortSelect = document.getElementById('sortFilter');

  // Загружаем избранное из localStorage
  let favorites = JSON.parse(localStorage.getItem('astroFavorites')) || [];

  // Обновление иконок закладок
  function updateBookmarkIcons() {
    bookmarkIcons.forEach(icon => {
      const id = icon.dataset.bookmark;
      const svg = icon.querySelector('svg');
      if (favorites.includes(id)) {
        icon.classList.add('active');
        svg.setAttribute('fill', 'currentColor');
      } else {
        icon.classList.remove('active');
        svg.setAttribute('fill', 'none');
      }
    });
  }

  // Основная функция фильтрации и сортировки
  function filterCards() {
    const selectedTypes = Array.from(typeCheckboxes).filter(cb => cb.checked).map(cb => cb.value);
    const selectedVis = Array.from(visCheckboxes).filter(cb => cb.checked).map(cb => cb.value);
    const selectedConst = constellationSelect.value;
    const maxMag = parseFloat(magnitudeSlider.value);
    magnitudeValue.textContent = `до ${maxMag}`;
    const searchQuery = searchInput.value.toLowerCase().trim();
    const onlyFavorites = favoritesCheckbox.checked;
    let visibleCount = 0;

    cards.forEach(card => {
      const type = card.dataset.type;
      const vis = card.dataset.visibility;
      const constellation = card.dataset.constellation;
      const magnitude = parseFloat(card.dataset.magnitude);
      const cardId = card.dataset.id;
      const title = card.querySelector('.card-title').textContent.toLowerCase();
      const meta = card.querySelector('.small.text-muted').textContent.toLowerCase();

      const typeMatch = selectedTypes.length === 0 || selectedTypes.includes(type);
      const visMatch = selectedVis.length === 0 || selectedVis.includes(vis);
      const constMatch = selectedConst === 'all' || selectedConst === constellation;
      const magMatch = magnitude <= maxMag;
      const searchMatch = searchQuery === '' || title.includes(searchQuery) || meta.includes(searchQuery);
      const favMatch = !onlyFavorites || favorites.includes(cardId);

      if (typeMatch && visMatch && constMatch && magMatch && searchMatch && favMatch) {
        card.style.display = '';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    // Сортировка видимых карточек
    if (sortSelect) {
      const cardsContainer = document.getElementById('cardsContainer');
      const visibleCards = Array.from(cards).filter(card => card.style.display !== 'none');
      const sortType = sortSelect.value;

      visibleCards.sort((a, b) => {
        if (sortType === 'bright') {
          return parseFloat(a.dataset.magnitude) - parseFloat(b.dataset.magnitude);
        } else if (sortType === 'new') {
          return b.querySelector('.card-title').textContent.localeCompare(a.querySelector('.card-title').textContent);
        } else {
          return a.querySelector('.card-title').textContent.localeCompare(b.querySelector('.card-title').textContent);
        }
      });

      visibleCards.forEach(card => cardsContainer.appendChild(card));
    }

    if (resultCount) {
      resultCount.textContent = `Найдено: ${visibleCount} объектов`;
    }
  }

  // Обработчики фильтров
  typeCheckboxes.forEach(cb => cb.addEventListener('change', filterCards));
  visCheckboxes.forEach(cb => cb.addEventListener('change', filterCards));
  constellationSelect.addEventListener('change', filterCards);
  magnitudeSlider.addEventListener('input', filterCards);
  searchInput.addEventListener('input', filterCards);
  favoritesCheckbox.addEventListener('change', filterCards);
  if (sortSelect) sortSelect.addEventListener('change', filterCards);

  // Сброс фильтров
  resetBtn.addEventListener('click', (e) => {
    e.preventDefault();
    typeCheckboxes.forEach(cb => cb.checked = false);
    visCheckboxes.forEach(cb => cb.checked = cb.value !== 'telescope');
    constellationSelect.value = 'all';
    magnitudeSlider.value = 10;
    searchInput.value = '';
    favoritesCheckbox.checked = false;
    quickTags.forEach(t => t.classList.remove('active'));
    quickTags[0].classList.add('active');
    filterCards();
  });

  // Быстрые теги
  quickTags.forEach(tag => {
    tag.addEventListener('click', () => {
      quickTags.forEach(t => t.classList.remove('active'));
      tag.classList.add('active');
      typeCheckboxes.forEach(cb => cb.checked = false);
      const type = tag.dataset.type;
      if (type !== 'all') {
        const cb = Array.from(typeCheckboxes).find(c => c.value === type);
        if (cb) cb.checked = true;
      }
      filterCards();
    });
  });

  // Клик по закладке (добавить/удалить из избранного)
  bookmarkIcons.forEach(icon => {
    icon.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const id = icon.dataset.bookmark;
      
      if (favorites.includes(id)) {
        favorites = favorites.filter(f => f !== id);
      } else {
        favorites.push(id);
      }
      localStorage.setItem('astroFavorites', JSON.stringify(favorites));
      updateBookmarkIcons();
      filterCards();
    });
  });

  // Инициализация
  updateBookmarkIcons();
  filterCards();
});