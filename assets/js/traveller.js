// One character keeps its size from the studio shelf to the last desk.
(() => {
 const motionStylesheet = document.createElement('link');
 motionStylesheet.rel = 'stylesheet';
 motionStylesheet.href = 'assets/css/cat-motion.css';
 document.head.append(motionStylesheet);
 const route = document.querySelector('#journey');
 const lane = document.querySelector('#walkway-stage');
 const hero = document.querySelector('#traveller');
 const shadow = lane.querySelector('.paw-shadow');
 const image = hero.querySelector('img');
 // Each cell contains the complete cat at one point in the gait.
 const walkRig = document.createElement('canvas');
 walkRig.className = 'cat-walk-rig';
 walkRig.width = 600;
 walkRig.height = 514;
 walkRig.setAttribute('aria-hidden', 'true');
 hero.querySelector('.traveller-facing').append(walkRig);
 const dustLayer = document.createElement('div');
 dustLayer.className = 'stride-dust';
 dustLayer.setAttribute('aria-hidden', 'true');
 lane.append(dustLayer);
 const frames = {
  idle: 'assets/studio/developer-cat.png',
  stride: 'assets/studio/developer-cat-stride.png',
  jump: 'assets/studio/developer-cat-jump.png',
  workstation: 'assets/studio/developer-cat-workstation.png'
 };
 const frameImages = Object.fromEntries(Object.entries(frames).map(([name,src]) => {
  const frame = new Image(); frame.src = src; return [name,frame];
 }));
 let activeFrame = '';
 let displayedWalkFrame = -1;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const stops = chapters.flatMap((chapter, ci) => chapter.stages.map((_, si) => ({
  chapter: ci,
  x: window.studioWalkway.stopX(chapter,si)
 })));
 const mix = (a,b,t) => a + (b-a)*t;
 const limit = n => Math.max(0, Math.min(1,n));
 const ease = t => t*t*(3-2*t);
 let position = 0, destination = -1, animation = 0, direction = 1;
 const timing = window.studioJourneyTiming = {leap:992, crossing:976, walkLoop:720};
 const walkFrameCount = 6;
 let lastFoot = null, shelf = null, lastStride = -1, walkStarted = 0;

 function clearDust() {
  dustLayer.replaceChildren();
  lastStride = -1;
 }

 function kickDust(foot, g, stride) {
  if (reduced.matches) return;
  // The forward sole lands at x=186 or 179 in the 256px cell.
  const soleX = stride % 2 ? 179 : 186;
  const puff = document.createElement('i');
  puff.className = 'stride-dust-puff';
  puff.style.left = (foot.x - g.laneLeft + (soleX / 256 - .5) * direction * g.h) + 'px';
  puff.style.top = (foot.y - g.laneTop - g.h * .032) + 'px';
  puff.style.setProperty('--dust-start', (-2 * direction) + 'px');
  puff.style.setProperty('--dust-mid', (-7 * direction) + 'px');
  puff.style.setProperty('--dust-end', (-15 * direction) + 'px');
  puff.style.setProperty('--dust-scale', Math.max(.72, Math.min(1.18, g.h / 120)));
  puff.addEventListener('animationend', () => puff.remove(), {once:true});
  dustLayer.append(puff);
 }

 function setFrame(name) {
  if (name === activeFrame) return;
  activeFrame = name;
  image.src = frames[name];
 }

 function paintWalkFrame(frameIndex) {
  if (frameIndex === displayedWalkFrame) return;
  const master = frameImages.stride;
  if (!master.naturalWidth || !master.naturalHeight) return;
  // The atlas is six equal square cells. Draw a complete, unmodified pose so
  // hands, tablet, body, and feet remain one authored silhouette.
  const ctx = walkRig.getContext('2d');
  const cell = master.naturalHeight;
  const height = walkRig.height, width = height, inset = (walkRig.width-width)/2;
  ctx.clearRect(0,0,walkRig.width,walkRig.height);
  ctx.drawImage(master,frameIndex * cell,0,cell,cell,inset,0,width,height);
  displayedWalkFrame = frameIndex;
  hero.dataset.walkFrame = String(frameIndex);
 }

 function geometry() {
  const bounds = lane.getBoundingClientRect();
  const ledge = route.querySelector('.cat-ledge')?.getBoundingClientRect();
  if (ledge?.width) {
   shelf = {x:ledge.left + ledge.width/2 + route.scrollLeft, y:ledge.bottom - 4};
  }
  return {
   width:bounds.width, ground:bounds.top + bounds.height*.85,
   laneLeft:bounds.left+lane.clientLeft, laneTop:bounds.top+lane.clientTop,
   w:hero.offsetWidth, h:hero.offsetHeight,
   shelf:shelf || {x:bounds.width*.84, y:bounds.top*.38},
   header:route.getBoundingClientRect().top,
   workstation:(() => { const foot=window.studioWalkway.workstationFoot(bounds.width,bounds.height); return {x:foot.x,y:bounds.top+foot.y}; })()
  };
 }

 function leap(start, end, t, g) {
  const height = Math.min(82, Math.max(12, (Math.min(start.y,end.y) - g.h - g.header)*.8));
  // A short push-off gives way to a gravity-led descent. Rewinding follows the same arc.
  const fall = start.y < end.y ? t*t : 1-(1-t)*(1-t);
  return {x:mix(start.x,end.x,t), y:mix(start.y,end.y,fall)-Math.sin(t*Math.PI)*height};
 }

 function footAt(value, g) {
  if (value <= 0) return g.shelf;
  if (value >= stops.length-1) return g.workstation;
  const i = Math.floor(value), t = value-i;
  const a = stops[i], b = stops[Math.min(i+1,stops.length-1)];
  if (i === 0) {
   return leap(g.shelf,{x:b.x*g.width,y:g.ground},t,g);
  }
  const end = i+1 === stops.length-1 ? g.workstation : {x:b.x*g.width,y:g.ground};
  return {x:mix(a.x*g.width,end.x,t),y:mix(g.ground,end.y,t)};
 }

 function paint(value, g, moving=false, directFoot=null, jumping=false) {
  position = value;
  const foot = directFoot || footAt(value,g);
  const inAir = jumping || (value>0 && value<1);
  const onShelf = !inAir && value===0;
  lastFoot = foot;
  const walkElapsed = moving ? Math.max(0,performance.now()-walkStarted) : 0;
  const walkFrame = Math.floor(walkElapsed / (timing.walkLoop / walkFrameCount)) % walkFrameCount;
  const workstation = !moving && value===stops.length-1;
  const pose = workstation ? 'workstation' : inAir ? 'jumping' : moving ? 'walking' : 'idle';
  const facing = inAir ? -direction : onShelf || workstation ? 1 : direction;
  setFrame(workstation ? 'workstation' : inAir ? 'jump' : 'idle');
  hero.dataset.pose = pose;
  if (pose === 'walking') paintWalkFrame(walkFrame);
  hero.style.visibility = workstation ? 'hidden' : 'visible';
  hero.style.transform = 'translate3d('+(foot.x-g.w/2)+'px,'+(foot.y-g.h)+'px,0)';
  hero.style.setProperty('--facing',facing);
  if (pose === 'walking' && !reduced.matches && (walkFrame === 0 || walkFrame === 3)) {
   const strike = Math.floor(walkElapsed / timing.walkLoop) * 2 + (walkFrame === 3 ? 1 : 0);
   if (strike !== lastStride) {
    kickDust(foot,g,strike);
    lastStride = strike;
   }
  }
  const nearGround = limit(1-(g.ground-foot.y)/Math.max(1,g.h*1.7));
  shadow.style.left = foot.x+'px';
  shadow.style.opacity = onShelf || workstation ? '0' : nearGround*.72;
  window.studioWalkway.render(value,moving);
 }

 let activeJourney = null;

 function settleActiveJourney(status) {
  if (!activeJourney) return;
  const pending = activeJourney;
  activeJourney = null;
  pending.resolve({ status, index: pending.index, immediate: false });
  lane.dispatchEvent(new CustomEvent('studiojourney:' + status, {
   detail: { index: pending.index, status, immediate: false }
  }));
 }

 window.setStudioJourney = (index,{animate=false}={}) => {
  index = Math.max(0,Math.min(stops.length-1,index));
  cancelAnimationFrame(animation);
  animation = 0;
  settleActiveJourney('cancelled');
  clearDust();
  const g = geometry(), from = position;
  const immediate = destination<0 || !animate || reduced.matches || index===from;
  destination = index;
  if (immediate) {
   paint(index,g);
   const detail = { status: 'settled', index, immediate: true };
   lane.dispatchEvent(new CustomEvent('studiojourney:settled', { detail }));
   return Promise.resolve(detail);
  }

  direction = index>from ? 1 : -1;
  const fromStop = stops[Math.round(from)], toStop = stops[index];
  const skipChapters = fromStop.chapter!==toStop.chapter && Math.abs(index-from)>1.01;
  const start = lastFoot || footAt(from,g), end = footAt(index,g);
  const skipLeap = skipChapters && (from<1 || index===0);
  const boundary = fromStop.chapter !== toStop.chapter;
  const duration = from<1 || index===0 ? timing.leap : boundary ? timing.crossing :
   640 + 840*Math.min(1,Math.abs(end.x-start.x)/g.width);
  const started = performance.now();
  walkStarted = started;
  return new Promise(resolve => {
   const journey = { index, resolve };
   activeJourney = journey;
   function frame(now) {
    if (activeJourney !== journey) return;
    const t = limit((now-started)/duration);
    if (t===1) {
     animation = 0;
     paint(index,g);
     settleActiveJourney('settled');
     return;
    }
    const p = ease(t);
    if (skipChapters) {
     const foot = skipLeap ? leap(start,end,p,g) : {x:mix(start.x,end.x,p),y:mix(start.y,end.y,p)};
     paint(index,g,true,foot,skipLeap);
    } else {
     paint(mix(from,index,p),g,true);
    }
    animation = requestAnimationFrame(frame);
   }
   animation = requestAnimationFrame(frame);
  });
 };

 function reposition() {
  clearDust();
  if (destination>=0) window.setStudioJourney(destination);
 }
 addEventListener('resize',reposition);
 reduced.addEventListener('change',reposition);
 // A short landscape viewport can require reading the cover vertically.
 route.addEventListener('scroll',event=>{
  if (destination===0 && position===0 && event.target.matches('#c1 .screen')) reposition();
 },true);

 const roomImage = new Image();
 roomImage.src = 'assets/studio/studio-master.png';
 let artworkReady = false;
 const artwork = Promise.all([roomImage.decode(),window.studioWalkway.ready,...Object.values(frameImages).map(frame=>frame.decode())]).then(()=>{artworkReady=true;});
 function printScenery() {
  document.querySelectorAll('#print-journey .print-walkway').forEach(strip=>{
   const canvas = strip.querySelector('canvas'), index = Number(strip.dataset.position);
   const width = 1440, height = 94;
   window.studioWalkway.draw(canvas,index,width,height,1);
   const ctx = canvas.getContext('2d');
   const ending = index===stops.length-1;
   if (index!==0 && !ending) {
    const printImage=frameImages.idle, h=height*.81, w=h*printImage.naturalWidth/printImage.naturalHeight;
    const x=width*stops[index].x, ground=height*.85;
    ctx.save();ctx.fillStyle='#51351f32';ctx.beginPath();ctx.ellipse(x,ground,w*.31,h*.038,0,0,Math.PI*2);ctx.fill();
    ctx.drawImage(printImage,x-w/2,ground-h,w,h);ctx.restore();
   }
   // Chromium flattens a printed canvas onto white. Paint the same slice of
   // the room underneath the props so the PDF floor continues across the seam.
   const slide=strip.closest('.print-screen'), worldHeight=900-48, stripTop=worldHeight-height;
   const artWidth=Math.max(width*(ending?2.65:1),worldHeight*1.74);
   const left=(width-artWidth)*(ending?1:.5), top=worldHeight-height*.15-artWidth*.56;
   slide.style.setProperty('--print-art-width',artWidth+'px');
   slide.style.setProperty('--print-art-left',left+'px');
   slide.style.setProperty('--print-art-top',top+'px');
   ctx.save();
   ctx.globalCompositeOperation='destination-over';
   const light=ctx.createLinearGradient(0,0,width,0);
   for(const [offset,alpha] of [[0,.72],[.31,.26],[.56,0],[1,.14]]) light.addColorStop(offset,'rgba(248,246,237,'+alpha+')');
   ctx.fillStyle=light;ctx.fillRect(0,0,width,height);
   ctx.drawImage(roomImage,left,top-stripTop,artWidth,artWidth*roomImage.naturalHeight/roomImage.naturalWidth);
   ctx.restore();
  });
 }
 window.prepareJourneyPrint = () => {
  if (artworkReady) { printScenery(); return Promise.resolve(); }
  return artwork.then(printScenery);
 };
})();
