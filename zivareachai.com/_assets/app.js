const steps = ['ضع كوبًا بجانب غلاية الشاي قبل النوم. في الصباح، املأه واشرب على مهل بينما تنتظر غليان الماء. أعده إلى مكانه ليذكّرك غدًا.', 'قف بجوار كرسي ثابت وأرخِ كتفيك. ارفع يديك ببطء ثم أنزلهما. كرر الحركة في نطاق مريح، واختم بتحريك الكتفين في دوائر صغيرة.', 'افتح دفترك وأكمل الجملة «اليوم أريد أن أفسح وقتًا لـ…». اختر شيئًا واحدًا وحدد له موعدًا، ولو كان مكالمة قصيرة بعد الغداء.', 'حضّر طبقًا مما لديك واجلس إلى طاولة بعيدة عن شاشة الهاتف. انتبه إلى نكهة أول لقمة. اترك آخر دقيقتين لجمع الأطباق ومسح الطاولة.', 'اختر طريقًا مألوفًا يبدأ من باب البيت أو المكتب. امشِ خمس دقائق ثم عد من الطريق نفسه. لاحظ لونًا أو صوتًا لم تنتبه إليه من قبل.', 'خذ استراحة بين مهمتين. ضع قدميك على الأرض واترك الهواء يدخل ويخرج بإيقاعك المعتاد. كلما شرد ذهنك، عد إلى ملاحظة حركة النفس.', 'ابدأ بمساحة في حجم دفتر. أعد الأقلام إلى مكانها، وضع الأوراق التي تحتاج قرارًا في ملف واحد. اترك أمامك أدوات المهمة التالية فقط.', 'انظر إلى أوراق نبتة واحدة وتفقّد رطوبة تربتها قبل سقيها بحسب حاجتها. امسح الغبار عن ورقة عريضة بقطعة قماش ناعمة.', 'اختر كتابًا تستمتع به وضع علامة عند بداية الفصل. اقرأ حتى ينتهي وقتك ثم دوّن فكرة واحدة على ورقة صغيرة واستخدمها علامة للغد.', 'استرجع لحظة صغيرة جعلت يومك ألطف. صف ما حدث ومن كان معك ولماذا تود تذكّر هذه اللحظة. يكفي سطر واحد بتاريخ اليوم.', 'راجع أول موعد لك غدًا. ضع المفاتيح والحقيبة وما تحتاجه قرب الباب، واختر ملابسك. اكتب أي مهمة متبقية كي لا تظل تتذكرها طوال الليل.', 'اشحن هاتفك بعيدًا عن مقعدك واضبط منبّهًا عند الحاجة. اختر نشاطًا يدويًا بسيطًا مثل طي الملابس أو الرسم، واترك الإشعارات إلى أن تنتهي.'];
const get = selector => document.querySelector(selector);
const theme = get('#theme');
function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
}
try { setTheme(localStorage.getItem('ziva-theme') === 'night'); } catch {}
theme.onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  setTheme(dark);
  try { localStorage.setItem('ziva-theme', dark ? 'night' : 'day'); } catch {}
};
const menu = get('#menu');
const links = get('#links');
function toggleMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(!links.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

if (get('#library')) {
  const search = get('input[type=search]');
  const cards = [...document.querySelectorAll('.habit')];
  const tabs = [...document.querySelectorAll('[role=tab]')];
  const tags = ['شرب الماء','رياضة تمارين','تخطيط','طعام إفطار','مشي المشي','استرخاء','تنظيف','زرع النباتات','القراءة كتب','كتابة','تنظيم','هاتف نوم'];
  const normalize = value => value.replace(/[أإآ]/g,'ا').replace(/[ً-ْـ]/g,'').trim();
  let active = 0;
  function filter() {
    let count = 0;
    const words = normalize(search.value).split(/\s+/);
    cards.forEach((card,i) => {
      const match = normalize(card.innerText || card.textContent) + ' ' + normalize(tags[i]);
      const show = (!active || active === Number(card.dataset.time)) && words.every(w => match.includes(w));
      card.hidden = !show;
      if (show) count++;
    });
    get('[role=status]').textContent = count + (count >= 3 && count <= 10 ? ' عادات' : ' عادة');
    get('#empty').hidden = count > 0;
  }
  function select(index) {
    active = index;
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected', String(index === i));
      tab.tabIndex = index === i ? 0 : -1;
    });
    get('#scene').src = './_assets/view' + index + '.svg';
    get('#panel').setAttribute('aria-labelledby', tabs[index].id);
    filter();
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => select(i);
    tab.onkeydown = event => {
      const next = {ArrowLeft:(i+1)%4, ArrowRight:(i+3)%4, Home:0, End:3}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs[next].focus();
    };
  });
  search.oninput = filter;
  get('#empty button').onclick = () => {
    search.value = '';
    select(0);
    search.focus();
  };
  filter();

  const modal = get('dialog');
  const link = get('dialog a');
  cards.forEach((card,i) => {
    card.onclick = () => {
      get('#title').textContent = card.querySelector('span').textContent + ' · ' + card.querySelector('small').textContent;
      get('dialog p').textContent = steps[i];
      link.href = 'explore.html#habit' + i;
      get('dialog output').textContent = '';
      modal.showModal();
    };
  });
  get('#copy').onclick = async () => {
    const feedback = get('dialog output');
    try {
      await navigator.clipboard.writeText(link.href);
      feedback.textContent = 'تم نسخ الرابط';
    } catch {
      feedback.textContent = link.href;
    }
  };
  const sliders = [...document.querySelectorAll('input[type=range]')];
  function estimate() {
    sliders.forEach(input => input.previousElementSibling.textContent = input.value);
    const total = sliders[0].value * sliders[1].value;
    get('#result').textContent = total + ' دقيقة أسبوعيًا · ' + total*4 + ' دقيقة في أربعة أسابيع';
  }
  sliders.forEach(input => input.oninput = estimate);
  estimate();
  document.querySelectorAll('details').forEach(item => {
    item.ontoggle = () => {
      if (item.open) document.querySelectorAll('details[open]').forEach(other => {
        if (item !== other) other.open = false;
      });
    };
  });
}
