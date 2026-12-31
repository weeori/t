const $=id=>document.getElementById(id);
const paths={
 time:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
 book:'M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14',
 settings:'M10 2h4l.6 2.5 2 .9 2.3-1.1 2.6 3.1-1.6 2 .5 2.2 2.1 1.5-1 3.8-2.5.1-1.6 1.6v2.3l-4 1.1-1.4-2h-2l-2 1.3-3-2.5 1-2.4-1-2-2.5-.5V10L5 9.4l1-2-1-2.1 3-2.4 2 1.4ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 pen:'M3 21l4.5-1 13-13q2-2-1.5-4t-4 0L3.8 16Z M14 5l5 5',
 left:'m15 5-7 7 7 7',down:'m6 9 6 6 6-6',close:'m5 5 14 14M5 19 19 5',
 cards:'M8 4h10v16H8ZM5 7l-3 1 3 12M21 8l2 1-2 9M13 9v6M11 12h4',
 shuffle:'M3 6h2c6 0 8 12 14 12h3m-4-4 4 4-4 4M3 18h2q2 0 4-3m5-6q2-3 5-3h3m-4-4 4 4-4 4',
 spark:'M10 3Q11 12 19 13Q11 14 10 23Q9 14 1 13Q9 12 10 3ZM19 1v7m-3.5-3.5h7M20 18v4m-2-2h4'
};
const icon=k=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('i').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const mod=(n,d)=>(n%d+d)%d;
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const key='tarot.rws.readings.v1',panel=$('panel'),fan=$('fan'),tray=$('tray'),content=$('content');
// Pairs are half-column and row numbers in draw order. Keep the order of
// the array independent of the reading direction of the physical layout.
const schemes={
 single:[[1,1]], past:[[1,1],[3,1],[5,1]], three:[[1,1],[3,1],[5,1]],
 choice:[[2,3],[1,2],[1,1],[3,2],[3,1]],
 choice3:[[3,3],[1,2],[1,1],[3,2],[3,1],[5,2],[5,1]],
 think:[[1,1],[3,1],[5,1],[1,2],[3,2],[5,2]],
 cross:[[3,2],[1,2],[5,2],[3,1],[3,3]],
 horseshoe:[[1,3],[1,2],[1,1],[3,1],[5,1],[5,2],[5,3]]
};
function newSpread(id,name,desc,labels){
 return {id,name,desc,count:labels.length,positions:labels.map(label=>({label}))}
}
spreads.push(
 newSpread('cross','十字牌阵','看清助力、阻力与下一步',['现状','助力','阻力','建议','走向']),
 newSpread('horseshoe','马蹄牌阵','从过去沿拱形读到未来',['过去','现在','潜在影响','建议','外部环境','阻碍','未来'])
);
const posStyle=([x,y])=>'grid-column:'+x+' / span 2;grid-row:'+y;
function mapOf(id,count){
 const points=schemes[id];
 return Array.isArray(points)&&points.length===count?points:Array.from({length:count},(_,i)=>[1+2*(i%3),1+Math.floor(i/3)])
}
function formation(id,count){
 const points=mapOf(id,count);
 return 'tableau cols'+(count===1?1:id==='choice'&&count===5?2:3)+' rows'+Math.max(...points.map(p=>p[1]))+' '+(id==='horseshoe'?'arch':'')
}
function miniature(s){
 return '<span aria-hidden="true" class="mini '+formation(s.id,s.count)+'">'+mapOf(s.id,s.count).map(p=>'<i style="'+posStyle(p)+'"></i>').join('')+'</span>'
}
function spreadFor(r){
 return spreads.find(s=>s.id===r.spread&&s.count===r.cards.length)||
  spreads.find(s=>s.name===r.spreadName&&s.count===r.cards.length)
}
function ordered(r){
 const s=spreadFor(r);
 if(!s)return r.cards;
 const keys=new Map(r.cards.map(c=>[c.position?.replace(/\s+/g,''),c]));
 const result=s.positions.map(p=>keys.get(p.label.replace(/\s+/g,'')));
 return result.every(Boolean)&&new Set(result).size===r.cards.length?result:r.cards
}
const cardName=c=>c.name.replace(/\s+/g,'');
function positionLabel(r,c,i){
 return spreadFor(r)?.positions[i]?.label||c.position||'第 '+(i+1)+' 张'
}
function tableHTML(r,history=false){
 const s=spreadFor(r),cards=ordered(r),id=s?.id,points=mapOf(id,cards.length);
 const cells=cards.map((c,i)=>{
   const caption=positionLabel(r,c,i);
   const numbered=cards.length>3?'<i>'+(i+1)+'</i>':'';
   const front=img(c,c.orientation==='down',history);
   const picture=history?front:'<span class="flip"><b></b><em><span aria-hidden="true">'+esc(cardName(c))+'</span></em></span>';
   return '<button class="place" style="'+posStyle(points[i])+'"><span class="role">'+numbered+esc(caption)+'</span>'+picture+
    '<strong>'+esc(cardName(c))+' <span>'+orientation(c)+'</span></strong><small>'+esc(meaning(c))+'</small></button>'
 }).join('');
 return '<div class="'+(history?'memory':'results')+' '+formation(id,cards.length)+'">'+cells+'</div>'
}

