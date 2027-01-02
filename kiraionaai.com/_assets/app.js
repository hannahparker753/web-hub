const stories = [
  [
    "room",
    "Home & Living",
    "How to make your home feel calmer without buying anything",
    "Start with the view from your favorite chair. What catches your eye first? In my living room it was a tangle of cords and the back of a very large picture frame. Moving the frame to the hallway gave the window a chance.",
    "Try a ten-minute edit. Gather loose objects on a tray, turn one seat toward daylight and take a photo. Return only the things you reached for by the end of the day. The tray can wait until tomorrow."
  ],
  [
    "yoga",
    "Wellness",
    "A morning reset in just ten quiet minutes",
    "Leave the phone on the charger. For the first two minutes, sit by a window and follow the movement of a single shadow. Let the room come into focus.",
    "Spend five minutes moving gently in whatever way feels comfortable. Use the final three to write one sentence about what you want to make time for today. Keep the note beside your keys."
  ],
  [
    "coast",
    "Travel",
    "The slow way to see the Greek islands",
    "Give one island the days you would usually split between three. Stay within walking distance of a bakery and a bus stop so the first decision of the morning can be sweet or savory.",
    "Choose a single outing for each day. Walk the old paths early, leave a long lunch unplanned and check the return timetable before heading down to the water. Keep your last night near the ferry."
  ],
  [
    "salad",
    "Food & Drink",
    "A fresh, colorful bowl for busy weekdays",
    "Start with a scoop of cooked grains and a handful of torn leaves. Add something crisp like sliced radishes and something soft like white beans. A spoonful of toasted seeds gives each bite a little noise.",
    "Shake two spoonfuls of olive oil with one of lemon juice, a dab of mustard and a pinch of salt. Dress the grains first. If you’re packing lunch, carry the leaves separately until you eat."
  ],
  [
    "coffee",
    "Everyday Life",
    "Why we’re bringing back the coffee date",
    "An hour before errands on a Saturday is often easier to protect than a whole evening. Pick a café halfway between you and a friend and agree on a clear finish time.",
    "Make the invitation specific. Offer a day, a table outside and a walk to the market afterward if time allows. Before you leave, put the next date on the calendar."
  ],
  [
    "trail",
    "Travel",
    "How to plan a weekend away around a single beautiful walk",
    "Choose the walk first. Find a place to sleep close enough to reach the start without an early drive. Mark a shorter loop in case the weather changes.",
    "Pack lunch the night before. Leave the afternoon free for whatever catches your eye on the way back, even if it’s just a bench facing the lake."
  ],
  [
    "plants",
    "Home & Living",
    "The windowsill garden that starts with three kitchen herbs",
    "Watch your windows for a day before choosing a spot. Basil loves the sunniest ledge. Mint and parsley are more forgiving of a little shade.",
    "Give each herb a separate pot with drainage holes. Check the soil with your finger before watering and turn pots a quarter turn when the stems lean toward the glass."
  ],
  [
    "bread",
    "Food & Drink",
    "Three ways to turn yesterday’s bread into tonight’s dinner",
    "Rub toasted slices with garlic and pile on warm beans. Or tear bread into pieces, crisp them in a pan and toss with ripe tomatoes and their juices.",
    "For a cold night, simmer a thick slice in tomato soup. Stir until the crumb breaks down and finish with olive oil and black pepper."
  ],
  [
    "books",
    "Everyday Life",
    "A reading habit for people who keep falling asleep on page one",
    "Move the book out of the bedroom. Leave it on your breakfast chair or inside the bag you carry to work. A few pages while the kettle boils can be enough to find the thread again.",
    "Stop halfway through an interesting paragraph. When you return you’ll have a question waiting for you. If the book still feels like a chore, try a short story."
  ],
  [
    "walk",
    "Wellness",
    "An afternoon outdoors with your phone tucked away",
    "Pick a familiar route and a single thing to look for. It might be the different greens in a hedge or the shapes of the clouds above the rooftops.",
    "Keep your phone within reach but silence routine alerts. On the way home, try to recall three details you would have missed if you’d taken a photo and moved on."
  ],
  [
    "desk",
    "Home & Living",
    "A simple end-of-day ritual for a desk in the living room",
    "When a dining table doubles as an office, the hardest part can be leaving work. Reserve a basket for the things that travel between the two.",
    "Write down tomorrow’s first task. Close the laptop, wind up the cable and put everything in the basket. Set out a glass of water or a small vase to change the scene."
  ],
  [
    "market",
    "Food & Drink",
    "A market list that leaves room for a surprise",
    "Write down a few roles for ingredients instead of a fixed menu. Look for a leafy green, something to roast and a fruit to eat on the way home.",
    "Save the last few dollars for something unfamiliar. Ask the grower how they like to prepare it and build a simple lunch around the answer."
  ]
];
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const modal = $('dialog');
const panel = $('#panel');
const topics = [...new Set(stories.map(s => s[1]))];
const matches = (story, term) => story.slice(1).join(' ').toLowerCase().includes(term.trim().toLowerCase());
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem('kiraiona.' + key)) ?? fallback; }
  catch { return fallback; }
}
function store(key, value) {
  try { localStorage.setItem('kiraiona.' + key, JSON.stringify(value)); }
  catch { /* Preferences remain in memory. */ }
}
const saved = new Set([].concat(load('saved', [])).filter(i => Number.isInteger(i) && stories[i]));
function sync() {
  all('[data-save]').forEach(button => {
    const active = saved.has(+button.dataset.save);
    button.setAttribute('aria-pressed', active);
    if (button.classList.contains('action')) button.textContent = active ? 'Remove from saved' : 'Save story';
  });
  $('#saved').classList.toggle('active', saved.size > 0);
}
sync();
function theme(dark) {
  document.body.classList.toggle('dark', dark);
  $('#theme').setAttribute('aria-pressed', dark);
}
theme(load('dark', false));
$('#theme').onclick = () => {
  const dark = !document.body.classList.contains('dark');
  theme(dark);
  store('dark', dark);
};
function menu(open) {
  $('#nav').classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded', open);
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
function show(html) {
  panel.innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  ($('#query') || $('.close')).focus();
}
$('.close').onclick = () => modal.close();
modal.onclick = e => { if (e.target === modal) modal.close(); };
function results() {
  const query = $('#query');
  const ids = query ? stories.map((s,i) => i).filter(i => matches(stories[i],query.value)) : [...saved];
  $('#results').innerHTML = ids.map(i => {
    const [image,topic,title] = stories[i];
    return `<div class="row"><button class="read" data-open="${i}"><span class="photo" style="background-image:url(./_assets/${image}.jpg)"></span><span class="copy"><em>${topic}</em><strong>${title}</strong></span></button></div>`;
  }).join('') || (query ? '<p>No matches. Try “kitchen” or “travel”.</p>' : '<p>Your reading list is empty. Select a bookmark on a story to keep it here.</p>');
}
function library(search) {
  show(`<h2 id="modalTitle">${search ? 'Search stories' : 'Saved stories'}</h2>${search ? '<input id="query" type="search" aria-label="Search stories" placeholder="Search by topic or keyword">' : ''}<div id="results" aria-live="polite"></div>`);
  if (search) $('#query').oninput = results;
  results();
}
$('#search').onclick = () => library(true);
$('#saved').onclick = () => library(false);
document.addEventListener('click', e => {
  if (!e.target.closest('#menu')) menu(false);
  const pin = e.target.closest('[data-save]');
  if (pin) {
    const i = +pin.dataset.save;
    if (saved.has(i)) saved.delete(i);
    else saved.add(i);
    store('saved', [...saved]);
    sync();
  }
  const link = e.target.closest('[data-open]');
  if (!link) return;
  const i = +link.dataset.open;
  const [image,topic,title,intro,body] = stories[i];
  show(`<em>${topic}</em><h2 id="modalTitle">${title}</h2><span class="photo" style="background-image:url(./_assets/${image}.jpg)"></span><p>${intro}</p><p>${body}</p><button class="action" data-save="${i}">Save story</button>`);
  sync();
});
if ($('.library')) {
  const field = $('.library input');
  const filters = all('.filters button');
  function filter(index) {
    filters.forEach((b,i) => b.setAttribute('aria-pressed', index === i));
    let count = 0;
    all('.catalog article').forEach(row => {
      row.hidden = (index > 0 && row.dataset.topic !== topics[index-1]) || !matches(stories[row.dataset.id], field.value);
      if (!row.hidden) count++;
    });
    $('#count').textContent = count ? count + (count === 1 ? ' story' : ' stories') : 'No matches. Try another topic or keyword.';
  }
  filters.forEach((button,i) => button.onclick = () => filter(i));
  field.oninput = () => filter(filters.indexOf($('.filters [aria-pressed=true]')));
  const topic = new URLSearchParams(location.search).get('topic');
  filter(topic !== null && topics[topic] ? Number(topic)+1 : 0);
}
const tabs = all('[role=tab]');
if (tabs.length) {
  const routines = [
    ['Open the curtains','Walk around the block','Write down one priority'],
    ['Make a cup of tea','Read a chapter','Water the plants'],
    ['Put the kitchen to bed','Take a slow stroll','Write a journal entry']
  ];
  const slider = $('#minutes');
  function plan(i) {
    tabs.forEach((tab,j) => {
      tab.setAttribute('aria-selected', i === j);
      tab.tabIndex = i === j ? 0 : -1;
    });
    $('#routine').setAttribute('aria-labelledby',tabs[i].id);
    $('#scene').src = './_assets/' + tabs[i].textContent.toLowerCase() + '.svg';
    const total = +slider.value;
    const start = Math.round(total * .2);
    const middle = Math.round(total * .5);
    const minutes = [start,middle,total-start-middle];
    $('output').textContent = total + ' minutes';
    $('#schedule').innerHTML = routines[i].map((activity,j) => `<div>${activity}<b>${minutes[j]} min</b></div>`).join('');
    slider.oninput = () => plan(i);
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => plan(i);
    tab.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? 2 : (i + (e.key === 'ArrowLeft' ? 2 : 1)) % 3;
      plan(next);
      tabs[next].focus();
    };
  });
  plan(0);
}
all('details').forEach(item => item.ontoggle = () => {
  if (item.open) all('details').forEach(other => { if (other !== item) other.open = false; });
});
