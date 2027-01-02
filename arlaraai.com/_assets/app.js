const stories = [["Hogar", "Cómo transformar tu sala con luz natural sin cambiar los muebles", "Mira la sala a tres horas distintas. Fíjate en dónde cae el sol al desayuno, qué pared recibe el reflejo del mediodía y qué asiento queda a oscuras por la tarde. Una foto desde la puerta en cada momento ayuda a comparar.", "Gira el sillón de lectura un cuarto de vuelta hacia la ventana. Recoge las cortinas fuera del marco y cambia de lugar la lámpara alta si tapa el vidrio. Antes de comprar un espejo, prueba una sábana clara sobre el sofá y observa cuánto cambia la luz."],
  ["Cocina", "Una ensalada de verano que se mantiene fresca hasta la hora del almuerzo", "Seca bien las hojas y guárdalas aparte. En el fondo de un recipiente coloca dos cucharadas de aceite de oliva, una de limón y una pizca de sal. Agita y añade media taza de garbanzos cocidos.", "Suma pepino en cubos y zanahoria rallada. Mantén todo refrigerado. Al servir, vuelca los garbanzos sobre las hojas y termina con semillas tostadas para darle textura."],
  ["Viajes", "Escapada a la montaña en dos días con una sola mochila", "Elige un pueblo como base y marca en el mapa un paseo corto y una ruta de día. Comprueba los horarios de regreso antes de reservar alojamiento. Deja libre la primera tarde para recorrer la plaza y ubicar el transporte.", "Empaca por capas y separa una muda seca. Guarda el mapa sin conexión, consulta el clima local y acuerda una hora de vuelta con tu grupo antes de salir."],
  ["Bienestar", "Diez minutos de pausa para empezar el día lejos de las pantallas", "Deja el celular cargando fuera del dormitorio y prepara una silla junto a la ventana. Durante los dos primeros minutos observa el movimiento de la calle sin abrir mensajes.", "Dedica cinco minutos a moverte a tu ritmo. En los tres restantes anota en papel una tarea importante y algo que te gustaría hacer por gusto. Guarda la hoja junto a las llaves."],
  ["Cocina", "Café en casa ¿qué cambia cuando ajustas la molienda?", "Para comparar dos tazas de café filtrado, usa el mismo grano, la misma cantidad de agua y el mismo filtro. Muele una parte un poco más fina y cronometra cada preparación.", "Prueba ambas cuando se hayan enfriado un poco. Si notas un final seco y amargo, ensaya una molienda más gruesa. Anota el ajuste junto al nombre del grano."],
  ["Hogar", "Plantas para un balcón pequeño que solo recibe sol por la mañana", "Dibuja el contorno del balcón y marca la sombra que proyecta la baranda. Reserva la zona de luz suave para una peperomia y prueba con perejil en el borde más luminoso.", "Usa macetas con drenaje, siempre dentro de la baranda. Agrupa las que necesitan riegos parecidos y comprueba la humedad del sustrato antes de volver a regar."],
  ["Cocina", "Cómo organizar el menú de la semana en una sola visita al mercado", "Revisa primero el cajón de verduras. Apunta lo que debes usar pronto y arma la primera cena a partir de esos ingredientes. Elige dos bases versátiles, como quinua y lentejas.", "Compra verduras que puedas servir crudas o al horno. Un pimiento asado puede acompañar la quinua el lunes y convertirse en salsa con limón y aceite el martes."],
  ["Viajes", "Una noche bajo las estrellas a pocas horas de la ciudad", "Busca un alojamiento con vista despejada y pregunta si apagan las luces exteriores por la noche. Consulta la fase lunar y el pronóstico de nubes para elegir la fecha.", "Llega de día para reconocer el terreno. Lleva abrigo, una manta y una linterna de luz roja. Deja que tus ojos se adapten a la oscuridad antes de intentar reconocer constelaciones."],
  ["Trabajo", "Un escritorio más cómodo para los días de trabajo en casa", "Prueba a colocar la pantalla de lado respecto a la ventana. Apágala un momento y mira si refleja alguna lámpara. Cambia el ángulo hasta que el reflejo desaparezca.", "Despeja el espacio bajo la mesa y acerca lo que uses a diario. Al terminar, guarda cables y cuadernos en una bandeja que puedas retirar de una sola vez."],
  ["Viajes", "Paseos junto al agua para disfrutar el camino sin mirar el reloj", "Busca un tramo público junto al lago con dos accesos. Marca una parada intermedia con sombra y confirma si hay transporte de vuelta desde el segundo acceso.", "Lleva un almuerzo sencillo y agua. Si el regreso depende de un único bus, empieza por el extremo más lejano y camina hacia el lugar donde te hospedas."],
  ["Bienestar", "El placer de volver a dibujar sin preocuparse por el resultado", "Escoge un objeto cotidiano, como una taza. Sigue con la mirada el borde mientras trazas una línea continua en papel. Durante un minuto evita mirar el dibujo.", "Haz un segundo intento usando solo sombras. Guarda ambas hojas con la fecha y repite el ejercicio el próximo domingo con otro objeto de la cocina."],
  ["Trabajo", "Cómo hacer una pausa de café cuando tu agenda está llena", "Busca un espacio de quince minutos entre reuniones y resérvalo en tu calendario. Antes de levantarte, escribe la siguiente acción que te espera al volver.", "Aléjate del escritorio y prepara tu bebida sin revisar la bandeja de entrada. Si coincides con alguien, prueba a conversar de algo ajeno al trabajo."]];
