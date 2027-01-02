'use strict';
// Each pair of digits gives a column and row along the intended route.
const layouts = [
 ['03 23 21 51 53 73 70',[5]],
 ['01 31 33 63 61 81',[2,4]],
 ['02 22 20 60 64 34 32 42',[3,5]],
 ['04 24 21 71 73 43 40',[1,3,5]],
 ['01 21 23 53 50 70 74 34',[2,4,6]],
 ['03 33 30 60 62 12 14 84',[3,4,5,6]],
 ['02 62 60 20 24 74 71 41 43',[2,3,5,7]],
 ['01 71 74 34 30 60 63 13 12 82',[1,3,5,7,8]],
 ['03 73 70 40 44 14 11 61 62 22 20',[2,3,4,6,8,9]]
];
function puzzle(index) {
 const [route,flips]=layouts[index];
 const points=route.split(' ').map(pair=>({x:+pair[0],y:+pair[1]}));
 const mirrors=points.slice(1,-1).map((p,i)=>{
   const a=points[i],b=points[i+2];
   const angle=Math.sign((b.x-a.x)*(b.y-a.y));
   return {...p,angle,dir:flips.includes(i+1)?-angle:angle};
 });
 return {source:points[0],goal:points.at(-1),mirrors};
}
function trace({source,goal,mirrors}) {
 let {x,y}=source,dx=1,dy=0;
 const path=[source],hits=[];
 for(let step=0;step<180;step++){
   x+=dx;y+=dy;
   if(x===goal.x&&y===goal.y)return {path:[...path,goal],hits,won:true};
   if(x<0||x>8||y<0||y>4)return {path:[...path,{x:x-dx*.55,y:y-dy*.55}],hits,won:false};
   const m=mirrors.find(v=>v.x===x&&v.y===y);
   if(m){
     hits.push(m);path.push(m);
     [dx,dy]=[dy*m.dir,dx*m.dir];
   }
 }
 return {path,hits,won:false};
}