let showMeaning=read('showMeaning',false)===true;
document.documentElement.classList.toggle('meanings',showMeaning);
let records=read(key,[]),reverse=read('reverse',true),auto=read('auto',true);
let spread=spreads.find(s=>s.id===read('mode','past'))||spreads[1],question='',options=[],picked=[],pool=[],pos=0,drag=null,frame=0,step=60,toastId,reading;
function toast(s){const t=$('toast');(panel.open?panel:document.body).append(t);t.textContent=s;t.style.opacity=1;clearTimeout(toastId);toastId=setTimeout(()=>t.style.opacity=0,2000)}
function modal(title,html){panel.classList.toggle('prefs',title==='设置');panel.querySelector('h2').textContent=title;content.innerHTML=html;if(!panel.open)panel.showModal();panel.scrollTop=0;$('close').focus({preventScroll:true})}
$('close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel){let b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}};
function shuffled(){
 const cards=deck.map(c=>c.idx);
 for(let i=cards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
 return cards
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
const mix=(x,y,t)=>x+(y-x)*t;
const stage=$('stage');
let gfx=null,shape=null,blocks=[],poses=[],target=0,snap=null,shuffle=null,flights=[],currentFlip=null;
let lastMid,focusPending=false,lightMode=read('lite',false),standby=null,starting=false;
const noMotion=()=>lightMode||reduced.matches;
function motionStatus(){
 const mode=lightMode?'lite':gfx?'three':'css';
 stage.dataset.renderer=mode;
 $('enableMotion').hidden=!lightMode
}
$('enableMotion').onclick=()=>{setLite(false);if(!picked.length)reset(true);else toast('已开启动画')};
document.documentElement.classList.toggle('lite',lightMode);
function setLite(enabled){
 document.documentElement.classList.toggle('lite',enabled);
 if(enabled){
   setShuffle(null);snap=null;pos=target=Math.round(pos);
   tray.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
   if(currentFlip)currentFlip()
 }
 lightMode=enabled;save('lite',enabled);
 if(enabled){standby=gfx;fallback()}
 else if(standby?.valid()){gfx=standby;standby=null;layout()}
 else initGPU()
 motionStatus()
}
function fallback(){
 if(lightMode)finishFlights();gfx?.canvas.remove();gfx=null;motionStatus();
 stage.classList.remove('gpu');lastMid=null;
 if(currentFlip)currentFlip();
 if(!$('picking').hidden)layout()
}
async function initGPU(){
 if(lightMode||starting||gfx)return;
 starting=true;
 try{
  const canvas=document.createElement('canvas');
  canvas.className='deck-canvas';canvas.setAttribute('aria-hidden','true');
  const opts={alpha:true,antialias:false,stencil:false,depth:false,powerPreference:'low-power'};
  const context=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
  if(!context)return;
  const {createSurface}=await import('./scene.js?v=6');
  const instance=await createSurface(canvas,context,()=>{
    if(gfx?.canvas===canvas)fallback();
    if(standby?.canvas===canvas)standby=null;
  });
  if(context.isContextLost())return;
  if(lightMode){standby=instance;return}
  gfx=instance;motionStatus();
  if(!$('picking').hidden)layout()
 }catch{fallback()}finally{starting=false}
}
function layout(){
 if($('picking').hidden)return;
 const w=fan.clientWidth,h=fan.clientHeight,wide=matchMedia('(max-height:510px) and (orientation:landscape)').matches,m=w<=720&&!wide;
 if(!w||!h)return;
 const ch=Math.min(h*(wide?.63:m?.81:.76),w*(m?.635:.262)),cw=ch*360/626;
 const n=m?Math.min(9,Math.ceil(w/cw*.92)+1):Math.min(9,Math.max(5,Math.round(w/cw*.97)));
 step=m?cw*.45:(w*.79-cw)/(2*n);
 const pad=Math.ceil(.19*ch);
 shape={w,h,m,ch,cw,n,pad,wide};
 const count=2*n+3;
 while(blocks.length>count)blocks.pop().remove();
 while(blocks.length<count){
   const b=document.createElement('button');b.className='card';b.type='button';fan.append(b);blocks.push(b);
   b.onclick=e=>{if(!e.detail&&!shuffle)choose(+b.dataset.index,b.pose)}
 }
 blocks.forEach(b=>{b.style.width=cw+'px';b.style.height=ch+'px';b.style.marginLeft=-cw/2+'px'});
 poses=blocks.map(()=>({}));lastMid=null;
 if(gfx){
   const bottom=tray.getBoundingClientRect().bottom-fan.getBoundingClientRect().top;
   gfx.size(stage,w,Math.ceil(Math.max(h*1.23,bottom)+pad+6),-pad);
   gfx.canvas.hidden=false
 }
 syncFlights();paintFan(performance.now());
 if(gfx){
   if(!gfx.valid()){fallback();return}
   stage.classList.add('gpu')
 }
}
// A backgrounded or embedded browser can throttle RAF independently of timers.
// Only one frame is allowed to run at a time, and only while the page is visible.
let watchdog=0;
function schedule(){
 if(frame||document.hidden)return;
 const run=()=>{
   if(!frame)return;
   cancelAnimationFrame(frame);clearTimeout(watchdog);frame=watchdog=0;
   if(document.hidden)return;
   tick(performance.now())
 };
 frame=requestAnimationFrame(run);
 if(shuffle||flights.length)watchdog=setTimeout(run,60)
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){
   if(shuffle)shuffle.prev=null;
   flights.forEach(f=>f.prev=null);
   if(shuffle||flights.length||snap)schedule()
 }
});
function tick(now){
 frame=0;if($('picking').hidden)return;
 if(snap){
   const t=clamp((now-snap.time)/snap.ms);
   pos=mix(snap.from,target,1-(1-t)**3);
   if(t>=1){snap=null;pos=target}
 }
 paintFan(now);
 if(snap||shuffle||flights.length)schedule()
}
function drawPose(p,opacity=1){
 gfx.add(p.x,p.y+shape.pad,p.w,p.h,p.angle,p.yaw,p.tilt,p.alpha*opacity,p.light,p.taken?-1:0)
}
function paintFan(now){
 if(!shape)return;
 const {w,h,n,m,cw,ch}=shape,mid=Math.round(pos);
 let q=0;
 if(shuffle){
   q=clamp(advance(shuffle,now)/(reduced.matches?730:2450));
   if(q===1||lightMode)setShuffle(null)
 }
 let k=0;
 for(let i=mid-n-1;i<=mid+n+1;i++){
   const d=i-pos,t=d/n,a=Math.abs(t),f=1-smooth(Math.abs(d));
   const p=poses[k++],b=blocks[mod(i,blocks.length)];
   p.index=mod(i,pool.length);p.d=d;p.taken=picked.includes(pool[p.index]);
   p.x=w/2+step*d;p.y=(shape.wide?h*.04:0)+ch*(.647-.136*f+a*a*(m?.44:.31));
   p.angle=t*(m?27:25)*Math.PI/180;p.yaw=-t*.279;p.tilt=.065;
   p.alpha=smooth(n+1-Math.abs(d));p.light=f;
   let scale=1+.018*f-.064*a;
   p.depth=0;
   if(shuffle){
     const side=i%2===0?1:-1,noise=shuffle.noise[k];
     const order=(i-mid+n+1)/(2*n+2);
     // Gather, cut in two, slide the packets past each other, riffle and fan.
     const gather=smooth((q-.045*order)/.135)*(1-smooth((q-.795-.065*order)/.14));
     const cut=smooth((q-.18)/.12);
     const cross=smooth((q-.33)/.19);
     const travel=Math.sin(Math.PI*cross);
     const riffle=clamp((q-.545-order*.14)/.12);
     const weave=Math.sin(Math.PI*riffle);
     const spread=cut*(1-riffle),swing=side*(1-2*cross)*spread;
     const radius=Math.min(w*.248,cw*1.5);
     const offset=(order-.5)*cw*(.1+.26*spread);
     const arc=side*travel*.20+side*spread*.052-(.15+noise*.062)*weave;
     p.x=mix(p.x,w/2+radius*swing+offset,gather);
     p.y=mix(p.y,h*.52+offset*.48+ch*arc,gather);
     p.angle=mix(p.angle,.36*swing+offset/cw*.72+side*.21*weave,gather);
     p.yaw=mix(p.yaw,.5*swing+side*.56*weave,gather);
     p.tilt=mix(p.tilt,.16+spread*.18+weave*.55,gather);
     scale*=1-gather*(.18+.105*side*travel-.105*weave);
     p.light=mix(f,Math.max(weave,-side*travel*.75),gather);
     if(!reduced.matches&&travel>0)p.depth=-side*travel*24;
     if(reduced.matches){
       const soft=Math.sin(Math.PI*q)**2;
       p.x=mix(w/2+step*d,w/2+side*.16*cw,.34*soft);
       p.y=(shape.wide?h*.04:0)+ch*(.647-.136*f+a*a*(m?.44:.31))-.04*ch*soft;
       p.angle=t*(m?27:25)*Math.PI/180*(1-.35*soft);
       p.yaw=-t*.279;p.tilt=.065;scale=1+.018*f-.064*a-.035*soft
     }
   }
   p.w=cw*scale;p.h=ch*scale;
   if(!gfx||(!drag&&!snap&&!shuffle)||lastMid===null){
     b.style.transform='translate3d('+(p.x-w/2)+'px,'+(p.y-ch/2)+'px,0) rotateZ('+p.angle+'rad) rotateY('+p.yaw+'rad) rotateX('+p.tilt+'rad) scale('+scale+')';
     b.style.zIndex=70-Math.round(Math.abs(d)*5)+Math.round(p.depth*2);
     if(!gfx)b.style.opacity=p.alpha;else b.style.removeProperty('opacity')
   }
   if(mid!==lastMid&&(!gfx||(!drag&&!snap)||lastMid===null)){
     b.dataset.index=p.index;b.tabIndex=i===mid?0:-1;
     b.classList.toggle('taken',p.taken);
     b.setAttribute('aria-disabled',String(p.taken));
     b.setAttribute('aria-label','第 '+(p.index+1)+' 张牌'+(p.taken?'，已抽走':''));
     b.classList.toggle('center',i===mid)
   }
   b.pose=p
 }
 if(!gfx||(!drag&&!snap))lastMid=mid;
 if(focusPending&&!snap){blocks[mod(mid,blocks.length)].focus({preventScroll:true});focusPending=false}
 // Keep overlaps stable and blend the two nearest cards during a handover.
 poses.sort((a,b)=>a.depth-b.depth+Math.abs(b.d)-Math.abs(a.d));
 if(gfx){
   for(const p of poses)drawPose(p);
   const front=poses[poses.length-1],second=poses[poses.length-2];
   if(!shuffle&&Math.abs(front.d)>.28)drawPose(second,.5*smooth((Math.abs(front.d)-.28)/.22))
 }
 if(flights.length){
   flights=flights.filter(f=>drawFlight(f,now));
   if(!flights.length)finishFlights()
 }
 if(gfx)gfx.paint()
}
function settle(end,ms=280){
 target=end;
 if(noMotion()||Math.abs(pos-end)<.005){pos=end;snap=null}
 else snap={time:performance.now(),from:pos,ms};
 schedule()
}
function move(d){
 if(drag||shuffle)return;
 focusPending=fan.contains(document.activeElement);
 settle(Math.round(snap?target:pos)+d)
}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
document.addEventListener('keydown',e=>{
 if(panel.open||$('picking').hidden)return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
});
function hit(e){
 const r=fan.getBoundingClientRect();
 for(let i=poses.length-1;i>=0;i--){
   const p=poses[i],x=e.clientX-r.left-p.x,y=e.clientY-r.top-p.y,c=Math.cos(p.angle),s=Math.sin(p.angle);
   if(p.alpha>.25&&Math.abs(x*c+y*s)<p.w*.5*Math.cos(p.yaw)&&Math.abs(y*c-x*s)<p.h*.5)return {...p}
 }
}
fan.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||drag||shuffle)return;
 const x=e.clientX;
 drag={x,y:e.clientY,start:pos,id:e.pointerId,card:hit(e),moved:false,v:0,last:x,time:e.timeStamp};
 fan.setPointerCapture(e.pointerId);snap=null;focusPending=false
};
fan.onpointermove=e=>{
 const g=drag;if(!g||g.id!==e.pointerId)return;
 const dx=e.clientX-g.x;
 if(!g.moved){
   const dy=Math.abs(e.clientY-g.y);
   if(dy>8&&dy>Math.abs(dx)){g.vertical=true;return}
   if(g.vertical||Math.abs(dx)<7)return
 }
 if(!g.moved){g.moved=true;fan.classList.add('drag')}
 const dt=e.timeStamp-g.time;
 if(dt>0){g.v=mix(g.v,(g.last-e.clientX)/Math.max(6,dt),.55);g.last=e.clientX;g.time=e.timeStamp}
 pos=g.start-dx/step;schedule()
};
fan.onpointerup=fan.onpointercancel=fan.onlostpointercapture=e=>{
 const g=drag;if(!g||g.id!==e.pointerId)return;
 drag=null;fan.classList.remove('drag');
 if(g.moved){
   const coast=e.type==='pointerup'&&e.timeStamp-g.time<75&&!noMotion()?Math.max(-3.5,Math.min(3.5,g.v*104/step)):0;
   let end=Math.round(pos+coast);
   if(end===g.start&&Math.abs(g.last-g.x)>17)end+=Math.sign(g.x-g.last);
   settle(end,210+Math.abs(coast)*53)
 }else{
   if(!g.vertical&&g.card&&e.type==='pointerup'&&Math.abs(e.clientY-g.y)<12)choose(g.card.index,g.card);
   settle(Math.round(pos))
 }
};
let wheelAt=0;
fan.onwheel=e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();if(Date.now()-wheelAt>135){move(Math.sign(e.deltaX));wheelAt=Date.now()}}};
new ResizeObserver(layout).observe(fan);
// Advance from the first visible frame. Avoid jumping directly to the tray after
// a slow texture upload or when a WebView delivers animation frames in bursts.
function advance(anim,now){
 const dt=anim.prev==null?0:Math.max(0,now-anim.prev);
 anim.prev=now;
 anim.time+=Math.min(dt,70);
 return anim.time
}
function releaseFlight(f){
 f.dest?.classList.remove('pending');
 f.element?.remove()
}
function finishFlights(){
 flights.forEach(releaseFlight);
 flights=[];
 $('draw').disabled=!!shuffle;
 $('draw').removeAttribute('aria-busy')
}
function placeFlight(f,root){
 const dest=tray.children[f.slot]?.firstChild;
 if(!dest)return;
 const z=dest.getBoundingClientRect();
 f.dest=dest;dest.classList.add('pending');
 f.x=z.left+z.width/2-root.left;f.y=z.top+z.height/2-root.top;
 f.w=z.width;f.h=z.height
}
function syncFlights(){
 if(!flights.length)return;
 const rect=fan.getBoundingClientRect();
 flights.forEach(f=>placeFlight(f,rect))
}
function drawFlight(f,now){
 const elapsed=advance(f,now)-f.delay;
 if(elapsed<0)return true;
 const u=clamp(elapsed/f.duration);
 if(u===1||lightMode){releaseFlight(f);return false}
 const p=f.from,soft=reduced.matches;
 const lift=smooth(u/.24)*(1-smooth((u-.26)/.68));
 const t=smooth((u-.22)/.78);
 const arc=Math.sin(Math.PI*u);
 const x=mix(p.x,f.x,t)+arc*f.sway*(soft?.12:1);
 const y=mix(p.y,f.y,t)-lift*p.h*(soft?.035:.125);
 const scale=1+lift*(soft?.01:.095);
 const w=mix(p.w,f.w,t)*scale,h=mix(p.h,f.h,t)*scale;
 const angle=mix(p.angle,0,t)+arc*f.spin*(soft?.1:1);
 const yaw=(soft?.06:.73)*arc*f.dir,tilt=arc*(soft?0:-.21);
 const opacity=p.enter?smooth(u/.16):1;
 if(gfx){
   f.element?.remove();f.element=null;
   gfx.add(x,y+shape.pad,w,h,angle,yaw,tilt,opacity,lift);
 }else{
   // A separate layer above the fan is needed on phones without WebGL.
   if(!f.element){
     const el=f.element=document.createElement('div');el.className='air-card';
     el.setAttribute('aria-hidden','true');el.style.width=p.w+'px';el.style.height=p.h+'px';
     stage.append(el)
   }
   f.element.style.opacity=opacity;
   f.element.style.transform='translate3d('+(x-p.w/2)+'px,'+(y-p.h/2)+'px,0) perspective(880px) rotateZ('+angle+'rad) rotateY('+yaw+'rad) rotateX('+tilt+'rad) scale('+(w/p.w)+','+(h/p.h)+')'
 }
 return true
}
function deal(initial,sources){
 if(lightMode||!shape)return;
 const root=fan.getBoundingClientRect();
 sources.forEach((p,j)=>{
   if(!p)return;
   const dir=p.x>=shape.w/2?1:-1;
   const flight={slot:initial+j,from:p,dir,time:0,prev:null,delay:j*(reduced.matches?65:160),
     duration:reduced.matches?430:820,spin:dir*.14,sway:-dir*Math.min(48,shape.w*.09)};
   placeFlight(flight,root);
   flights.push(flight)
 });
 if(flights.length){
   $('draw').disabled=true;$('draw').setAttribute('aria-busy','true');
   paintFan(performance.now());schedule()
 }
}
function choose(index,p){
 if(shuffle||!Number.isInteger(index)||pool[index]===undefined)return;
 if(picked.includes(pool[index])){toast('这张牌已抽走，请选另一张');return}
 if(picked.length>=spread.count){toast('已选齐，点击「翻开牌面」查看结果');return}
 const source={...p};
 picked.push(pool[index]);update(true);deal(picked.length-1,[source])
}
function randomDeal(){
 const initial=picked.length,sources=[];
 const remaining=pool.map((id,i)=>i).filter(i=>!picked.includes(pool[i]));
 while(picked.length<spread.count&&remaining.length){
   const [i]=remaining.splice(Math.floor(Math.random()*remaining.length),1);
   picked.push(pool[i]);
   const visible=poses.find(p=>p.index===i&&p.alpha>.5&&p.x>0&&p.x<shape.w);
   const side=mod(i-Math.round(pos),pool.length)<pool.length/2?1:-1;
   sources.push(visible?{...visible}:{x:shape.w/2+side*Math.min(shape.w*.23,shape.cw*.85),
      y:shape.h*.54,w:shape.cw*.96,h:shape.ch*.96,angle:side*.14,enter:true})
 }
 update();deal(initial,sources)
}
function setShuffle(state){
 shuffle=state;
 stage.classList.toggle('mixing',!!state);
 $('shuffle').disabled=$('draw').disabled=!!state;
 $('shuffle').lastChild.textContent=state?'洗牌中…':'重新洗牌';
 $('shuffle').setAttribute('aria-busy',String(!!state));
 if(state){
   $('hint').textContent='正在洗牌';
   schedule()
 }else if(shape){
   renderHint()
 }
}
function renderHint(){
 const n=picked.length,full=n===spread.count;
 const label=spread.positions[n]?.label;
 $('hint').innerHTML=full?'已选齐 · 轻点下方牌可撤回':
   spread.count>3?'<strong>'+(n+1)+' / '+spread.count+'</strong> '+esc(label)+' · 请选择一张牌':
   n?'已选 <strong>'+n+' / '+spread.count+'</strong> 轻点下方牌可撤回':'左右滑动 · 点击选牌'
}
function update(keep=false){
 warmSelection();
 if(!keep)finishFlights();
 const n=picked.length,full=n===spread.count;
 const prompt=$('question'),hint='默念心中问题，选择'+'零一二三四五六七'[spread.count]+'张牌';
 prompt.firstChild.textContent=question;
 prompt.firstChild.dataset.hint=hint;
 prompt.classList.toggle('placeholder',!question);
 prompt.setAttribute('aria-label',question?'修改问题':hint+'，轻点填写问题');
 $('spread').querySelector('span').textContent=({three:'无牌阵',think:'对照牌阵'})[spread.id]||spread.name;
 $('draw').innerHTML=icon('spark')+(full?'翻开牌面':n?'随机补齐':'随机抽牌');
 renderHint();
 const big=spread.count>3,points=mapOf(spread.id,spread.count);
 tray.className=big?formation(spread.id,spread.count):'';
 tray.innerHTML=spread.positions.map((p,i)=>{
   const filled=i<n;
   const label=(filled?'撤回':'')+'第 '+(i+1)+' 张，'+p.label;
   return '<button style="'+(big?posStyle(points[i]):'')+'" class="slot '+(filled?'filled':i===n?'next':'')+'" aria-label="'+esc(label)+'" '+(filled?'':'disabled')+'><b>'+(filled?'':big?i+1:'✦')+'</b>'+(big?'':p.label)+'</button>'
 }).join('');
 Array.from(tray.children).forEach((el,i)=>el.onclick=()=>{picked.splice(i,1);update()});
 layout()
}
function reset(animate=false){
 drag=null;snap=null;fan.classList.remove('drag');
 picked=[];pool=shuffled();pos=target=0;setShuffle(null);update();
 if(animate&&!lightMode){
   setShuffle({time:0,prev:null,noise:Array.from({length:36},()=>Math.random())})
 }
}
$('shuffle').onclick=()=>{reset(true);if(lightMode)toast('已重新洗牌')};
$('spread').onclick=()=>{
 modal('选择牌阵',spreads.map(s=>'<button class="choice '+(s.id===spread.id?'active':'')+'">'+miniature(s)+'<span>'+s.name+'<p>'+s.desc+'</p></span><small>'+s.count+' 张</small></button>').join('')+(picked.length?'<p>更换牌阵将清空已选牌。</p>':''));
 content.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{panel.close();if(spread!==spreads[i]){spread=spreads[i];options=[];save('mode',spread.id);reset(true);if(spread.id.startsWith('choice'))$('question').click()}})
};
for(const type of ['selectstart','contextmenu','dragstart','copy']){
 $('question').addEventListener(type,e=>{if(!question)e.preventDefault()})
}
$('question').onclick=()=>{
 const n=spread.id==='choice'?2:spread.id==='choice3'?3:0;
 modal('写下你的问题','<textarea maxlength="500" rows="3" placeholder="也可以留空，在心中默念…">'+esc(question)+'</textarea>'+Array.from({length:n},(_,i)=>'<input maxlength="80" placeholder="选项 '+ 'ABC'[i]+'（选填）" value="'+esc(options[i])+'">').join('')+'<div class="row"><button class="primary">完成</button></div>');
 content.querySelector('button').onclick=()=>{question=content.querySelector('textarea').value.trim();options=Array.from(content.querySelectorAll('input'),e=>e.value.trim());panel.close();update()}
};

