const $ = s => document.querySelector(s);
const dialog = $('dialog');
$('#help').onclick = () => dialog.showModal();
$('#Close').onclick = () => dialog.close();
const canvas = $('canvas');
if (canvas) setup();

function setup(){
  // Each position is column * 10 + row. Routes list the winning turns in order.
  const boards = [
    [3,102,[23,20,60,62],[62],[42,81],[84]],
    [1,100,[31,34,74,70],[34,70],[51,82],[12,53]],
    [4,103,[14,11,51,54,84,83],[11,54,84],[32,71,63],[40,92]],
    [2,104,[22,20,90,93,43,44],[22,90,93],[51,72,14],[32,81]],
    [0,103,[20,24,64,62,32,31,81,83],[24,64,32,81],[43,70,92],[13,50,73]],
    [3,104,[13,10,80,82,42,41,21,24],[10,82,42,21,24],[33,51,73],[63,91]]
  ];
  const ctx=canvas.getContext('2d'), studio=$('#studio');
  const tabs=[...document.querySelectorAll('.tabs button')];
  let index,source,target,tiles,blocks,history,selected,won,vertical,unit,spread,left,top;
  const x=p=>Math.floor(p/10), y=p=>p%10;
  const pad=n=>String(n).padStart(2,'0');
  function load(n){
    index=n;
    const [s,t,path,flips,walls,extras]=boards[n];
    source=s; target=t; blocks=walls; history=[]; selected=0;
    const route=[s,...path,t];
    tiles=path.map((p,i)=>({p,back:((route[i+2]>p)===(p>route[i]))!==flips.includes(p)}))
      .concat(extras.map(p=>({p,back:p%2===1})));
    tabs.forEach((b,i)=>b.setAttribute('aria-pressed',Math.floor(n/2)===i));
    document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.level===n));
    $('#level').textContent=pad(n+1);
    update();
  }
  function trace(){
    let a=x(source),b=y(source),dx=1,dy=0;
    const points=[[a,b]], seen=new Set();
    while(true){
      a+=dx; b+=dy;
      if(a<0||a>10||b<0||b>4){points.push([a,b]);break;}
      const p=a*10+b, tile=tiles.find(m=>m.p===p);
      if(tile||p===target||blocks.includes(p)||p===source) points.push([a,b]);
      if(p===target||blocks.includes(p)||p===source||seen.has(p+':'+dx+':'+dy))break;
      seen.add(p+':'+dx+':'+dy);
      if(tile) [dx,dy]=tile.back?[dy,dx]:[-dy,-dx];
    }
    return points;
  }
  function update(){
    const last=trace().at(-1);
    won=last[0]===x(target)&&last[1]===y(target);
    $('#moves').textContent=pad(history.length);
    $('#Undo').disabled=!history.length;
    $('.win').hidden=!won;
    $('.win p').textContent='Level '+pad(index+1)+' solved in '+history.length+(history.length===1?' move':' moves');
    $('.win button').textContent=index===5?'Back to level 01 →':'Next level →';
    $('#feedback').textContent=won?'Target lit!':('Mirror '+(selected+1)+' of '+tiles.length+', '+(tiles[selected].back?'backslash':'slash'));
    draw();
  }
  function turn(i){
    if(won)return;
    selected=i; history.push(i); tiles[i].back=!tiles[i].back; update();
  }
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight,r=Math.min(devicePixelRatio||1,3);
    if(!w||!h)return;
    canvas.width=w*r; canvas.height=h*r; ctx.scale(r,r);
    vertical=h>w;
    unit=Math.min((vertical?h:w)/11.5,(vertical?w:h)/5.35);
    spread=vertical?Math.min(1.48,w/(5.35*unit)):1;
    left=(w-(vertical?4*spread:10)*unit)/2; top=(h-(vertical?10:4)*unit)/2;
    ctx.translate(left,top);ctx.scale(unit,unit);
    if(vertical)ctx.transform(0,1,1,0,0,0);
    const fill=c=>ctx.fillStyle=c;
    function dot(radius,c){fill(c);ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();}
    function box(w,h,radius,c,offset=0){fill(c);ctx.beginPath();ctx.roundRect(-w/2,-h/2+offset,w,h,radius);ctx.fill();}
    function at(p,fn){ctx.save();ctx.translate(x(p),y(p)*spread);fn();ctx.restore();}
    function gradient(...colors){
      const g=ctx.createLinearGradient(0,-.4,0,.4);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
    }
    ctx.save();ctx.scale(1,spread);
    for(let i=-16;i<=26;i++)for(let j=-12;j<=20;j++){
      ctx.save();ctx.translate(i/2,j/2);dot((i%2 || j%2) ? .011 : .018,'#505869');ctx.restore();
    }
    ctx.restore();
    for(const {p} of tiles)at(p,()=>{
      box(.81,.81,.18,'#090d16',.045);box(.81,.81,.18,gradient('#657084','#343d50'));
      box(.78,.78,.17,gradient('#384255','#212937'));
      dot(.235,'#19202d');
    });
    const path=trace();
    ctx.save();ctx.beginPath();path.forEach(([a,b])=>ctx.lineTo(a,b*spread));
    ctx.lineJoin='round';ctx.shadowColor='#ff4900';
    for(const [size,color,blur] of [[.15,'#ff440033',.28],[.066,'#ff5000',.14],[.032,'#ffb251',.06],[.016,'#fffada',0]]){
      ctx.shadowBlur=unit*r*blur;ctx.lineWidth=size;ctx.strokeStyle=color;ctx.stroke();
    }
    ctx.restore();
    for(const p of blocks)at(p,()=>{
      box(.75,.75,.13,'#0e121c',.04);box(.75,.75,.13,'#434b5b');box(.72,.72,.12,'#252b38');
      ctx.clip();ctx.rotate(.7);fill('#353d4c');for(let i=-4;i<=4;i++)ctx.fillRect(i*.15,-.6,.062,1.2);
    });
    tiles.forEach(({p,back},i)=>at(p,()=>{
      if(canvas.matches(':focus-visible')&&selected===i){ctx.strokeStyle='#ffae6d';ctx.lineWidth=.025;ctx.beginPath();ctx.roundRect(-.46,-.46,.92,.92,.19);ctx.stroke();}
      ctx.rotate(back?Math.PI/4:-Math.PI/4);
      box(.87,.158,.055,'#101722',.031);box(.86,.14,.05,'#89b2da');box(.86,.099,.042,'#e1f4ff',-.021);box(.81,.035,.017,'white',-.05);
    }));
    at(source,()=>{
      ctx.shadowColor='#ff5100';ctx.shadowBlur=.27*unit*r;dot(.31,'#ff6727');ctx.shadowBlur=0;
      dot(.235,'#ff903c');dot(.165,'#fff8dd');
    });
    at(target,()=>{
      ctx.shadowColor='#ff5200';ctx.shadowBlur=.16*unit*r;dot(.36,'#ff6728');ctx.shadowBlur=0;
      dot(.302,'#211e25');dot(.217,'#ff6728');dot(.17,won?'white':'#211e25');dot(.073,'#ff8138');
    });
  }
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect(),a=(e.clientX-rect.left-left)/unit,b=(e.clientY-rect.top-top)/unit;
    const i=tiles.findIndex(({p})=>Math.abs(x(p)-(vertical?b:a))<.5&&Math.abs(y(p)-(vertical?a/spread:b))<.5);
    if(i>=0)turn(i);
  };
  canvas.onkeydown=e=>{
    if(e.key.startsWith('Arrow')){
      e.preventDefault();selected=(selected+(/Left|Up/.test(e.key)?-1:1)+tiles.length)%tiles.length;update();
    }else if([' ','Enter'].includes(e.key)){e.preventDefault();turn(selected);}
  };
  canvas.onfocus=canvas.onblur=draw;
  $('#Undo').onclick=()=>{if(history.length){selected=history.pop();tiles[selected].back=!tiles[selected].back;update();}};
  $('#Reset').onclick=()=>load(index);
  function expand(){
    const active=studio.classList.toggle('expanded');
    document.body.classList.toggle('locked',active);
    $('#Expand').title=active?'Collapse':'Expand';
    $('#Expand').setAttribute('aria-label',$('#Expand').title);
    draw();
  }
  $('#Expand').onclick=expand;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&studio.classList.contains('expanded'))expand();});
  $('.win button').onclick=()=>{load((index+1)%6);canvas.focus({preventScroll:true});};
  tabs.forEach((b,i)=>b.onclick=()=>load(i*2));
  document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{
    load(+b.dataset.level);studio.scrollIntoView({block:'start'});canvas.focus({preventScroll:true});
  });
  load(0);new ResizeObserver(draw).observe(canvas);
}
