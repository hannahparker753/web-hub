const $ = s => document.querySelector(s);
const menu = $('.menu');
menu.onclick = () => menu.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
$('#nav').onclick = () => { if ($('#nav').classList.contains('open')) menu.click(); };
const modal = $('dialog');
document.querySelectorAll('.demo').forEach(button => button.onclick = () => modal.showModal());
$('.close').onclick = () => modal.close();
$('form').onsubmit = event => {
  event.preventDefault();
  const {person,email,company} = Object.fromEntries(new FormData(event.target));
  const body = "I'd like a Delafunnel demo.\nName: "+person+"\nCompany: "+company+"\nReply to: "+email;
  $('form p').textContent = 'Send the draft to complete your request. If no app opens, email hello@delafunnelai.com.';
  location.href = 'mailto:hello@delafunnelai.com?subject=Demo%20request&body='+encodeURIComponent(body);
};
const usd = value => '$'+Math.round(value).toLocaleString('en-US');
function switcher(selector, update) {
  const buttons = document.querySelectorAll(selector+' button');
  buttons.forEach((button,index) => button.onclick = () => {
    buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
    update(index);
  });
}
if ($('#chart')) {
  const samples = [
    [4.82,42,386,18.6,-8.2,12.4,28,41],
    [5.26,38,412,21.3,-6.5,15,32,49],
    [3.48,57,352,9.4,3.8,7.1,21,34],
    [7.62,21,469,26,-11,19,43,61]
  ];
  let channel = 0;
  function render() {
    const days = Number($('select').value);
    const short = days === 14;
    const [roas,cac,ltv,a,b,c,x,y] = samples[channel];
    const values = [(roas+(short ? .37 : 0)).toFixed(2)+'x',usd(cac-(short?3:0)),usd(ltv+(short?14:0))];
    $('#metrics').innerHTML = ['ROAS','CAC','LTV'].map((name,i)=>{
      const change = [a,b,c][i]+(short?2:0);
      return '<div>'+name+'<div><b>'+values[i]+'</b> <small class="'+(i===1 && change>0?'down':'')+'">'+(change>0?'↑':'↓')+' '+Math.abs(change).toFixed(1)+'%</small></div></div>';
    }).join('');
    $('#cohort').textContent = 'Repeat buyers · 31–60d '+x+'%  /  61–90d '+y+'%';
    const trend = [19,26,23,31,34,28,30,43,47,38,41,52,55,50,45,54,67,61,64,76,69,65,73,83,77,80,89,82,86,96];
    const scale = [20,10,8,4][channel];
    const points = Array.from({length:days},(_,i)=>{
      const t = i/(days-1);
      const v = trend[Math.round(t*29)] + (channel||short ? 10*Math.sin(i*1.6+channel)-5:0);
      return [58+t*516,164-1.54*v,v];
    });
    const spendWeights = points.map(([, ,v],i) =>
      (40+v*.78)*(0.48+.23*Math.sin(i*2.7+channel)+.16*Math.sin(i*.68)));
    const spendScale = points.reduce((sum,[,py])=>sum+164-py,0) /
      (parseFloat(values[0])*spendWeights.reduce((a,b)=>a+b,0));
    let grid='', bars='', path='';
    for(let i=0;i<5;i++){
      const y = 164-i*38.5;
      grid+='<text x="38" y="'+(y+4)+'" text-anchor="end">$'+(i?scale*i/4+'k':'0')+'</text><path d="M48 '+y+'H584" stroke="#dee8e9" stroke-dasharray="4 4"/>';
    }
    points.forEach(([px,py,v],i)=>{
      const h = spendWeights[i]*spendScale;
      bars+='<rect x="'+(px-5.5)+'" y="'+(164-h)+'" width="11" height="'+h+'" rx="2" fill="#87e6cc"/>';
      path+=(i?'L':'M')+px+' '+py;
    });
    const dates = (short?[17,20,23,26,30]:[1,6,11,16,21,26,30]).map(day=>'<text x="'+(58+516*(day-(31-days))/(days-1))+'" y="187" text-anchor="middle">Jun '+day+'</text>').join('');
    const [px,py,v] = points.at(-1);
    const end = usd(v*scale*10);
    $('#chart').innerHTML = `<svg viewBox="0 0 600 196" role="img" aria-label="Daily revenue and spend for June, ending at ${end} revenue" fill="#536976" font-size="12">
    <defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#0291a9" stop-opacity=".24"/><stop offset="1" stop-color="#0291a9" stop-opacity=".015"/></linearGradient></defs>
    ${grid}${dates}${bars}<path d="${path}L574 164H58Z" fill="url(#area)"/><path d="${path}" fill="none" stroke="#008ca6" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="${px}" cy="${py}" r="6" stroke="white" stroke-width="2" fill="#008ca6"/></svg>`;
  }
  switcher('.tabs',i=>{channel=i;render();});
  $('select').onchange=render;
  render();
  switcher('.billing',annual=>{
    document.querySelectorAll('[data-price]').forEach(node=>{
      const price = node.dataset.price*(annual ? .8 : 1);
      node.textContent=usd(price);
      node.nextElementSibling.textContent=annual?usd(price*12)+' billed annually':'Billed monthly';
    });
  });
  function calculate(){
    const spend = +$('#budget').value, ratio = +$('#multiple').value;
    $('#money').textContent=usd(spend);
    $('#rate').textContent=ratio.toFixed(1)+'×';
    $('#results').innerHTML='<div>Revenue<b>'+usd(spend*ratio)+'</b></div><div>Marketing ROI<b>'+Math.round(ratio*60-100)+'%</b></div>';
  }
  $('.calc').oninput=calculate;
  calculate();
}