const one = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const date = new Date();
one('time').textContent = date.toLocaleDateString('es-PE', {weekday:'long',day:'numeric',month:'long',timeZone:'America/Lima'});
let saved = [];
try {
  const values = JSON.parse(localStorage.getItem('arlara') || '[]');
  if (Array.isArray(values)) saved = stories.map((_,i)=>i).filter(i=>values.includes(i));
} catch {}
function openDialog(id) {
  const previous = one('dialog[open]');
  if (previous) previous.close();
  const dialog = document.getElementById(id);
  dialog.showModal();
  dialog.scrollTop = 0;
}
function item(i) {
  const [category,title] = stories[i];
  return '<article><a data-id="'+i+'" href="explore.html?nota='+i+'"><img alt="" src="./_assets/foto-'+i+'.svg"><div><small>'+category+'</small><h3>'+title+'</h3></div></a></article>';
}
function read(i) {
  const [category,title,first,last] = stories[i];
  one('#story>div').innerHTML = '<small>'+category+'</small><h2>'+title+'</h2><img alt="" src="./_assets/foto-'+i+'.svg"><p>'+first+'</p><p>'+last+'</p><button class="save"></button><span role="status"></span>';
  const button = one('.save');
  function label() {
    button.textContent = saved.includes(i) ? 'Quitar de guardados' : 'Guardar';
  }
  label();
  button.onclick = () => {
    saved = saved.includes(i) ? saved.filter(id=>id!==i) : [i,...saved];
    try { localStorage.setItem('arlara',JSON.stringify(saved)); }
    catch { one('#story span').textContent = ' Solo disponible mientras esta página siga abierta.'; }
    label();
  };
  openDialog('story');
}
const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const search = one('#search input');
function results() {
  const query = normalize(search.value.trim()).split(/\s+/);
  const hits = stories.map((_,i)=>i).filter(i=>query.every(q=>normalize(stories[i].join(' ')).includes(q)));
  one('#search p').textContent = hits.length ? hits.length+' resultado'+(hits.length===1?'':'s') : 'Sin resultados. Prueba otro término.';
  one('#search .list').innerHTML = hits.map(item).join('');
}
search.oninput = results;
document.addEventListener('click', e => {
  const target = e.target.closest('button,a,dialog');
  if (!target) return;
  if (target.matches('.close') || (target.matches('dialog') && e.target===target && (e.clientX<target.getBoundingClientRect().left || e.clientX>target.getBoundingClientRect().right || e.clientY<target.getBoundingClientRect().top || e.clientY>target.getBoundingClientRect().bottom))) target.closest('dialog').close();
  if (target.dataset.open) {
    if (target.dataset.open==='search') results();
    if (target.dataset.open==='saved') {
      one('#saved p').textContent = saved.length ? 'Tu lista de lectura' : 'Abre una nota y pulsa Guardar para añadirla aquí.';
      one('#saved .list').innerHTML = saved.map(item).join('');
    }
    openDialog(target.dataset.open);
  }
  if (target.dataset.id && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    read(Number(target.dataset.id));
  }
});
if (one('.catalog')) {
  const category = params.get('tema');
  const current = all('.filters a').find(a=>a.textContent===category) || one('.filters a');
  current.setAttribute('aria-current','page');
  if (current!==one('.filters a')) {
    one('h1').textContent = category;
    all('.catalog article').forEach(article=>article.hidden=article.querySelector('small').textContent!==category);
  }
  const id = params.get('nota');
  if (/^\d+$/.test(id) && stories[Number(id)]) read(Number(id));
}
if (one('.hero')) {
  const slides = all('[data-slide]');
  let index = 0;
  all('.controls button').forEach((b,j)=>b.onclick=()=>{
    index = j<slides.length ? j : (index+(j===slides.length?-1:1)+slides.length)%slides.length;
    slides.forEach((s,k)=>s.setAttribute('aria-pressed',String(index===k)));
    const id = slides[index].dataset.slide;
    const a = one('.hero a');
    a.dataset.id = id;
    a.href = 'explore.html?nota='+id;
    a.querySelector('img').src = './_assets/foto-'+id+'.svg';
    a.querySelector('small').textContent = stories[id][0];
    a.querySelector('h1').textContent = stories[id][1];
  });
  const plans = [
    ['manana',one('#plan h3').textContent,one('#plan p').textContent],
    ['tarde','Un paseo por Barranco','Recorre las galerías del barrio, comparte un postre y baja al mirador antes de que caiga el sol.'],
    ['noche','Cena en la terraza','Reúne a tus amigos, preparen pizzas con verduras del mercado y elijan una película para cerrar la noche.']
  ];
  const tabs = all('[role=tab]');
  tabs.forEach((tab,i)=>{
    tab.tabIndex = i ? -1 : 0;
    tab.onclick = ()=>{
      tabs.forEach(t=>{ t.tabIndex = t===tab ? 0 : -1; t.setAttribute('aria-selected',String(t===tab)); });
      one('#plan').setAttribute('aria-labelledby',tab.id);
      one('#plan img').src = './_assets/'+plans[i][0]+'.svg';
      one('#plan h3').textContent = plans[i][1];
      one('#plan p').textContent = plans[i][2];
    };
    tab.onkeydown = e=>{
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const next = tabs[({Home:0,End:2,ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3})[e.key]];
      next.focus();
      next.click();
    };
  });
  const form = one('form');
  form.onsubmit = e=>e.preventDefault();
  form.oninput = ()=>{
    const [n,food,ride] = all('form input').map(x=>x.valueAsNumber);
    const total = n*food+ride;
    const money = value=>value.toLocaleString('es-PE',{style:'currency',currency:'PEN'});
    one('output').value = form.checkValidity() && Number.isFinite(total) ? 'Total '+money(total)+' · '+money(total/n)+' por persona' : 'Revisa las cantidades ingresadas.';
  };
  form.oninput();
  all('details').forEach(d=>d.ontoggle=()=>{
    if (d.open) all('details').filter(other=>other!==d).forEach(other=>other.open=false);
  });
}
