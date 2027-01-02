'use strict';
// Each two-digit position is column, row. Interior points are turns.
const routes=[
 [4,34,31,61,63,83,80],
 [1,51,54,24,22,92],
 [3,23,20,70,74,44,45],
 [2,72,74,34,31,81,85],
 [4,24,21,71,73,43,45],
 [1,41,44,74,72,22,25],
 [2,32,34,84,81,51,53,93],
 [4,64,61,21,23,83,80],
 [3,73,71,31,34,84,82,92],
 [1,81,84,24,22,62,65],
 [4,34,31,81,83,53,55,95],
 [2,42,40,80,84,24,21,61,65]
];
const step=d=>[Math.sign(Math.trunc(d/10)),Math.sign(d%10)];
function puzzle(id){
 const path=routes[id], mirrors=new Map(), reserved=new Set();
 for(let i=1;i<path.length;i++){
  const prev=path[i-1],p=path[i],d=p-prev;
  const [x,y]=step(d);
  for(let n=prev;n!==p;n+=x*10+y) reserved.add(n);
  if(i<path.length-1){
   const [u,v]=step(path[i+1]-p);
   const answer=x*v+y*u;
   mirrors.set(p,{answer,angle:(id===0?i>=4:(i+id)%4!==0)?-answer:answer});
  }
 }
 reserved.add(path.at(-1));
 const free=Array.from({length:60},(_,i)=>i%6+10*Math.floor(i/6)).filter(n=>!reserved.has(n));
 let seed=127+id;
 function take(){seed=seed*16807%2147483647;return free.splice(seed%free.length,1)[0]}
 for(let j=0;j<Math.floor(id/3);j++) mirrors.set(take(),{angle:j%2?1:-1});
 const blocks=new Set(id?Array.from({length:7},take):[11,22,42,54,70,75,92,15]);
 return {mirrors,blocks,start:path[0],goal:path.at(-1)};
}
function trace({start,goal,mirrors,blocks}){
 let x=0,y=start,u=1,v=0;
 const points=[[x,y]],seen=new Set();
 while(true){
  x+=u;y+=v;
  const p=x*10+y,key=[p,u,v].join();
  if(x<0||x>=10||y<0||y>=6){points.push([x-u*.56,y-v*.56]);break}
  if(blocks.has(p)){points.push([x-u*.39,y-v*.39]);break}
  points.push([x,y]);
  if(p===goal)return {points,won:true};
  if(seen.has(key)||p===start)break;
  seen.add(key);
  if(mirrors.has(p)){
   const a=mirrors.get(p).angle;
   [u,v]=[v*a,u*a];
  }
 }
 return {points,won:false};
}
const $=s=>document.querySelector(s);
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function save(k,v){try{localStorage.setItem(k,v)}catch{}}
function theme(dark){
 document.documentElement.classList.toggle('dark',dark);
 $('#theme').setAttribute('aria-pressed',dark);
 $('#theme span').textContent=dark?'Lichte modus':'Donkere modus';
}
theme(read('theme')==='dark');
$('#theme').onclick=()=>{const d=!document.documentElement.classList.contains('dark');theme(d);save('theme',d?'dark':'light')};
if($('canvas')) setup();
function setup(){
 const c=$('canvas').getContext('2d'),msg=$('#message'),hint=msg.textContent;
 const scores=routes.map((_,i)=>Number(read('laser-'+i))||0);
 let id,game,moves,won;
 const center=n=>[n/10|0,n%10];
 function box(x,y,w,h,r,fill,edge){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(edge){c.lineWidth=1;c.strokeStyle=edge;c.stroke()}
 }
 function circle(x,y,r,fill){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
 }
 function line(points,color,width,glow=0){
  c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));
  c.strokeStyle=color;c.lineWidth=width;c.shadowColor=color;c.shadowBlur=glow;c.stroke();c.shadowBlur=0;
 }
 function draw(points){
  c.setTransform(2,0,0,2,70,70);c.lineCap='round';c.lineJoin='round';
  const bg=c.createRadialGradient(315,175,10,315,175,400);
  bg.addColorStop(0,'#1c2a42');bg.addColorStop(1,'#0a101d');
  c.fillStyle=bg;c.fillRect(-35,-35,700,420);
  for(let x=-35;x<700;x+=70)line([[x,-35],[x,385]],'#304059',.8);
  for(let y=-35;y<385;y+=70)line([[-35,y],[665,y]],'#304059',.8);
  for(let x=35;x<665;x+=70)for(let y=35;y<385;y+=70)circle(x,y,1.65,'#53627a');
  function at(p,fn){const [x,y]=center(p);c.save();c.translate(x*70,y*70);fn();c.restore()}
  game.blocks.forEach(p=>at(p,()=>{
   box(-26,-23,52,52,7,'#060c16');
   const metal=c.createLinearGradient(0,-26,0,26);
   metal.addColorStop(0,'#526079');metal.addColorStop(1,'#293347');
   box(-26,-26,52,50,6,metal,'#617088');
   box(-20,-20,40,38,4,'#303b50','#222c3d');
   for(let x of [-15,15])for(let y of [-15,13])circle(x,y,1.7,'#748197');
   for(let i=-1;i<=1;i++)line([[i*6-4,5],[i*6+4,-7]],'#1b2537',3);
  }));
  const beam=points.map(pair=>pair.map(n=>n*70));
  line(beam,'#ff162c55',13,32);line(beam,'#ff182d',6,18);line(beam,'#fff0e8',2.4);
  at(game.start,()=>{
   box(-29,-20,40,40,6,'#50192b','#ff4356');
   box(8,-13,13,26,3,'#ea2539','#ff8a86');
   c.shadowColor='#ff1328';c.shadowBlur=28;
   circle(-7,0,12,'#ff2035');circle(-7,0,6,'white');
  });
  at(game.goal,()=>{
   c.shadowColor='#ffae00';c.shadowBlur=22;
   circle(0,0,24,'#ffbd30');circle(0,0,21,'#392914');
   circle(0,0,15,'#ffbd30');circle(0,0,12,'#573110');circle(0,0,7,'#fff4ad');
   for(let k=0;k<4;k++){c.rotate(Math.PI/2);line([[19,0],[29,0]],'#ffdd69',3)}
  });
  game.mirrors.forEach(({angle},p)=>at(p,()=>{
   circle(0,0,28,'#0c1829aa');
   c.rotate(angle*Math.PI/4);
   box(-32,-7,64,16,5,'#164d71','#57dfff');
   line([[-27,0],[27,0]],'#14dfff',9,22);
   line([[-27,-1],[27,-1]],'#e3ffff',4);
   for(let x of [-32,26])box(x,-8,6,17,2,'#90deff','#246382');
  }));
 }
 function update(){
  const result=trace(game);won=result.won;draw(result.points);
  if(won){
   scores[id]=Math.min(scores[id]||Infinity,moves);save('laser-'+id,scores[id]);
   $('#win p').textContent='Level '+(id+1)+' voltooid in '+moves+' zetten.';
   $('#win button').textContent=id===11?'Terug naar level 1':'Volgende level →';
  }
  $('#win').hidden=!won;$('#hint').disabled=won;$('#mirrors').inert=won;
  if(won)$('#win button').focus({preventScroll:true});
  $('#moves').textContent=moves;$('#best').textContent=scores[id]||'–';
  $('#level').textContent='Level '+String(id+1).padStart(2,'0');
  const count=scores.filter(Boolean).length;
  $('progress').value=count;$('.progress b').textContent=count+' / 12';
  document.querySelectorAll('[data-id]').forEach(b=>{
   const n=Number(b.dataset.id);
   b.setAttribute('aria-pressed',b.matches('.scene')?Math.floor(id/4)===n/4:n===id);
   if(b.matches('.row')&&scores[n])b.querySelector('i').textContent='✓';
  });
 }
 function start(n){
  id=n;game=puzzle(id);moves=0;msg.textContent=hint;
  $('#mirrors').replaceChildren();
  game.mirrors.forEach((m,p)=>{
   const [x,y]=center(p),button=document.createElement('button');
   button.style.left=x*10+.5+'%';button.style.top=(y+.05)*100/6+'%';
   function label(){button.setAttribute('aria-label','Spiegel kolom '+(x+1)+', rij '+(y+1)+(m.angle===1?', dalend':', stijgend'))}
   label();button.onclick=()=>{
    if(won)return;
    moves++;m.angle*=-1;label();msg.textContent=hint;
    $('.lit')?.classList.remove('lit');update();
   };
   $('#mirrors').append(button);m.button=button;
  });
  update();
 }
 $('#hint').onclick=()=>{
  for(const m of game.mirrors.values())if(m.answer&&m.answer!==m.angle){
   m.button.classList.add('lit');m.button.focus({preventScroll:true});
   msg.textContent='Draai de geel gemarkeerde spiegel een kwartslag.';break;
  }
 };
 $('#reset').onclick=()=>start(id);
 $('#win button').onclick=()=>{start((id+1)%12);$('#mirrors button').focus({preventScroll:true})};
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{
  start(Number(b.dataset.id));$('.studio').scrollIntoView({block:'nearest'});
 });
 const studio=$('.studio');
 function toggle(){
  const full=studio.classList.toggle('full');
  $('#expand').setAttribute('aria-pressed',full);
  document.querySelectorAll('header,footer,aside,main>section,main>.columns').forEach(el=>el.inert=full);
 }
 $('#expand').onclick=toggle;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&studio.classList.contains('full'))toggle()});
 start(0);
}