const $=id=>document.getElementById(id);
const all=s=>[...document.querySelectorAll(s)];
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',document.querySelector('nav').classList.toggle('open'));
let scores={};
try{scores=JSON.parse(localStorage.getItem('aikol-best'))||{}}catch{}
function progress(){
 $('solved').textContent=layouts.filter((_,i)=>scores[i]).length+' / 9';
}
progress();
if($('studio')) start();
function start(){
 const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
 const cards=all('.card'),tiers=all('[data-tier]');
 let level,game,ray,moves,selection,hint,sound=true,audio;
 function tone(freq){
   if(!sound||!window.AudioContext)return;
   try{
     audio??=new AudioContext();
     const wave=audio.createOscillator(),gain=audio.createGain();
     wave.frequency.value=freq;gain.gain.value=.055;
     gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.28);
     wave.connect(gain).connect(audio.destination);wave.start();wave.stop(audio.currentTime+.3);
   }catch{}
 }
 function load(i){
   level=(i+9)%9;game=puzzle(level);moves=0;hint=null;selection=-1;
   $('level').textContent='Level 0'+(level+1);
   $('name').textContent=cards[level].querySelector('span').lastChild.textContent;
   tiers.forEach((b,j)=>b.setAttribute('aria-pressed',j===Math.floor(level/3)));
   $('tip').textContent=matchMedia('(pointer:coarse)').matches?'Tap a mirror to rotate it':'Click a mirror to rotate it';
   refresh();
 }
 function refresh(){
   ray=trace(game);
   $('moves').textContent=moves;
   $('win').hidden=!ray.won;
   $('hint').disabled=ray.won;
   if(ray.won){
     scores[level]=Math.min(moves,scores[level]||Infinity);
     try{localStorage.setItem('aikol-best',JSON.stringify(scores))}catch{}
     progress();
     $('result').textContent=$('name').textContent+' · '+moves+(moves===1?' move':' moves');
     $('next').textContent=level===8?'Back to level 01':'Next level';
     $('next').focus({preventScroll:true});
     $('tip').textContent='Circuit complete';
   }
   $('best').textContent=scores[level]||'—';
   cards.forEach((b,i)=>{
     b.hidden=document.body.classList.contains('index')&&Math.floor(i/3)!==Math.floor(level/3);
     b.setAttribute('aria-pressed',level===i);
     b.querySelector('small').textContent='Level 0'+(i+1)+' · '+tiers[Math.floor(i/3)].textContent+(scores[i]?' ✓ Solved':'');
   });
   all('.track i').forEach((el,i)=>el.className=i===level?'active':scores[i]?'done':'');
   draw();
 }
 function rotate(m){
   if(!m||ray.won)return;
   m.dir*=-1;moves++;hint=null;
   $('tip').textContent='Guide the beam into the purple ring';
   refresh();tone(ray.won?880:m.dir>0?440:520);
 }
 function mirrorAt(e){
   const r=canvas.getBoundingClientRect();
   return game.mirrors.find(m=>Math.hypot((e.clientX-r.left)*900/r.width-m.x*100-50,(e.clientY-r.top)*500/r.height-m.y*100-50)<49);
 }
 canvas.onpointermove=e=>canvas.style.cursor=mirrorAt(e)?'pointer':'default';
 canvas.onclick=e=>{selection=-1;rotate(mirrorAt(e))};
 canvas.onfocus=()=>{selection=0;draw()};
 canvas.onblur=()=>{selection=-1;draw()};
 canvas.onkeydown=e=>{
   const n=game.mirrors.length;
   if(e.key.startsWith('Arrow')){
     e.preventDefault();selection=(selection+(/Left|Up/.test(e.key)?-1:1)+n)%n;draw();
   }else if([' ','Enter'].includes(e.key)){e.preventDefault();rotate(game.mirrors[Math.max(0,selection)])}
 };
 $('hint').onclick=()=>{
   hint=ray.hits.find(m=>m.angle!==m.dir);
   $('tip').textContent='Turn the highlighted mirror';draw();
 };
 $('reset').onclick=()=>load(level);
 $('left').onclick=()=>load(level-1);
 $('next').onclick=$('right').onclick=()=>load(level+1);
 tiers.forEach((b,i)=>b.onclick=()=>load(i*3));
 cards.forEach((b,i)=>b.onclick=()=>{load(i);$('studio').scrollIntoView({block:'start'})});
 $('sound').setAttribute('aria-pressed',true);
 $('sound').onclick=()=>{
   sound=!sound;$('sound').setAttribute('aria-pressed',sound);
   $('sound').title=sound?'Mute sound':'Enable sound';
   $('sound').setAttribute('aria-label',$('sound').title);tone(660);
 };
 $('full').onclick=()=>{
   const large=$('studio').classList.toggle('expanded');
   $('full').title=large?'Exit full screen':'Full screen';
   $('full').setAttribute('aria-label',$('full').title);
   $('full').setAttribute('aria-pressed',large);
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('studio').classList.contains('expanded'))$('full').click()});
 function draw(){
   const c=ctx;
   c.setTransform(2,0,0,2,0,0);
   const bg=c.createRadialGradient(440,240,10,440,240,530);
   bg.addColorStop(0,'#1b2438');bg.addColorStop(1,'#090d18');
   c.fillStyle=bg;c.fillRect(0,0,900,500);
   function circle(x,y,r,color,width=0){
     c.beginPath();c.arc(x,y,r,0,Math.PI*2);
     if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
     else{c.fillStyle=color;c.fill()}
   }
   function glow(x,y,r,color){
     const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');circle(x,y,r,g);
   }
   function at(p){c.translate(50+100*p.x,50+100*p.y)}
   c.lineCap='round';c.lineJoin='round';
   for(let x=0;x<9;x++)for(let y=0;y<5;y++){
     c.strokeStyle='#ffffff12';c.lineWidth=1;c.strokeRect(100*x,100*y,100,100);
     circle(x*100,y*100,2,'#55617a');
     circle(x*100+50,y*100+50,1.5,'#ffffff25');
   }
   for(let i=1;i<190;i++)circle((i*871.7)%900,(i*i*31.4)%500,i%4*.32,'#bddfff44');
   c.save();at(game.goal);
   glow(0,0,82,'#a13aff99');
   c.shadowColor='#ad47ff';c.shadowBlur=22;
   circle(0,0,32,'#ba74ff',2);circle(0,0,23,'#d7adff',5);circle(0,0,11,'#cc82ff');circle(0,0,6,'#fff');
   for(let j=0;j<4;j++){c.rotate(Math.PI/2);c.fillStyle='#eddcff';c.fillRect(-2,29,4,10)}
   c.restore();
   c.save();c.beginPath();
   ray.path.forEach((p,i)=>c[i?'lineTo':'moveTo'](50+p.x*100,50+p.y*100));
   for(const [w,color,blur] of [[16,'#ff440042',40],[8,'#ff5b00',22],[3,'#fff4bf',7]]){
     c.shadowColor='#ff5a00';c.shadowBlur=blur;c.lineWidth=w;c.strokeStyle=color;c.stroke();
   }
   c.restore();
   c.save();at(game.source);glow(0,0,76,'#ff5800aa');
   c.fillStyle='#ff852e';c.fillRect(16,-12,20,24);
   circle(0,0,30,'#361d19');circle(0,0,29,'#ff812e',4);
   circle(0,0,20,'#ff6811');circle(0,0,12,'#fff4c6');c.restore();
   game.mirrors.forEach((m,i)=>{
     c.save();at(m);
     if(ray.hits.includes(m))glow(0,0,53,'#ff771f88');
     if(hint===m||selection===i)circle(0,0,43,hint===m?'#ffe257':'white',3);
     c.rotate(m.dir*Math.PI/4);
     c.shadowColor='#20ccff';c.shadowBlur=22;
     const gradient=c.createLinearGradient(0,-8,0,8);
     ['#ffffff','#91f7ff','#29bde9','#09639a'].forEach((v,j)=>gradient.addColorStop(j/3,v));
     c.fillStyle=gradient;c.beginPath();c.roundRect(-38,-8,76,16,5);c.fill();
     c.strokeStyle='#b8faff';c.lineWidth=1.6;c.stroke();
     c.shadowBlur=0;c.fillStyle='#e6feff';
     for(const x of [-36,32])c.fillRect(x,-7,4,14);
     c.restore();
   });
 }
 load(0);
}
