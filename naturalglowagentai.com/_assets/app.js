'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

const menu = one('#menu');
const drawer = one('#drawer');
function toggleMenu(open) {
  drawer.hidden = !open;
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(drawer.hidden);
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !drawer.hidden) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!drawer.contains(event.target) && event.target !== menu) toggleMenu(false);
});

const slides = all('.slide');
let position = 0;
all('.controls button').forEach((button, index) => {
  button.onclick = () => {
    position = (position + (index ? 1 : -1) + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== position; });
    one('.controls span').textContent = (position + 1) + ' / ' + slides.length;
  };
});

const reader = one('dialog');
if (reader) {
  all('[data-read]').forEach(button => {
    button.onclick = () => {
      const content = one('#story' + button.dataset.read).content.cloneNode(true);
      one('#reading').replaceChildren(content);
      reader.showModal();
      reader.scrollTop = 0;
    };
  });
  one('#close').onclick = () => reader.close();
  reader.onclick = event => {
    if (event.target === reader) reader.close();
  };
}

const input = one('#buscar');
if (input) {
  const topic = one('#tema');
  const params = new URLSearchParams(location.search);
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const guides = all('.catalog .card').map(card => {
    const content = one('#story' + card.dataset.id).content;
    return {
      card,
      topic: content.querySelector('.meta').firstChild.textContent,
      text: normalize([...content.querySelectorAll('h2,p,.meta')].map(el => el.textContent).join(' '))
    };
  });
  function filter() {
    const terms = normalize(input.value.trim()).split(/\s+/);
    const idle = slides.length && !input.value.trim() && !topic.value;
    let count = 0;
    guides.forEach(guide => {
      const match = (!topic.value || topic.value === guide.topic) && terms.every(term => guide.text.includes(term));
      guide.card.hidden = idle || !match;
      if (match) count++;
    });
    one('#count').textContent = idle ? 'Explora 10 guías por tema o palabra clave.' :
      count ? count + (count === 1 ? ' guía' : ' guías') : 'Sin resultados. Prueba otra palabra o cambia el tema.';
  }
  input.value = params.get('q') || '';
  topic.value = params.get('tema') || '';
  if (topic.selectedIndex < 0) topic.selectedIndex = 0;
  input.oninput = topic.onchange = filter;
  one('#reset').onclick = () => {
    input.value = topic.value = '';
    filter();
    input.focus();
  };
  filter();
}

const tabs = all('[role="tab"]');
if (tabs.length) {
  const routines = [
    ['Abrir las cortinas', 'Preparar el desayuno', 'Anotar una prioridad'],
    ['Preparar una bebida', 'Caminar por el barrio', 'Regar las plantas que lo necesiten'],
    ['Despejar la mesita', 'Leer unas páginas', 'Escribir sobre el día']
  ];
  const minutes = one('#minutes');
  let active = 0;
  function update() {
    const total = Number(minutes.value);
    const start = Math.round(total / 4);
    const middle = Math.round(total / 2);
    const times = [start, middle, total - start - middle];
    one('#total').value = total + ' min';
    one('#steps').replaceChildren(...routines[active].map((step, index) => {
      const line = document.createElement('p');
      const duration = document.createElement('b');
      duration.textContent = times[index] + ' min';
      line.append(step, duration);
      return line;
    }));
  }
  minutes.oninput = update;
  tabs.forEach((tab, index) => {
    tab.onclick = () => {
      active = index;
      tabs.forEach((item, i) => {
        item.setAttribute('aria-selected', String(i === active));
        item.tabIndex = i === active ? 0 : -1;
      });
      one('#panel').setAttribute('aria-labelledby', tab.id);
      one('#panel img').src = './_assets/day-' + active + '.svg';
      update();
    };
    tab.onkeydown = event => {
      const keys = {ArrowLeft: (index + 2) % 3, ArrowRight: (index + 1) % 3, Home: 0, End: 2};
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      const next = tabs[keys[event.key]];
      next.focus();
      next.click();
    };
  });
  update();
}
all('details').forEach(item => {
  item.ontoggle = () => {
    if (item.open) all('details').forEach(other => {
      if (other !== item) other.open = false;
    });
  };
});
