// The same set is painted behind the live traveller and under each printed slide.
(() => {
 const canvas = document.querySelector('#walkway');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const items = chapters.flatMap((chapter, ci) => chapter.stages.map((stage, si) => ({chapter,ci,stage,si})));
 // The room itself is one continuous CSS backdrop.  This canvas only carries
 // moving foreground pieces, so it can never introduce a second desk/chair.
 const ready = Promise.resolve();
 const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
 function stopX(chapter,stageIndex) {
  if (chapter.id === 'c8') return .51;
  return .14 + .72 * stageIndex / Math.max(1,chapter.stages.length-1);
 }

 // Keep the final chair contact at one shared, scale-independent floor anchor.
 // room.css keeps the original desk chair at the same 27.5% / 82% landmark.
 function workstationFoot(w,h) {
  const room = getComputedStyle(document.documentElement);
  const percent = (name,fallback) => {
   const value = parseFloat(room.getPropertyValue(name));
   return Number.isFinite(value) ? value/100 : fallback;
  };
  return {x:w*percent('--room-floor-anchor-x',.275),y:h*percent('--room-floor-anchor-y',.82)};
 }

 const workstation = document.createElement('div');
 workstation.id = 'workstation-foreground';
 workstation.setAttribute('aria-hidden','true');
 workstation.innerHTML = '<img class="workstation-desk" src="assets/studio/desk.png" alt=""><img class="workstation-cat" src="assets/studio/developer-cat-workstation.png" alt="">';
 document.body.append(workstation);

 function updateWorkstation(position,moving=false) {
  // The desk enters over the last leg; the seated pose waits until the walker
  // reaches its contact point and the traveller hides.
  const reveal = clamp(position - (items.length - 2),0,1);
  workstation.classList.toggle('is-visible',reveal>0);
  workstation.classList.toggle('is-seated',!moving && position===items.length-1);
  workstation.style.setProperty('--workstation-reveal',reveal);
  const bounds = canvas.getBoundingClientRect();
  const foot = workstationFoot(bounds.width,bounds.height);
  // The foreground chair's wheels land on the exact contact point used by
  // traveller.js, even when the responsive lane height changes.
  workstation.style.bottom = Math.max(0,innerHeight - bounds.top - foot.y) + 'px';
 }

 function drawCheckpoint(ctx,x,y,mastHeight,clothWidth,offset,current,passed,label,finish,scale=1) {
  // Set the mast to one side of the paw contact so the cat can stand on its mark.
  ctx.save();
  ctx.translate(x,y);
  ctx.lineJoin='round';ctx.lineCap='round';
  const side=finish?1:-1;
  const pole=offset*side;
  const ink='#613f2c';
  ctx.beginPath();ctx.moveTo(finish?pole-8:0,0);ctx.lineTo(pole,0);
  ctx.strokeStyle='#795c4280';ctx.lineWidth=1.5;ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,current?4:2.5,current?2.4:1.5,0,0,Math.PI*2);
  ctx.fillStyle=current?'#e7a74e':'#957452';ctx.fill();
  ctx.translate(pole,0);
  if (scale !== 1) ctx.scale(scale,scale);
  ctx.beginPath();ctx.moveTo(0,1);ctx.lineTo(0,-mastHeight);
  ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke();
  const top=-mastHeight+2, height=clothWidth*.68;
  ctx.beginPath();ctx.moveTo(0,top);ctx.lineTo(side*clothWidth,top+1);
  ctx.lineTo(side*clothWidth*.80,top+height*.50);ctx.lineTo(side*clothWidth,top+height);
  ctx.lineTo(0,top+height);ctx.closePath();
  ctx.fillStyle=current?'#aa4023':passed?'#587566':'#fff1d4';ctx.fill();
  ctx.lineWidth=1.3;ctx.strokeStyle=ink;ctx.stroke();
  if(clothWidth>=17){
   ctx.fillStyle=current||passed?'#fff7e3':ink;
   ctx.font='bold '+Math.round(height*.83)+'px system-ui,sans-serif';
   ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillText(label,side*clothWidth*.40,top+height*.52);
  }
  ctx.beginPath();ctx.arc(0,-mastHeight, current?2.8:2,0,Math.PI*2);
  ctx.fillStyle=current?'#ffc96b':ink;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.stroke();
  ctx.restore();
 }

 const FLAG_ENLARGED_SCALE = 1.24;
 const FLAG_SCALE_DURATION = 240;
 const itemIndexByKey = new Map(items.map((item, idx) => [item.chapter.id + ':' + item.si, idx]));
 const flagScales = new Map();
 const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
 const getFlagScale = index => flagScales.get(index)?.value ?? 1;

 function stepFlagScales(now) {
  let active = false;
  for (const [idx, state] of flagScales) {
   if (reduced.matches || state.from === state.to) {
    state.value = state.to;
    if (state.to === 1) flagScales.delete(idx);
    continue;
   }
   const t = clamp((now - state.start) / FLAG_SCALE_DURATION, 0, 1);
   state.value = state.from + (state.to - state.from) * easeOutCubic(t);
   if (t < 1) {
    active = true;
   } else {
    state.value = state.to;
    if (state.to === 1) flagScales.delete(idx);
   }
  }
  return active;
 }

 function syncFlagTargets(now) {
  stepFlagScales(now);
  const rounded = Math.round(position);
  const occupied = !moving && Math.abs(position - rounded) < 0.01 && items[rounded]?.chapter.id !== 'c1'
   ? rounded : -1;
  for (const [idx, state] of flagScales) {
   if (idx === occupied) continue;
   if (reduced.matches) {
    flagScales.delete(idx);
   } else if (state.to !== 1) {
    state.from = state.value;
    state.to = 1;
    state.start = now;
   }
  }
  if (occupied >= 0) {
   if (reduced.matches) {
    flagScales.set(occupied, {value: FLAG_ENLARGED_SCALE, from: FLAG_ENLARGED_SCALE, to: FLAG_ENLARGED_SCALE, start: now});
   } else {
    const existing = flagScales.get(occupied);
    if (!existing) {
     flagScales.set(occupied, {value: 1, from: 1, to: FLAG_ENLARGED_SCALE, start: now});
    } else if (existing.to !== FLAG_ENLARGED_SCALE) {
     existing.from = existing.value;
     existing.to = FLAG_ENLARGED_SCALE;
     existing.start = now;
    }
   }
  }
 }

 function checkpointPoint(chapter,stageIndex,w,h) {
  if (!chapter || chapter.id === 'c1' || !w || !h) return null;
  const ground=h*.85, count=chapter.stages.length;
  const isWorkshop=chapter.id==='c8';
  const spacing=w*.72/Math.max(1,count-1);
  const clothWidth=Math.min(clamp(h*.19,17,32),spacing*.52);
  const offset=Math.min(h*.28,spacing*.42);
  const mastHeight=clamp(h*.34,24,54);
  const poleOffset=isWorkshop?Math.min(w*.23,h*.96):offset;
  const side=isWorkshop?1:-1;
  const baseX=isWorkshop?workstationFoot(w,h).x:stopX(chapter,stageIndex)*w;
  const baseY=ground+h*.07;
  const poleX=baseX+poleOffset*side;
  const clothHeight=clothWidth*.68;
  const itemIndex=itemIndexByKey.get(chapter.id+':'+stageIndex);
  const visualScale=itemIndex!==undefined?getFlagScale(itemIndex):1;
  return {
   x:poleX+side*clothWidth*.40*visualScale,
   y:baseY+(-mastHeight+2+clothHeight*.5)*visualScale,
   baseX,
   baseY,
   poleX,
   mastHeight,
   clothWidth,
   poleOffset,
   side,
   isWorkshop
  };
 }

 function scene(ctx,item,part,w,h,scaleLookup) {
  if (item.chapter.id === 'c1') return;
  const count=item.chapter.stages.length;
  const isWorkshop=item.chapter.id==='c8';
  const selected=Math.round(item.si+part);
  const chapterStart=itemIndexByKey.get(item.chapter.id+':0') ?? 0;
  for(let i=0;i<count;i++) {
   const point=checkpointPoint(item.chapter,i,w,h);
   const label=count===1?(isWorkshop?'⚑':'1'):String(i+1);
   const scale=scaleLookup?scaleLookup(chapterStart+i):1;
   drawCheckpoint(ctx,point.baseX,point.baseY,point.mastHeight,point.clothWidth,
    point.poleOffset,i===selected,i<selected,label,isWorkshop,scale);
  }
 }

 function draw(target,position,width,height,pixelRatio=1,scaleLookup=null) {
  if (!width || !height) return;
  const dpr=clamp(pixelRatio,1,2);
  const pw=Math.round(width*dpr),ph=Math.round(height*dpr);
  if (target.width!==pw || target.height!==ph) {target.width=pw;target.height=ph;}
  const ctx=target.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,width,height);
  const value=clamp(position,0,items.length-1), i=Math.floor(value), part=value-i;
  const item=items[i], next=items[i+1];
  if (part && next && next.ci!==item.ci) {
   ctx.save();ctx.translate(-width*part,0);scene(ctx,item,0,width,height,scaleLookup);ctx.restore();
   ctx.save();ctx.translate(width*(1-part),0);scene(ctx,next,0,width,height,scaleLookup);ctx.restore();
  } else {
   scene(ctx,item,part,width,height,scaleLookup);
  }
 }

 let position=0,moving=false,frame=0;
 function scheduleDraw() {
  if(frame)return;
  frame=requestAnimationFrame(now=>{
   frame=0;
   const animating=stepFlagScales(now);
   draw(canvas,position,canvas.clientWidth,canvas.clientHeight,devicePixelRatio,getFlagScale);
   if(animating)scheduleDraw();
  });
 }
 function render(newPosition=position,newMoving=moving) {
  position=newPosition;
  moving=newMoving;
  updateWorkstation(position,moving);
  syncFlagTargets(performance.now());
  scheduleDraw();
 }
 window.studioWalkway={ready,draw,render,stopX,workstationFoot,checkpointPoint};
 new ResizeObserver(()=>render()).observe(canvas);
 reduced.addEventListener('change',()=>render());
 ready.then(()=>render());
})();
