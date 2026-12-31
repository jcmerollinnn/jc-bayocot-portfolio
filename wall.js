import photos from './photos.js';

const $ = selector => document.querySelector(selector);
const wall = $('#wall'), spot = $('#spot'), viewer = $('#viewer'), hero = $('.print img');
const photoFrame=$('.photo-frame');
const resizeTiming={duration:250,easing:'cubic-bezier(.2,.82,.24,1)'};
// Keep the incoming photograph opaque and dissolve the old print over it.
// A new input can interrupt a dissolve without accumulating image layers.
function dissolve(img,duration){
 const parent=img.parentElement;
 parent.querySelector('.outgoing')?.remove();
 if(reduced.matches||!img.naturalWidth)return;
 const old=img.cloneNode();
 old.className='outgoing';
 old.alt='';
 old.setAttribute('aria-hidden','true');
 img.after(old);
 const fade=old.animate([{opacity:1},{opacity:0}],{duration,easing:'ease-out'});
 fade.onfinish=()=>old.remove();
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const source = (p,w) => p.src+'?auto=format&w='+w+'&q=80';
const clamp = (n,min,max) => Math.max(min, Math.min(n,max));
let index = -1, selected = -1, frame, x, y, targetX, targetY, swipe, noticeTimer;
const paths = {
 Previous:'M15 5l-7 7 7 7', Next:'M9 5l7 7-7 7',
 Like:'M12 21 3 12C-3 5 6-1 12 6 18-1 27 5 21 12Z',
 Save:'M5 21V5Q5 3 7 3H17Q19 3 19 5V21L12 16Z',
 Share:'M12 15V2M7 7l5-5 5 5M4 11v10h16V11',
 Download:'M12 2v14m-5-5 5 5 5-5M4 17v4h16v-4',
 Close:'M5 5l14 14M19 5 5 19'
};
for(const el of viewer.querySelectorAll('[aria-label]')){
 el.title=el.ariaLabel;
 el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[el.title]+'"/></svg>';
}
// Use one clock for the sparse first prints, focal print and fill-in.
let opening=true,firstReady=0,featureTimer,featureAnimation;
const reveals=new Set();
function handOff(){
 opening=false;
 clearTimeout(featureTimer);
}
function finishIntro(){
 handOff();
 featureAnimation?.cancel();
 for(const animation of reveals)animation.cancel();
 reveals.clear();
}
function featureCenter(){
 if(!opening||viewer.open||index>=0||scrollY>innerHeight*.35||reduced.matches||document.hidden)return;
 if(!width){featureTimer=setTimeout(featureCenter,16);return}
 const cx=width/2,cy=height/2;
 const distance=t=>Math.hypot(t.x-cx,t.y-cy);
 const ready=tiles.filter(t=>t.img.naturalWidth>0);
 const closest=ready.find(t=>t===tiles[coverIndex])??ready.sort((a,b)=>distance(a)-distance(b))[0];
 if(!closest)return;
 handOff();
 preview(tiles.indexOf(closest),cx,cy);
 positionSpot();
 featureAnimation=spot.animate([
  {scale:.42,opacity:0},{scale:1,opacity:1}
 ],{duration:420,easing:'cubic-bezier(.22,.64,.26,1)'});
}
function reveal(button,i){
 if(reduced.matches||viewer.open||scrollY>innerHeight*.35||document.hidden)return;
 const now=performance.now();
 if(!firstReady){
  if(!opening)return;
  firstReady=now;
  featureTimer=setTimeout(featureCenter,120);
 }
 // Let scattered prints lead, then fill the gaps as the center comes into focus.
 const rank=i*19%photos.length;
 const delay=rank<16?rank*6:150+(rank-16)*5;
 const elapsed=now-firstReady;
 if(elapsed>=delay+440)return;
 const animation=button.animate([
  {scale:.38,opacity:0},{scale:1,opacity:1}
 ],{duration:440,delay:delay-elapsed,fill:'backwards',easing:'cubic-bezier(.22,.62,.32,1)'});
 reveals.add(animation);
 animation.onfinish=()=>reveals.delete(animation);
}
reduced.addEventListener('change',finishIntro);
for(const type of ['pointerdown','keydown']){
 window.addEventListener(type,handOff,{once:true,passive:true,capture:true});
}
const tiles=photos.map((photo,i)=>{
 const button=document.createElement('button'), img=new Image();
 button.ariaLabel='Open '+photo.title;
 img.alt=''; img.draggable=false;
 // The local contact sheet keeps the opening independent of network latency.
 img.onload=()=>{img.onload=null;reveal(button,i)};
 img.src='contact-preview.svg#p'+i;
 const thumbnail=new Image();
 let retries=0;
 thumbnail.onerror=()=>{
  if(retries<3)setTimeout(()=>{thumbnail.src=source(photo,360)},1200*2**retries++);
 };
 thumbnail.onload=()=>{
  img.src=thumbnail.src;
  if(index===i)spot.querySelector('img').src=thumbnail.src;
  if(selected===i&&hero.src.includes('contact-preview.svg'))hero.src=thumbnail.src;
 };
 thumbnail.src=source(photo,360);
 button.append(img); wall.append(button);
 button.onclick=e=>{if(!e.detail)openPhoto(i)};
 button.onfocus=()=>{if(button.matches(':focus-visible')&&!viewer.open) preview(i)};
 return {button,img};
});
// Interleave shoots so adjacent tiles come from different days.
const order=photos.map((_,i)=>i*17%photos.length);
const coverIndex=photos.findIndex(p=>p.id==='KXHepX7W0nA'); // Under the hood
// Keep a world position per print. Only the camera offset changes on selection.
let width,height,periodX,periodY,panX=0,panY=0,anchor=-1,travel;
const wrap=(v,size)=>v-size*Math.floor(v/size);
const nearest=(v,size)=>v-size*Math.round(v/size);
const translate=(a,b)=>'translate3d('+a+'px,'+b+'px,0)';
let rowPitch,driftFrame,previousTime,settle,visible=false;
const speeds=[3.6,-9.2,4.5,-8.7,10.3,-5.7,5.1,-6.6];
function alignRows(){
 const target=Math.round(panY/rowPitch)*rowPitch;
 if(reduced.matches){panY=target;settle=null;return}
 settle={start:performance.now(),from:panY,target};
}
function drift(now){
 driftFrame=0;
 if(!visible||document.hidden||viewer.open||reduced.matches||!rowPitch)return;
 const dt=previousTime?Math.min(50,now-previousTime)/1000:0;
 previousTime=now;
 if(settle){
  const progress=clamp((now-settle.start)/380,0,1);
  panY=settle.target+(settle.from-settle.target)*(1-progress)**3;
  if(progress===1)settle=null;
 }
 if(!wall.matches(':has(:focus-visible)'))for(const t of tiles)t.x=wrap(t.x+t.speed*dt,periodX);
 if(index<0)paint();
 else if(!frame)paint(x,y,previewWidth,previewHeight,index);
 driftFrame=requestAnimationFrame(drift);
}
function resume(){
 cancelAnimationFrame(driftFrame);
 previousTime=0;
 if(reduced.matches&&!viewer.open&&rowPitch){
  alignRows();paint();return;
 }
 driftFrame=requestAnimationFrame(drift);
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(wall);
document.addEventListener('visibilitychange',resume);
reduced.addEventListener('change',resume);
function layout(){
 const W=width=wall.clientWidth,H=height=wall.clientHeight;
 const rows=clamp(Math.round(Math.sqrt(photos.length*H/W*1.08)),4,12);
 // Keep the cover in the middle row so opening it only needs a short pan.
 if(coverIndex>=0){
  const middle=Math.floor(rows/2);
  const slot=Math.floor((Math.round(middle*tiles.length/rows)+Math.round((middle+1)*tiles.length/rows))/2);
  const previous=order.indexOf(coverIndex);
  [order[previous],order[slot]]=[order[slot],order[previous]];
 }
 const gap=W<600?4:7,h=(H+gap)/rows-gap;
 periodX=W+gap; periodY=H+gap;rowPitch=h+gap;settle=null;
 for(let r=0;r<rows;r++){
  const row=order.slice(Math.round(r*tiles.length/rows),Math.round((r+1)*tiles.length/rows));
  const weights=row.map(i=>photos[i].ratio);
  const unit=(W-gap*(row.length-1))/weights.reduce((s,v)=>s+v);
  let left=0;
  row.forEach((i,j)=>{
   const t=tiles[i],w=unit*weights[j],top=r*(h+gap);
   Object.assign(t,{x:left+w/2,home:left+w/2,speed:speeds[r%speeds.length],y:top+h/2,w,h});
   Object.assign(t.button.style,{left:left+'px',top:top+'px',width:w+'px',height:h+'px'});
   left+=w+gap;
  });
 }
 if(viewer.open){render();centerOn(selected);return}
 resume();
 if(anchor>=0){panX=W/2-tiles[anchor].x;panY=Math.round((H/2-tiles[anchor].y)/rowPitch)*rowPitch}
 reset();
}
// Render only the slivers crossing the viewport seams. Copies have no tab stops.
// Measure the separate silhouettes once, ignoring the entrance animation.
function viewerBounds(base){
 const detail=$('.detail'),rect=detail.getBoundingClientRect();
 const parts=detail.querySelectorAll('.browse,#genre,#photo-title,.photo-frame,.tools,#credit,.links');
 return Array.from(parts,el=>{
  const left=rect.left-base.left+el.offsetLeft,top=rect.top-base.top+el.offsetTop;
  const breathingRoom=el===photoFrame||width<600?0:12;
  return {left:left-breathingRoom,top,right:left+el.offsetWidth+breathingRoom,bottom:top+el.offsetHeight};
 });
}
// Slide each overlapping photograph out along its own ray. Vary the clearance
// by print so adjacent edges don't form a straight frame around the controls.
function clearViewer(bounds,t,i,px,py,dx,dy){
 const gap=width<600?8+i*7%10:20+(i*37%35)*Math.min(1,width/960);
 const padX=t.w/2+gap,padY=t.h/2+gap;
 const length=Math.hypot(dx,dy)||1;
 const ux=dx/length||.001,uy=dy/length||.001;
 let move=0;
 for(const r of bounds){
  const x=((ux>0?r.right+padX:r.left-padX)-px)/ux;
  const y=((uy>0?r.bottom+padY:r.top-padY)-py)/uy;
  const entryX=((ux>0?r.left-padX:r.right+padX)-px)/ux;
  const entryY=((uy>0?r.top-padY:r.bottom+padY)-py)/uy;
  const exit=Math.min(x,y);
  if(Math.max(entryX,entryY)<=exit)move=Math.max(move,exit);
 }
 return translate(ux*move,uy*move);
}
const seams=[];
function paint(cx=-10000,cy=-10000,w=0,h=0,active=-1,bounds=null,extraX=0,extraY=0){
 let used=0;

 const draw=(t,i,px,py,original)=>{
  let img=t.img;
  if(original){
   const pos=(px-t.home)+'px '+(py-t.y)+'px';
   if(t.position!==pos){t.button.style.translate=pos;t.position=pos}
  }else{
   let copy=seams[used++];
   if(!copy){
    copy=document.createElement('div');copy.className='seam';
    copy.setAttribute('aria-hidden','true');copy.append(new Image());
    wall.append(copy);seams.push(copy);
   }
   copy.hidden=false;img=copy.firstChild;
   if(t.img.naturalWidth&&img.src!==t.img.src)img.src=t.img.src;
   img.style.visibility=t.img.naturalWidth?'':'hidden';
   copy.style.width=t.w+'px';copy.style.height=t.h+'px';
   copy.style.transform=translate(px-t.w/2,py-t.h/2);
  }
  const dx=px-cx,dy=py-cy;
  const distance=Math.max(Math.abs(dx)/(w/2+t.w*.48),Math.abs(dy)/(h/2+t.h*.48));
  const k=Math.max(0,1.12-distance)/Math.max(.08,distance);
  const offset=bounds?clearViewer(bounds,t,i,px,py,dx,dy):translate(dx*k,dy*k);
  const transform=offset+' rotate('+((i*7)%11-5)*.25+'deg)';
  if(!original||t.transform!==transform){img.style.transform=transform;if(original)t.transform=transform}
  if(!original||t.active!==(i===active)){img.style.opacity=i===active?'0':'1';if(original)t.active=i===active}
 };
 tiles.forEach((t,i)=>{
  const px=wrap(t.x+panX,periodX),py=wrap(t.y+panY,periodY);
  const sx=px<t.w/2+Math.max(0,extraX)?periodX:px+t.w/2>width+Math.min(0,extraX)?-periodX:0;
  const margin=bounds?(innerHeight-height)/2+32:0;
  const sy=py<t.h/2+margin+Math.max(0,extraY)?periodY:py+t.h/2>height-margin+Math.min(0,extraY)?-periodY:0;
  draw(t,i,px,py,true);
  if(sx)draw(t,i,px+sx,py,false);
  if(sy)draw(t,i,px,py+sy,false);
  if(sx&&sy)draw(t,i,px+sx,py+sy,false);
 });
 for(;used<seams.length;used++)seams[used].hidden=true;
}
let lastTime,previewWidth,previewHeight;
// Independent translation keeps the scale origin fixed at the photo center.
function positionSpot(){
 spot.style.translate='calc('+x+'px - 50%) calc('+y+'px - 50%)';
}
function follow(time){
 const dt=Math.min(60,time-(lastTime||time-16));
 lastTime=time;frame=0;
 const a=reduced.matches?1:1-Math.exp(-dt/48);
 x+=(targetX-x)*a;y+=(targetY-y)*a;
 positionSpot();
 paint(x,y,previewWidth,previewHeight,index);
 if(Math.hypot(targetX-x,targetY-y)>.2)frame=requestAnimationFrame(follow);
}
function preview(i,cx=wrap(tiles[i].x+panX,periodX),cy=wrap(tiles[i].y+panY,periodY)){
 if(viewer.open)return;
 const p=photos[i];
 const h=Math.min(width<600?240:280,height*.74,width*.69/p.ratio),w=h*p.ratio;
 targetX=clamp(cx,w/2+6,width-w/2-6);targetY=clamp(cy,h/2+6,height-h/2-6);
 if(index!==i){
  const pic=spot.querySelector('img');
  if(index>=0)dissolve(pic,165);
  else spot.querySelector('.outgoing')?.remove();
  pic.src=tiles[i].img.src;
  spot.querySelector('small').textContent=p.category;
  spot.querySelector('strong').textContent=p.title;
  spot.style.width=w+'px';spot.style.height=h+'px';
  previewWidth=w;previewHeight=h;
  if(index<0){x=targetX;y=targetY}
  index=i;spot.hidden=false;
 }
 if(!frame)frame=requestAnimationFrame(follow);
}
function reset(){
 cancelAnimationFrame(frame);frame=0;lastTime=0;index=-1;spot.hidden=true;
 paint();
}
function hit(cx,cy,sticky){
 let best=Infinity,result=0;
 tiles.forEach((t,i)=>{
  const dx=Math.abs(nearest(cx-t.x-panX,periodX))-t.w/2;
  const dy=Math.abs(nearest(cy-t.y-panY,periodY))-t.h/2;
  const d=Math.max(0,dx)**2+Math.max(0,dy)**2-(sticky&&index===i?81:0);
  if(d<best){result=i;best=d}
 });
 return result;
}
wall.onpointermove=e=>{
 if(e.pointerType!=='mouse'||viewer.open)return;
 handOff();
 const rect=wall.getBoundingClientRect(),cx=e.clientX-rect.left,cy=e.clientY-rect.top;
 preview(hit(cx,cy,true),cx,cy);
};
wall.onclick=e=>{
 if(!e.detail)return;
 const rect=wall.getBoundingClientRect();
 const area=spot.getBoundingClientRect();
 const onPreview=index>=0&&e.clientX>=area.left&&e.clientX<=area.right&&e.clientY>=area.top&&e.clientY<=area.bottom;
 const i=onPreview?index:hit(e.clientX-rect.left,e.clientY-rect.top,true);
 openPhoto(i,e.clientX,e.clientY);
};
wall.onpointerleave=e=>{if(e.pointerType==='mouse'&&!viewer.open)reset()};
wall.onfocusout=()=>{if(!viewer.open&&!wall.matches(':hover'))reset()};
const key=action=>'jc:'+action+':'+photos[selected].id;
const buttons=Object.fromEntries([...viewer.querySelectorAll('button')].map(b=>[b.title,b]));
function notice(text){
 clearTimeout(noticeTimer);
 $('output').textContent=text;
 noticeTimer=setTimeout(()=>$('output').textContent='',2400);
}
let upgradeTimer;
function render(changing=false){
 const p=photos[selected],mobile=innerWidth<=700;
 const h=Math.min(innerHeight*.53,Math.max(112,innerHeight-(mobile?340:285)),(innerWidth-(mobile?40:200))/p.ratio);
 if(changing)dissolve(hero,240);
 else photoFrame.querySelector('.outgoing')?.remove();
 photoFrame.style.height=h+'px';photoFrame.style.width=h*p.ratio+'px';
 hero.alt=p.title;hero.src=tiles[selected].img.src;
 // Move the already decoded thumbnail first. Upgrade after the first frames.
 clearTimeout(upgradeTimer);
 upgradeTimer=setTimeout(async()=>{
  const full=new Image();
  full.src=source(p,Math.min(1800,Math.ceil(h*p.ratio*devicePixelRatio*1.4)));
  try{await full.decode()}catch{return}
  if(viewer.open&&photos[selected]===p)hero.src=full.src;
 },reduced.matches?0:160);
 $('#genre').textContent=p.category;
 $('#photo-title').textContent=p.title;
 $('#credit').textContent='JC Bayocot · Published '+p.year;
 $('.links a').href=p.link;
 $('.links a:last-child').href='mailto:bayocotjc@gmail.com?subject='+encodeURIComponent('Photo inquiry — '+p.title)+'&body='+encodeURIComponent(p.link);
 $('[aria-label="Download"]').href=p.download;
 for(const name of ['Like','Save']){
  try{buttons[name].ariaPressed=String(localStorage.getItem(key(name))==='1')}
  catch{buttons[name].ariaPressed='false'}
 }
 notice('');
}
// If someone swipes during a pan, start at the visible position.
function stopTravel(){
 if(!travel)return;
 const matrix=new DOMMatrix(getComputedStyle(wall).transform);
 panX+=matrix.m41;panY+=matrix.m42;
 travel.cancel();travel=null;
}
function centerOn(i,from,animate=false,previousSize=null){
 stopTravel();
 photoFrame.getAnimations().forEach(a=>a.cancel());
 photoFrame.style.transform='none';
 const base=wall.getBoundingClientRect(),to=photoFrame.getBoundingClientRect();
 const cx=to.x+to.width/2,cy=to.y+to.height/2;
 const startX=panX,startY=panY;
 const dx=nearest(cx-base.x-tiles[i].x-startX,periodX);
 const dy=nearest(cy-base.y-tiles[i].y-startY,periodY);

 anchor=i;
 panX=startX+dx;panY=startY+dy;
 // Lay out the swept area once. Chrome can then move both layers together
 // without changing the positions or image sources of 59 tiles every frame.
 const scene=[cx-base.x,cy-base.y,0,0,i,viewerBounds(base)];
 const moving=animate&&!reduced.matches;
 paint(...scene,moving?dx:0,moving?dy:0);
 if(!moving)return;
 const timing=from
  ? {duration:clamp(740+Math.hypot(dx,dy)*.26,760,980),easing:'cubic-bezier(.25,.39,.27,1)'}
  : {duration:580,easing:'cubic-bezier(.18,.76,.23,1)'};
 travel=wall.animate([{transform:translate(-dx,-dy)},{transform:translate(0,0)}],timing);
 const flight=travel;
 flight.onfinish=()=>{
  if(travel!==flight)return;
  travel=null;
  paint(...scene);
 };
 // Opening travels from the pointer. Browsing only changes the centered frame.
 if(from){
  const ax=from.x+from.width/2-cx,ay=from.y+from.height/2-cy;
  // A single transform keeps the center and both edges on the same timeline.
  const start=translate(ax,ay)+' scale('+from.width/to.width+','+from.height/to.height+')';
  photoFrame.animate([{transform:start},{transform:translate(0,0)+' scale(1,1)'}],timing);
 }else if(previousSize){
  if(Math.abs(previousSize.width-to.width)>.5||Math.abs(previousSize.height-to.height)>.5){
   const size=r=>({width:r.width+'px',height:r.height+'px'});
   photoFrame.animate([size(previousSize),size(to)],resizeTiming);
  }
  for(const label of viewer.querySelectorAll('#genre,#photo-title,#credit')){
   label.animate([{opacity:.3},{opacity:1}],{duration:230,easing:'ease-out'});
  }
 }
}
let cursor=null;
viewer.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse')cursor={x:e.clientX,y:e.clientY};
});
function openPhoto(i,clientX,clientY){
 cursor=index===i&&clientX!==undefined?{x:clientX,y:clientY}:null;
 if(viewer.open)return;
 const from=(index===i?spot:tiles[i].img).getBoundingClientRect();
 finishIntro();
 let origin=from;
 if(index!==i&&clientX!==undefined){
  origin={x:clientX+nearest(from.x+from.width/2-clientX,periodX)-from.width/2,
          y:clientY+nearest(from.y+from.height/2-clientY,periodY)-from.height/2,
          width:from.width,height:from.height};
 }
 cancelAnimationFrame(frame);frame=0;index=-1;spot.hidden=true;
 settle=null;selected=i;viewer.showModal();render();centerOn(i,origin,true);
}
function step(delta){
 if(!viewer.open)return;
 const oldSize=photoFrame.getBoundingClientRect();
 // Follow the visible row order, including the wrap into the adjacent row.
 selected=order[wrap(order.indexOf(selected)+delta,order.length)];
 render(true);centerOn(selected,null,true,oldSize);
}
buttons.Next.onclick=()=>step(1);
buttons.Previous.onclick=()=>step(-1);
buttons.Close.onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onclose=()=>{
 if(viewer.open)return;
 clearTimeout(upgradeTimer);
 stopTravel();
 photoFrame.style.transform='none';
 alignRows();reset();selected=-1;resume();
 const rect=wall.getBoundingClientRect();
 if(cursor&&cursor.x>=rect.left&&cursor.x<rect.right&&cursor.y>=rect.top&&cursor.y<rect.bottom){
  const x=cursor.x-rect.left,y=cursor.y-rect.top;
  preview(hit(x,y,false),x,y);
 }else if(matchMedia('(hover:hover)').matches&&document.activeElement?.matches('#wall button:focus-visible')){
  preview(tiles.findIndex(t=>t.button===document.activeElement));
 }
};
viewer.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
};
viewer.ontouchstart=e=>{swipe=e.touches.length===1?e.touches[0]:null};
viewer.ontouchend=e=>{
 if(!swipe)return;
 const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
 swipe=null;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){e.preventDefault();step(dx<0?1:-1)}
};
for(const name of ['Like','Save'])buttons[name].onclick=()=>{
 const enabled=buttons[name].ariaPressed!=='true';
 try{
  if(enabled)localStorage.setItem(key(name),'1');else localStorage.removeItem(key(name));
  buttons[name].ariaPressed=String(enabled);
  notice(enabled?(name==='Like'?'Liked':'Saved')+' on this device':'Removed from this device');
 }catch{notice('Storage unavailable')}
};
buttons.Share.onclick=async()=>{
 const p=photos[selected];
 try{
  if(navigator.share)await navigator.share({title:p.title,url:p.link});
  else{await navigator.clipboard.writeText(p.link);notice('Link copied')}
 }catch(err){if(err.name!=='AbortError')notice('Use the Unsplash link to share')}
};
new ResizeObserver(layout).observe(wall);
