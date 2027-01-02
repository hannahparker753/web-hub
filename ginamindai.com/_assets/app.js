const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const menu = one('#menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  one('nav').classList.toggle('open', open);
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleMenu(false);
});

const tabs = all('[role=tab]');
if (tabs.length) {
  let index = 0;
  function show(n, focus = false) {
    index = (n + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', index === i);
      tab.tabIndex = index === i ? 0 : -1;
      one('#panel' + i).hidden = index !== i;
    });
    if (focus) tabs[index].focus();
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => show(i);
    tab.onkeydown = event => {
      const keys = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:2};
      if (Object.hasOwn(keys, event.key)) {
        event.preventDefault();
        show(keys[event.key], true);
      }
    };
  });
  const [prev,next] = all('.controls > button');
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  const sliders = all('#planner input');
  function calculate() {
    const [minutes,days] = sliders.map(input => Number(input.value));
    const total = minutes * days;
    one('#mins').value = minutes;
    one('#days').value = days;
    one('#total').value = [total >= 60 ? Math.floor(total/60)+' hr' : '',total%60 ? total%60+' min' : ''].join(' ').trim();
  }
  sliders.forEach(input => input.oninput = calculate);
  calculate();
  all('details').forEach(item => item.ontoggle = () => {
    if (item.open) all('details').forEach(other => { if (other !== item) other.open = false; });
  });
}

const saved = new Set();
try {
  JSON.parse(localStorage.getItem('ginamind-stories') || '[]').forEach(id => saved.add(id));
} catch {}
const search = one('#search');
const cards = all('.card');
const filters = all('.filters button');
const params = new URLSearchParams(location.search);
let topic = params.has('saved') ? 'Saved' : params.get('topic');
if (!filters.some(button => button.textContent === topic)) topic = 'All stories';
function refresh() {
  all('[data-save]').forEach(button => button.setAttribute('aria-pressed', saved.has(button.dataset.save)));
  if (!search) return;
  const query = search.value.toLowerCase().trim();
  let count = 0;
  filters.forEach(button => button.setAttribute('aria-pressed', button.textContent === topic));
  cards.forEach(card => {
    const matches = topic === 'All stories' || topic === card.dataset.topic || (topic === 'Saved' && saved.has(card.dataset.id));
    card.hidden = !matches || !card.textContent.toLowerCase().includes(query);
    if (!card.hidden) count++;
  });
  one('[role=status]').textContent = count ? count + (count === 1 ? ' story' : ' stories') :
    topic === 'Saved' && !saved.size ? 'Bookmark a story to keep it here.' : 'No matches. Try another word or category.';
}
filters.forEach(button => button.onclick = () => {
  topic = button.textContent;
  refresh();
});
if (search) {
  search.oninput = refresh;
  if (location.hash === '#search') search.focus();
}
refresh();
const dialog = one('dialog');
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
document.addEventListener('click', event => {
  const button = event.target.closest('[data-read], [data-save]');
  if (!button) return;
  const {read,save} = button.dataset;
  if (save !== undefined) {
    if (saved.has(save)) saved.delete(save);
    else saved.add(save);
    try { localStorage.setItem('ginamind-stories', JSON.stringify([...saved])); } catch {}
    refresh();
    return;
  }
  const card = cards.find(item => item.dataset.id === read);
  const copy = selector => card.querySelector(selector).cloneNode(true);
  const title = document.createElement('h2');
  title.id = 'storytitle';
  title.textContent = copy('strong').textContent;
  one('dialog article').replaceChildren(copy('small'),copy('.bookmark'),title,copy('img'),copy('p'),copy('template').content);
  dialog.showModal();
  dialog.scrollTop = 0;
});
