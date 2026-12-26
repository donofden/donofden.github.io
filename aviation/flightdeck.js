'use strict';
const links = [...document.querySelectorAll('.nav-link')];
const search = document.querySelector('#search');
const topicList = document.querySelector('#topic-list');
const status = document.querySelector('#search-status');
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#topic-navigation');
const mobile = window.matchMedia('(max-width: 760px)');
const main = document.querySelector('#main-content');
const pageId = document.body.dataset.flightdeckTopic;

// Preserve old bookmarked links without making fragments the canonical addresses.
function redirectLegacyTopic() {
  if (pageId !== 'home') return false;
  const id = location.hash.slice(1);
  const link = links.find(item => item.dataset.topic === id && id !== 'home');
  if (!link) return false;
  location.replace(link.href);
  return true;
}
function setMenu(open) {
  nav.hidden = mobile.matches && !open;
  toggle.setAttribute('aria-expanded', String(!nav.hidden));
}
function updateLayout() {
  toggle.hidden = !mobile.matches;
  setMenu(!mobile.matches);
}
let indexPromise;
function getSearchIndex() {
  if (!indexPromise) indexPromise = fetch('/aviation/search.json',{credentials:'same-origin'})
    .then(response => { if (!response.ok) throw Error('search index unavailable'); return response.json(); })
    .then(data => new Map(data.map(item => [item.id, item.text.toLowerCase()])))
    .catch(() => { indexPromise = null; return new Map(); });
  return indexPromise;
}
let revision = 0;
async function filterTopics() {
  const token = ++revision;
  const query = search.value.trim().toLowerCase();
  const data = query ? await getSearchIndex() : new Map();
  if (token !== revision) return;
  let matches = 0;
  for (const link of links) {
    const id = link.dataset.topic;
    const match = !query || (link.textContent.toLowerCase()+' '+(data.get(id)||'')).includes(query);
    link.hidden = !match && id !== 'home' && id !== 'aircraft';
    if (query && id !== 'home' && match) matches++;
  }
  for (const group of topicList.querySelectorAll('.nav-group')) {
    group.hidden = ![...group.querySelectorAll('.nav-link')].some(link => !link.hidden);
  }
  status.textContent = query ? matches + (matches === 1 ? ' topic found' : ' topics found') : '';
}
for (const detail of document.querySelectorAll('.animation')) {
  detail.addEventListener('toggle', () => {
    const container = detail.querySelector('.animation-view');
    if (!detail.open) { container.replaceChildren(); return; }
    const lesson = detail.closest('.lesson');
    if (lesson) window.flightDeckAnalytics?.interaction('flightdeck_animation_open', lesson.id);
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
document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener('hashchange', redirectLegacyTopic);
updateLayout();
if (redirectLegacyTopic()) document.documentElement.dataset.flightdeckRedirect = 'true';
