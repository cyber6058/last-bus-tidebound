(() => {
'use strict';
const $ = q=>document.querySelector(q), c=$('#roads').getContext('2d'), menu=$('dialog');
const {start,levels,options,move,hint}=window.Lines;
const showreel=new URLSearchParams(location.search).has('demo');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches && !showreel;
const gold='#ffce55', mint='#57edd3', light='#f6f5e7', lilac='#cb9aff', navy='#071b2b';
let level,L,S,history,stage=0,flight=null,point=-1,assist=false,audioOn=!showreel,ctx;
let medals=[];
if(!showreel)try{medals=JSON.parse(localStorage.getItem('lastbus-v1')||'[]');if(!Array.isArray(medals))medals=[]}catch{}
const pos=i=>[65+i%6*118,54+Math.floor(i/6)*107];
const num=x=>String(x).padStart(2,'0');
const count=x=>x.toString(2).split('1').length-1;
function sound(f,ms=.08,drop=0){
 if(!audioOn || !window.AudioContext)return;
 try{
  ctx=ctx||new AudioContext();
  if(ctx.state==='suspended')ctx.resume();
  const g=ctx.createGain(),a=ctx.createOscillator(),t=ctx.currentTime;
  a.type='sine';a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(f+drop,t+ms);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.1,t+.007);g.gain.exponentialRampToValueAtTime(.001,t+ms);
  a.connect(g);g.connect(ctx.destination);a.start();a.stop(t+ms);
 }catch{}
}
function radio(from,line){$('#from').textContent=from;$('#voice').textContent=line}
function line(x,y,x2,y2,w,fill,dash=[]){
 c.lineWidth=w;c.strokeStyle=fill;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.setLineDash(dash);c.stroke();c.setLineDash([])
}
function rect(x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function text(s,x,y,fill,size=15){c.font='bold '+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=fill;c.fillText(s,x,y+.8)}
function paint(travel){
 c.setTransform(2,0,0,2,0,0);c.lineCap='round';c.fillStyle=navy;c.fillRect(0,0,720,432);
 // A dark cadastral map under the lit transit lines.
 for(let y=0;y<5;y++)for(let x=0;x<7;x++){
  let a=118*x-39,b=107*y-39;
  rect(a,b,91,79,9,'#102839');
  for(let k=0;k<6;k++){
   const X=a+6+k%3*27,Y=b+6+Math.floor(k/3)*36;
   const h=(x*71+y*5+k*17+level*31)%13;
   rect(X,Y,20+h*.25,21+h*.6,3,h>5?'#163246':'#132e40');
   if(h<4)line(X+4,Y+4,X+4,Y+14,2,'#365262');
   if(h===9){dot(X+8,Y+8,6,'#15414b');dot(X+14,Y+17,5,'#184349')}
  }
 }
 const next=options(L,S),open=count(S.mask)===L.stops.length;
 for(const {a,b,gate,until} of L.edges){
  const [x,y]=pos(a),[u,v]=pos(b),X=(x+u)/2,Y=(y+v)/2;
  let flood=until && S.t>=until,closed=gate && S.gate!==gate;
  let active=(a===S.at && next.includes(b))||(b===S.at && next.includes(a));
  let beacon=active && (point===a||point===b);
  line(x,y,u,v,23,'#071621');
  line(x,y,u,v,18,closed?'#352e49':flood?'#10486d':active?'#237b75':'#345367');
  line(x,y,u,v,2,active?'#aaf4de':closed?'#957bad':flood?'#43a7e9':'#617c90',[5,7]);
  if(beacon)line(x,y,u,v,6,gold);
  if(gate||until){
   const color=gate?lilac:'#79cbff';
   rect(X-15,Y-13,30,26,6,closed||flood?'#081423':color);
   text(gate||until,X,Y,closed||flood?color:navy,17);
   if(closed||flood)line(X-12,Y+11,X+12,Y-11,3,'#ff786b');
  }
 }
 for(let i=0;i<24;i++){
  const [x,y]=pos(i),near=next.includes(i),idx=L.stops.findIndex(p=>p.id===i);
  if(near){
   c.shadowBlur=18;c.shadowColor=point===i?gold:mint;dot(x,y,24,point===i?gold:mint);
   c.shadowBlur=0;dot(x,y,20,navy)
  }
  const goal=i===L.goal,taken=idx>=0 && (S.mask&(1<<idx));
  if(idx>=0 && !taken){
   dot(x,y,17,gold);dot(x,y-5,4.5,navy);rect(x-8,y+1,16,9,[6,6,2,2],navy);
   const name=L.stops[idx].name;
   rect(x-28,y+21,56,21,5,'#071622');text(name,x,y+31,gold,15)
  }else if(goal){
   rect(x-17,y-17,34,34,5,open?mint:light);
   for(let k=0;k<9;k+=2)rect(x-12+(k%3)*8,y-12+Math.floor(k/3)*8,8,8,0,navy);
   rect(x-35,y+21,70,21,5,navy);text('DEPOT',x,y+31,open?mint:light,14)
  }else if(L.switches.includes(i)){
   c.save();c.translate(x,y);c.rotate(Math.PI/4);rect(-13,-13,26,26,4,lilac);c.restore();text('⇄',x,y,navy,20)
  }else{
   dot(x,y,near?13:10,near?mint:taken?mint:'#6d90a3');dot(x,y,near?8:6,navy);
   if(near)dot(x,y,4,point===i?gold:mint);
   if(taken)text('✓',x,y,mint,14)
  }
 }
 let [x,y]=pos(S.at),facing=history.length && S.at===history.at(-1).at-1?-1:1;
 if(travel){x=travel.x;y=travel.y;facing=travel.dir}
 c.save();c.translate(x,y);c.scale(facing,1);c.shadowBlur=13;c.shadowColor='#02101b';c.shadowOffsetY=4;
 drawCoach(c,0,0,0,1.04);c.restore()
}
function control(name,action,cls=''){
 const b=document.createElement('button');b.textContent=name;b.className=cls;b.onclick=action;return b
}
function update(){
 const got=count(S.mask),done=S.at===L.goal,left=L.limit-S.t;
 $('#counter').textContent=got+' / '+L.stops.length;
 $('#par').textContent=L.par+' m';
 $('#time').textContent='23:'+num(60-left);if(!left)$('#time').textContent='00:00';
 $('#timer').textContent=left+' MIN LEFT';
 $('#glab').textContent=L.switches.length?'Signal':'Elapsed';
 $('#gate').textContent=L.switches.length?S.gate:S.t+' m';
 $('#hazard').hidden=!L.switches.length;$('#tide').hidden=!L.edges.some(e=>e.until);
 $('#undo').disabled=!history.length||done;$('#hint').disabled=done;
 $('#roster').replaceChildren(...L.stops.map(({id,name},i)=>{
  const p=document.createElement('div'),on=(S.mask&(1<<i));
  if(on)p.className='on';p.innerHTML='<em>'+(on?'✓':name[0])+'</em><strong>'+name+'</strong><span>'+(on?'On board':'Waiting')+'</span>';return p
 }));
 $('#targets').replaceChildren(...options(L,S).map(id=>{
  const [x,y]=pos(id),dir=({1:'right','-1':'left',6:'down','-6':'up'})[id-S.at];
  let b=control('',()=>drive(id));b.style.left=x/7.2+'%';b.style.top=y/4.32+'%';
  b.setAttribute('aria-label','Drive '+dir+(id===L.goal?' to depot':L.stops.some(p=>p.id===id)?' to pick up '+L.stops.find(p=>p.id===id).name:''));
  return b
 }));
 $('.ending').hidden=!done;
 if(done){
  const ticket=!assist && S.t===L.par;
  medals[level]=Math.max(medals[level]||0,ticket?2:1);
  if(!showreel)try{localStorage.setItem('lastbus-v1',JSON.stringify(medals))}catch{}
  $('#winStamp').textContent=ticket?'★  GOLD TICKET':'✓  ROUTE COMPLETE';
  $('#winText').textContent=level===levels.length-1 && medals.filter(Boolean).length===5?'All 14 riders home.':'Everyone made it.';
  $('#winInfo').textContent=S.t+' min  ·  '+(assist?'With dispatch help':S.t===L.par?'Shortest route':(S.t-L.par)+' min over best');
  $('#next').textContent=level===levels.length-1?'Route 01 ↻':'Next route →';
 }
 $('#routes').replaceChildren(...levels.map((r,i)=>{
  const b=control(num(i+1),()=>begin(i),i===level?'active':medals[i]===2?'best completed':medals[i]?'completed':'');
  b.title=r.name+(medals[i]===2?' · Gold ticket':'');if(i===level)b.setAttribute('aria-current','step');return b
 }));
 paint()
}
function begin(i){
 if(i<0||i>=levels.length)return;
 stage++;flight=null;level=i;L=levels[i];S=start(L);history=[];point=-1;assist=false;
 $('#shift').textContent='ROUTE  '+num(i+1)+'  /  05';$('h1').textContent=L.name;$('#sub').textContent=L.title;
 const sky=$('#sky');drawHarbor(sky.getContext('2d'),sky.width,sky.height,709+i);
 radio('Dispatch',L.tip);update()
}
function drive(id){
 if(flight||menu.open||S.at===L.goal)return;
 const next=move(L,S,id);if(!next){radio('Dispatch','Choose one of the bright rings beside your bus.');sound(142,.12,-49);return}
 point=-1;let [x,y]=pos(S.at),[u,v]=pos(id),time=performance.now(),token=++stage;
 flight=next;sound(85,.19,59);
 function frame(now){
  if(token!==stage)return;
  let t=reduce?1:Math.min(1,Math.max(0,(now-time)/280)),r=t*t*(3-2*t);
  if(t<1){paint({x:x+(u-x)*r,y:y+(v-y)*r-2*Math.sin(Math.PI*r),dir:u<x?-1:1});requestAnimationFrame(frame);return}
  const prev=S;history.push(prev);S=next;flight=null;
  const p=L.stops.find(z=>z.id===id);
  if(id===L.goal){radio('Depot','Doors open. The lights on the hill are still on.');sound(616,.44,-92)}
  else if(hint(L,S)===null){radio('Route cut off','No route home in time. Undo a turn to try another street.');sound(191,.23,-100)}
  else if(prev.mask!==S.mask){radio(p.name+' · On board','“'+p.quote+'”');sound(866,.25,-8)}
  else if(prev.gate!==S.gate){radio('Signal '+S.gate,'Gates marked '+S.gate+' are open now.');sound(480,.12,137)}
  else if(count(S.mask)===L.stops.length)radio('All aboard','Head for the striped depot before midnight.');
  else radio('Dispatch',L.tip);
  update()
 }
 frame(time)
}
function undo(){
 if(flight||!history.length||S.at===L.goal)return;
 S=history.pop();point=-1;radio('Rewound','Try another turn. The tide and signals have rolled back too.');sound(310,.14,-110);update()
}
function help(){
 if(flight||S.at===L.goal)return;
 const id=hint(L,S);
 if(id===null){radio('No path','Rewind until you can reach the depot in time.');return}
 assist=true;point=id;radio('Route hint','Follow the gold line. This is one step on a shortest safe route.');sound(586,.1,42);paint()
}
$('#undo').onclick=undo;$('#hint').onclick=help;
$('#reset').onclick=$('#again').onclick=()=>begin(level);
$('#next').onclick=()=>begin((level+1)%levels.length);
$('#how').onclick=()=>menu.showModal();$('#close').onclick=()=>menu.close();
$('#audio').onclick=()=>{audioOn=!audioOn;$('#audio').textContent=audioOn?'SOUND ON':'SOUND OFF';sound(560,.1)};
document.addEventListener('keydown',e=>{
 if(menu.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 const k=e.key.toLowerCase(),d={arrowleft:-1,arrowright:1,arrowup:-6,arrowdown:6}[k];
 if(d){e.preventDefault();drive(S.at+d)}
 if(k==='z')undo();if(k==='h')help();if(k==='r')begin(level);
 if(k==='enter' && S.at===L.goal && document.activeElement.tagName!=='BUTTON')$('#next').click()
});
begin(0);
if(showreel){
 $('#audio').textContent='SOUND OFF';
 window.demo={ready:true,level:begin,step(){let id=hint(L,S);if(id!==null){assist=true;drive(id)}},undo,state:()=>({...S,done:S.at===L.goal})}
}
})();
