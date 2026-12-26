'use strict';
const views = [...document.querySelectorAll('.view')];
const lessons = [...document.querySelectorAll('.lesson')];
const links = [...document.querySelectorAll('.nav-link')];
const search = document.querySelector('#search');
const topicList = document.querySelector('#topic-list');
const status = document.querySelector('#search-status');
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#topic-navigation');
const mobile = window.matchMedia('(max-width: 760px)');
const main = document.querySelector('#main-content');

function setMenu(open) {
  nav.hidden = mobile.matches && !open;
  toggle.setAttribute('aria-expanded', String(!nav.hidden));
}

function updateLayout() {
  toggle.hidden = !mobile.matches;
  setMenu(!mobile.matches);
}

function showTopic(focusHeading) {
  let id = location.hash.slice(1);
  if (!views.some(view => view.id === id)) id = 'home';
  for (const view of views) {
    view.hidden = view.id !== id;
    if (view.hidden) {
      for (const detail of view.querySelectorAll('.animation[open]')) detail.open = false;
    }
  }
  for (const link of links) {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  const current = views.find(view => view.id === id);
  document.title = id === 'home' ? 'FlightDeck by DonOfDen | Aviation learning notes' : current.querySelector('h1').textContent + ' | FlightDeck by DonOfDen';
  window.flightDeckAnalytics?.topic(id);
  if (focusHeading) {
    current.querySelector('h1').setAttribute('tabindex', '-1');
    current.querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (mobile.matches) setMenu(false);
  }
}

function filterTopics() {
  const query = search.value.trim().toLowerCase();
  const matches = new Set(lessons.filter(lesson => lesson.textContent.toLowerCase().includes(query)).map(lesson => lesson.id));
  for (const link of links) link.hidden = Boolean(query) && link.hash !== '#home' && link.hash !== '#aircraft' && !matches.has(link.hash.slice(1));
  for (const group of topicList.querySelectorAll('.nav-group')) {
    group.hidden = ![...group.querySelectorAll('.nav-link')].some(link => !link.hidden);
  }
  status.textContent = query ? matches.size + (matches.size === 1 ? ' topic found' : ' topics found') : '';
}

for (const detail of document.querySelectorAll('.animation')) {
  detail.addEventListener('toggle', () => {
    const container = detail.querySelector('.animation-view');
    if (!detail.open) {
      container.replaceChildren();
      return;
    }
    const lesson = detail.closest('.lesson');
    if (lesson && !lesson.hidden) window.flightDeckAnalytics?.interaction('flightdeck_animation_open', lesson.id);
    const image = document.createElement('img');
    image.src = container.dataset.animation;
    image.alt = container.dataset.description;
    image.width = 640;
    image.height = 360;
    container.replaceChildren(image);
  });
}

document.querySelector('.search').hidden = false;
search.addEventListener('input', filterTopics);
toggle.addEventListener('click', () => setMenu(nav.hidden));
mobile.addEventListener('change', updateLayout);
nav.addEventListener('click', event => {
  const link = event.target.closest('.nav-link');
  if (!link) return;
  if (link.hash === location.hash && mobile.matches) setMenu(false);
});
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener('hashchange', () => showTopic(true));
updateLayout();
showTopic(false);