const img=(c,down=false,lazy=false)=>'<img '+(lazy?'loading="lazy" ':'')+'class="'+(down?'down':'')+'" src="cards/'+c.img+'.jpg" alt="'+c.name+'">';
const orientation=c=>c.orientation==='down'?'逆位':'正位',meaning=c=>c.orientation==='down'?c.reversed:c.upright;
function detail(c,back){
 const scroll=panel.scrollTop;
 modal(c.name+(c.orientation?' · '+orientation(c):''),'<div class="detail">'+img(c,c.orientation==='down')+'<p>'+c.en+' · '+(c.suit||c.arcana)+'</p><strong>正位</strong>'+c.upright+'<strong>逆位</strong>'+c.reversed+(back?'<button class="action" style="margin-top:14px">返回列表</button>':'')+'</div>');
 if(back)content.querySelector('button').onclick=()=>{back();panel.scrollTop=scroll}
}
function library(filter=0){
 const names=['全部','大阿卡纳','权杖','圣杯','宝剑','星币'],cards=deck.filter(c=>!filter||c.key===['','major','wands','cups','swords','pentacles'][filter]);
 modal('牌库 · 78 张','<div class="filters">'+names.map((n,i)=>'<button class="'+(filter===i?'active':'')+'">'+n+'</button>').join('')+'</div><div class="grid">'+cards.map(c=>'<button>'+img(c,false,true)+c.name+'</button>').join('')+'</div>');
 content.querySelectorAll('.filters button').forEach((b,i)=>b.onclick=()=>library(i));
 content.querySelectorAll('.grid button').forEach((b,i)=>b.onclick=()=>detail(cards[i],()=>library(filter)));
}
$('library').onclick=()=>library();
$('settings').onclick=()=>{
 const options=[
   ['轻量模式','关闭洗牌、抽牌和翻牌动画',lightMode],
   ['允许逆位','随机出现正位或逆位',reverse],
   ['显示牌意','结果、记录和复制文本均附牌意',showMeaning],
   ['保存抽牌记录','仅保存在当前浏览器',auto]
 ];
 modal('设置','<div class="switches">'+options.map(([name,sub,on])=>'<label class="setting"><span>'+name+'<small>'+sub+'</small></span><input type="checkbox" role="switch" aria-label="'+name+'" '+(on?'checked':'')+'></label>').join('')+'</div><p>清除网站数据前，请先在「记录」中导出备份。</p><p>牌面与牌意来自 <a href="https://yanabei1.github.io/tarot/" target="_blank" rel="noopener noreferrer">无妄塔罗</a></p>');
 let [lite,a,hints,b]=content.querySelectorAll('input');
 hints.onchange=()=>{
   if(currentFlip)currentFlip();
   showMeaning=hints.checked;
   save('showMeaning',showMeaning);
   document.documentElement.classList.toggle('meanings',showMeaning)
 };
 lite.onchange=()=>setLite(lite.checked);a.onchange=()=>save('reverse',reverse=a.checked);b.onchange=()=>save('auto',auto=b.checked)
};
function storeRecord(r){
 const next=[r,...records.filter(a=>a.id!==r.id)];if(!save(key,next)){toast('存储空间不足，请复制结果留存');return false}records=next;return true
}
function makeReading(){
 return {id:'r'+Date.now(),ts:Date.now(),spread:spread.id,spreadName:spread.name,question,optA:options[0]||'',optB:options[1]||'',optC:options[2]||'',note:'',cards:picked.map((i,j)=>({...deck[i],cardId:i,position:spread.positions[j].label,orientation:reverse&&Math.random()<.5?'down':'up'}))}
}
function opts(r){return [r.optA,r.optB,r.optC].map((s,i)=>s?'ABC'[i]+'：'+s:'').filter(Boolean).join(' · ')}
function localDate(ts){
 const d=new Date(ts),two=n=>String(n).padStart(2,'0');
 return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())+' '+two(d.getHours())+':'+two(d.getMinutes())
}
function summary(r){
 const cards=ordered(r);
 const lines=[
  '请结合以下牌面和问题，用专业又易懂的方式帮助我解牌：',
  '占卜时间：'+localDate(r.ts),
  '牌阵：'+r.spreadName+'（'+cards.length+' 张）',
  '我的问题：'+(r.question?.trim()||'（未填写）')
 ];
 for(const tag of 'ABC')if(r['opt'+tag]?.trim())lines.push('选项'+tag+'：'+r['opt'+tag].trim());
 lines.push('抽到的牌面：');
 cards.forEach((c,i)=>{
   const nth='第 '+(i+1)+' 张',p=positionLabel(r,c,i);
   const pos=cards.length>1&&p&&p!==nth?'｜'+p:'';
   lines.push('- '+nth+pos+'｜'+cardName(c)+' · '+orientation(c)+(showMeaning?'｜牌意：'+meaning(c):''))
 });
 return lines.join('\n')
}
async function copyRecord(r){
 const result=summary(r);
 try{await navigator.clipboard.writeText(result);toast(showMeaning?'已复制牌面与牌意':'已复制解牌提示词')}
 catch{modal('长按复制','<textarea readonly rows="10">'+esc(result)+'</textarea>');content.querySelector('textarea').select()}
}
function note(r,back){
 modal('写笔记','<textarea rows="6" maxlength="3000" placeholder="记录此刻的想法…">'+esc(r.note)+'</textarea><div class="row"><button class="primary">保存到记录</button></div>');
 content.querySelector('button').onclick=()=>{r.note=content.querySelector('textarea').value;if(storeRecord(r)){if(back)historyPanel();else panel.close();toast('已保存到本机')}}
}
// Warm only cards in the current spread. Reuse each image node on the table.
const warm=new Map();
function warmSelection(){
 for(const id of warm.keys())if(!picked.includes(id))warm.delete(id);
 for(const id of picked){
   if(warm.has(id))continue;
   const im=new Image();
   im.decoding='async';im.fetchPriority='high';im.alt='';
   const url='cards/'+deck[id].img+'.jpg';
   let retry=false;
   const ready=new Promise(resolve=>{
     im.onload=async()=>{
       try{await im.decode()}catch{}
       if(im.naturalWidth){im.classList.add('ready');resolve(true)}
       else resolve(false)
     };
     im.onerror=()=>{
       if(!retry&&warm.has(id)){retry=true;im.src=url+'?retry=1'}
       else resolve(false)
     }
   });
   warm.set(id,{im,ready});im.src=url
 }
}

