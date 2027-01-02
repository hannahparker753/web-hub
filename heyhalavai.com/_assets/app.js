const find = selector => document.querySelector(selector);
const form = find('form');
const search = form.querySelector('input');
const cards = [...document.querySelectorAll('article')];
const filters = [...document.querySelectorAll('.filters button')];
let topic = 'all';

function filterJournal() {
  const query = search.value.toLowerCase().trim();
  let count = 0;
  cards.forEach(card => {
    const text = [card.dataset.topic, card.textContent, card.querySelector('img').alt].join(' ').toLowerCase();
    card.hidden = (topic !== 'all' && card.dataset.topic !== topic) || !text.includes(query);
    if (!card.hidden) count++;
  });
  find('[role=status]').textContent = !count ? 'No matches. Try another landscape or clear your search.'
    : query || topic !== 'all' ? count + (count === 1 ? ' story' : ' stories') : '';
}
if (cards.length) {
  search.value = new URLSearchParams(location.hash.slice(1)).get('q') || '';
  filterJournal();
  search.addEventListener('input', () => {
    filterJournal();
    if (window.scrollY > 200) window.scrollTo(0, 0);
  });
}
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!cards.length) {
    location.href = 'explore.html#q=' + encodeURIComponent(search.value.trim());
    return;
  }
  filterJournal();
  window.scrollTo(0, 0);
  search.focus();
});
filters.forEach(button => button.addEventListener('click', () => {
  topic = button.textContent.toLowerCase();
  filters.forEach(item => item.setAttribute('aria-pressed', item === button));
  filterJournal();
}));
cards.forEach(card => {
  const button = card.querySelector('button');
  const note = card.querySelector('.note');
  button.addEventListener('click', () => {
    note.hidden = !note.hidden;
    button.setAttribute('aria-expanded', !note.hidden);
  });
});
find('#size').addEventListener('click', event => {
  event.currentTarget.setAttribute('aria-pressed', document.body.classList.toggle('large'));
});
const tabs = [...document.querySelectorAll('[role=tab]')];
const minutes = find('#minutes');
let speed = 4;
function estimate() {
  find('label strong').textContent = minutes.value + ' min';
  find('output').textContent = (minutes.value * speed / 60).toFixed(1) + ' km';
  find('#pace').textContent = 'Estimated at ' + speed + ' km/h';
}
if (minutes) minutes.addEventListener('input', estimate);
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    tabs.forEach(item => {
      item.tabIndex = item === tab ? 0 : -1;
      item.setAttribute('aria-selected', item === tab);
    });
    find('#route').setAttribute('aria-labelledby', tab.id);
    find('#route img').src = './_assets/pace-' + index + '.svg';
    speed = [4, 2.5, 3][index];
    estimate();
  });
  tab.addEventListener('keydown', event => {
    const next = {ArrowLeft:index+2, ArrowRight:index+1, Home:0, End:2}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tabs[next % 3].focus();
    tabs[next % 3].click();
  });
});
document.querySelectorAll('details').forEach(item => {
  item.addEventListener('toggle', () => {
    if (item.open) document.querySelectorAll('details[open]').forEach(other => {
      if (other !== item) other.open = false;
    });
  });
});
