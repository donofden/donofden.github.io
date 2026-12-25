(() => {
  'use strict';
  const filters = document.getElementById('insights-filters');
  if (!filters) return;
  const search = document.getElementById('insights-search');
  const topic = document.getElementById('insights-topic');
  const count = document.getElementById('insights-count');
  const empty = document.getElementById('insights-empty');
  const cards = Array.from(document.querySelectorAll('.dd-insight-card'), card => ({
    element: card,
    tags: card.dataset.tags.split('|'),
    text: (card.textContent + ' ' + card.dataset.tags).toLowerCase()
  }));
  const query = new URLSearchParams(location.search).get('tag');
  if (query && Array.from(topic.options).some(option => option.value === query.toLowerCase())) {
    topic.value = query.toLowerCase();
  }
  function filterArticles() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const card of cards) {
      const matches = terms.every(term => card.text.includes(term)) && (!topic.value || card.tags.includes(topic.value));
      card.element.hidden = !matches;
      if (matches) visible++;
    }
    count.textContent = visible === 1 ? '1 article' : visible + ' articles';
    empty.hidden = visible !== 0;
  }
  search.addEventListener('input', filterArticles);
  topic.addEventListener('change', filterArticles);
  document.getElementById('insights-clear').addEventListener('click', () => {
    search.value = '';
    topic.value = '';
    filterArticles();
    search.focus();
  });
  filters.hidden = false;
  filterArticles();
})();