function reveal(view,r){
 const results=view.querySelector('.results'),buttons=Array.from(results.querySelectorAll('button'));
 const cards=ordered(r),flips=buttons.map(b=>b.querySelector('.flip'));
 const veil=$('ritual'),status=$('phase'),skip=$('skip'),actions=$('readingActions');
 const assets=cards.map((card,i)=>{
   const asset=warm.get(card.cardId);
   asset.im.classList.toggle('down',card.orientation==='down');
   flips[i].querySelector('em').append(asset.im);
   buttons[i].disabled=true;buttons[i].setAttribute('aria-label',card.position);
   buttons[i].onclick=()=>detail(card);
   return asset
 });
 let done=false,raf=0,timer=0,slow=0,limit=0,enter=0;
 function finish(){
   if(done)return;
   done=true;cancelAnimationFrame(raf);[timer,slow,limit,enter].forEach(clearTimeout);
   currentFlip=null;
   if(gfx){gfx.canvas.hidden=true;gfx.clearFaces()}else standby?.clearFaces();
   results.classList.remove('rendering','waiting','turning');
   results.removeAttribute('aria-busy');
   buttons.forEach((b,i)=>{
     b.classList.add('open');b.disabled=false;b.removeAttribute('aria-label');
     flips[i].style.transform=''
   });
   const focus=document.activeElement===skip;
   veil.hidden=true;actions.hidden=false;
   if(focus)buttons[0].focus({preventScroll:true});
   window.removeEventListener('resize',finish)
 }
 currentFlip=finish;skip.onclick=finish;
 if(noMotion()){finish();return}
 results.setAttribute('aria-busy','true');
 const bounds=results.getBoundingClientRect();
 flips.forEach((el,i)=>{
   const z=el.getBoundingClientRect();
   el.style.setProperty('--dx',.83*(bounds.left+bounds.width/2-z.left-z.width/2)+'px');
   el.style.setProperty('--dy',.83*(bounds.top+bounds.height/2-z.top-z.height/2)+z.height*.18+'px');
   el.style.setProperty('--lag',i*65+'ms');
   el.style.setProperty('--twist',((i%2?1:-1)*(7+i))+'deg')
 });
 results.classList.add('waiting');
 const arrival=900+(cards.length-1)*65;
 const settled=new Promise(resolve=>{enter=setTimeout(resolve,arrival)});
 slow=setTimeout(()=>{status.textContent='正在载入牌面…'},arrival+550);
 // A stalled image should never prevent access to the reading. Late artwork
 // replaces a typeset card on the same face, without re-drawing the spread.
 const deadline=new Promise(resolve=>{limit=setTimeout(()=>resolve([]),4600)});
 Promise.all([settled,Promise.race([Promise.all(assets.map(a=>a.ready)),deadline])])
 .then(([,loaded])=>{
   if(done)return;
   clearTimeout(slow);clearTimeout(limit);
   results.classList.remove('waiting');results.classList.add('turning');
   status.textContent=cards.length===1?'揭晓牌面':'逐张揭晓';
   window.addEventListener('resize',finish);
   const box=results.getBoundingClientRect(),pad=30;
   const coords=flips.map((el,i)=>{
     const z=el.getBoundingClientRect();
     const rest=results.classList.contains('arch')?(i===2?-1:i===4?1:0)*Math.PI/30:0;
     return {x:z.x-box.x+z.width/2,y:z.y-box.y+z.height/2+pad,w:el.offsetWidth,h:el.offsetHeight,rest}
   });
   let useGPU=gfx&&loaded.length===cards.length&&loaded.every(Boolean);
   if(useGPU){
     try{
       gfx.size(results,Math.ceil(box.width),Math.ceil(box.height)+pad*2,-pad);
       gfx.setFaces(assets.map(a=>a.im));gfx.canvas.hidden=false;results.classList.add('rendering')
     }catch{useGPU=false;gfx.canvas.hidden=true}
   }
   const clock={time:0,prev:null},interval=cards.length>4?255:370;
   function flip(){
     if(done)return;
     cancelAnimationFrame(raf);clearTimeout(timer);
     const elapsed=advance(clock,performance.now());
     let last=0;
     coords.forEach(({x,y,w,h,rest},i)=>{
       const t=last=clamp((elapsed-i*interval)/880);
       const angle=Math.PI*smooth(t),up=Math.sin(angle);
       if(t>=.53)buttons[i].classList.add('open');
       if(useGPU)gfx.add(x,y-up*h*.075,w*(1+up*.1),h*(1+up*.1),rest-.062*up,angle,up*.18,1,up,i+1);
       else flips[i].style.transform='translateY('+(-7.5*up)+'%) rotateZ('+(-.062*up)+'rad) rotateY('+angle+'rad) scale('+(1+up*.1)+')'
     });
     if(useGPU)gfx.paint();
     if(last>=1){finish();return}
     raf=requestAnimationFrame(flip);timer=setTimeout(flip,65)
   }
   flip()
 }).catch(finish)
}
$('draw').onclick=()=>{
 if(shuffle||flights.length)return;
 snap=null;drag=null;pos=Math.round(pos);fan.classList.remove('drag');
 if(picked.length<spread.count){randomDeal();return}
 finishFlights();
 if(picked.length!==spread.count||new Set(picked).size!==spread.count)return;
 const r=reading=makeReading();if(auto)storeRecord(r);
 document.body.classList.remove('selecting');$('picking').hidden=true;const view=$('reading');view.hidden=false;
 view.innerHTML='<div class="kicker" lang="en">Your reading</div><h2>'+r.spreadName+'</h2><p style="margin:10px auto 0;max-width:630px">'+esc(r.question||spread.desc)+'</p><p class="muted">'+esc(opts(r))+'</p>'+tableHTML(r)+'<div class="row" id="ritual"><span id="phase" role="status">静心片刻</span><button id="skip">直接揭晓</button></div><div class="row" id="readingActions" hidden><button class="action" id="note">写笔记</button><button class="action" id="copy">复制结果</button><button class="primary" id="again">重新抽牌</button></div>';
 window.scrollTo(0,0);
 reveal(view,r);
 $('copy').onclick=()=>copyRecord(r);$('note').onclick=()=>note(r,false);
 $('again').onclick=()=>{currentFlip?.();view.hidden=true;view.innerHTML='';question='';options=[];document.body.classList.add('selecting');$('picking').hidden=false;reset(true);window.scrollTo(0,0)}
};
function historyPanel(limit=12){
 modal('抽牌记录','<p>仅保存在当前浏览器</p><div class="filters" style="margin-top:12px"><button id="backup">导出记录</button><button id="import">导入记录</button><input type="file" accept=".json" hidden id="file"></div><div id="entries"></div>');
 $('backup').onclick=()=>{
 if(!records.length)return toast('还没有记录');
 let link=document.createElement('a');link.download='无妄塔罗记录.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(records)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
 };
 $('import').onclick=()=>$('file').click();
 $('file').onchange=async e=>{
 try{
 const file=e.target.files[0];if(!file)return;if(file.size>6e6)throw Error();
 const data=JSON.parse(await file.text()),seen=new Set(records.map(r=>r.id)),extra=[];
 for(const r of (Array.isArray(data)?data:data.readings)){
 if(!r.id||!Number.isFinite(r.ts)||!Array.isArray(r.cards)||!r.cards.length||r.cards.length>7)throw Error();
 if(seen.has(String(r.id)))continue;
 seen.add(String(r.id));const cards=r.cards.map(c=>{if(!Number.isInteger(c.cardId)||!deck[c.cardId])throw Error();return {...deck[c.cardId],cardId:c.cardId,position:String(c.position||''),orientation:c.orientation==='down'?'down':'up'}});
 extra.push({id:String(r.id),ts:r.ts,cards,...Object.fromEntries(['optA','optB','optC','question','spread','spreadName','note'].map(k=>[k,String(r[k]||'')]))})
 }
 const next=[...records,...extra].sort((a,b)=>b.ts-a.ts);if(!save(key,next))return toast('存储空间不足');records=next;historyPanel();toast('已导入 '+extra.length+' 条记录')
 }catch{toast('无法读取，请使用无妄塔罗导出的 JSON 文件')}
 };
 if(!records.length){$('entries').textContent='还没有抽牌记录。';return}
 let shown=0;
 function more(){
 records.slice(shown,shown+12).forEach(r=>{
 let e=document.createElement('div');e.className='entry';
 const cards=ordered(r);
 e.innerHTML='<div class="row"><span>'+esc(r.spreadName)+'</span><p>'+localDate(r.ts)+'</p></div>'+esc(r.question)+'<p>'+esc(opts(r))+'</p>'+tableHTML(r,true)+'<div style="white-space:pre-wrap;margin:8px 0">'+esc(r.note)+'</div><div class="row"><button>写笔记</button><button>复制结果</button><button>删除</button></div>';
 e.querySelectorAll('.memory button').forEach((b,i)=>b.onclick=()=>detail(cards[i],()=>historyPanel(shown)));
 const [a,b,c]=e.lastChild.children;a.onclick=()=>note(r,true);b.onclick=()=>copyRecord(r);
 c.onclick=()=>{if(c.textContent==='删除'){c.textContent='确认删除？';setTimeout(()=>c.textContent='删除',3000);return}const next=records.filter(x=>x!==r);if(save(key,next)){records=next;historyPanel()}else toast('删除失败')};
 $('entries').append(e)
 });
 shown+=12;if(records.length>shown){const next=document.createElement('button');next.textContent='加载更多';next.className='action';next.onclick=()=>{next.remove();more()};$('entries').append(next)}
 }
 do{more();if(shown<limit)$('entries').querySelector(':scope > button')?.remove()}while(shown<limit&&shown<records.length)
}
$('records').onclick=()=>historyPanel();

motionStatus();reset();
initGPU();
