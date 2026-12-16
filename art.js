'use strict';
const get=id=>document.getElementById(id);
const nav=[...document.querySelectorAll('.chapters nav a')];
function locate(){
  const current=nav.filter(link=>get(link.hash.slice(1)).getBoundingClientRect().top < innerHeight*.36).pop() || nav[0];
  nav.forEach(link=>link===current?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
}
window.addEventListener('scroll',locate,{passive:true});
window.addEventListener('resize',locate);
window.addEventListener('pageshow',locate);
locate();

const dialog=get('viewer'),surface=get('surface'),still=get('still'),zoom=get('zoom');
const shots=Array.from(document.querySelectorAll('.print'));
let index=0;
function setZoom(full,point){
  let x=.5,y=.5;
  if(point && still.naturalWidth){
    const box=surface.getBoundingClientRect(),w=still.naturalWidth,h=still.naturalHeight;
    const ratio=Math.min(box.width/w,box.height/h);
    x=.5+(point.clientX-box.left-box.width/2)/(w*ratio);
    y=.5+(point.clientY-box.top-box.height/2)/(h*ratio);
  }
  surface.classList.toggle('full',full);
  zoom.textContent=full?'适合屏幕':'实际尺寸';
  zoom.setAttribute('aria-pressed',String(full));
  surface.scrollLeft=full?still.naturalWidth*x-surface.clientWidth/2:0;
  surface.scrollTop=full?still.naturalHeight*y-surface.clientHeight/2:0;
}
function openImage(i){
  index=(i+shots.length)%shots.length;
  const link=shots[index],img=link.querySelector('img');
  get('caption').textContent=link.dataset.label;
  get('counter').textContent=String(index+1).padStart(2,'0')+' / '+String(shots.length).padStart(2,'0');
  get('dimensions').textContent='';
  get('photoStatus').textContent='正在载入…';get('photoStatus').hidden=false;
  still.onload=()=>{get('photoStatus').hidden=true;get('dimensions').textContent=still.naturalWidth+' × '+still.naturalHeight;zoom.disabled=false};
  still.onerror=()=>{if(dialog.open){get('photoStatus').textContent='暂时没载入，请切换画面后重试。';get('photoStatus').hidden=false}};
  zoom.disabled=true;
  still.alt=img.alt;
  still.src=link.href;
  if(!dialog.open){document.body.classList.add('reading');dialog.showModal()}
  setZoom(false);
}
shots.forEach((a,i)=>a.addEventListener('click',e=>{
  if(!dialog.showModal||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();openImage(i);
}));
dialog.onclose=()=>{document.body.classList.remove('reading');still.removeAttribute('src')};
get('exit').onclick=()=>dialog.close();
get('prev').onclick=()=>openImage(index-1);
get('next').onclick=()=>openImage(index+1);
zoom.onclick=()=>setZoom(!surface.classList.contains('full'));
still.onclick=e=>{if(still.naturalWidth)setZoom(!surface.classList.contains('full'),e)};
dialog.addEventListener('keydown',e=>{
  if(surface.classList.contains('full'))return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();openImage(index+(e.key==='ArrowRight'?1:-1))}
});
get('compare-letter').onclick=()=>{
 const proof=document.querySelector('button[data-mode="proof"]');
 proof.click();proof.focus({preventScroll:true});
 document.querySelector('.y-tools').scrollIntoView({block:'start'});
};

'use strict';
(() => {
  const root = document.getElementById('court');
  if (!root) return;
  const q = s => root.querySelector(s);
  const stage = q('.y-stage'), slider = q('#y-slide'), box = q('#y-box');
  const before = q('#y-before'), after = q('.y-stage img'), line = q('#y-line');
  const heat = q('.y-stage canvas'), ctx = heat.getContext('2d');
  const W = heat.width, H = heat.height;
  const parts = [...root.querySelectorAll('[data-area]')];
  const modes = [...root.querySelectorAll('[data-mode]')];
  const areas = [[0,0,W,H],[399,170,432,248],[434,180,518,250],[86,253,332,352],[595,253,716,335]];
  const values = {heat:20, mix:50, wipe:50};
  let area = areas[0], mode = 'wipe', drag, diff;

  const status=q('#yardStatus');
  let loading=false;
  function loadEdges(){
    if(loading)return;
    loading=true;
    status.disabled=true;
    status.textContent='正在载入差异热区…';
    const script=document.createElement('script');
    script.src='yard.js?v=8';
    script.onload=()=>{
      if(!script.edges)return script.onerror();
      diff=script.edges;
      script.remove();
      status.hidden=true;
      root.classList.add('measured');
      if(mode==='heat')change('heat');
    };
    script.onerror=()=>{
      loading=false;
      script.remove();
      status.disabled=false;
      status.textContent='差异数据未载入，点此重试';
    };
    document.head.append(script);
  }
  status.onclick=loadEdges;
  function paint() {
    const mask = ctx.createImageData(W,H), p = mask.data;
    for (let i=0;i<diff.length;i++) {
      if (diff[i]<=values.heat) continue;
      const k = i*4;
      p[k]=255; p[k+1]=108; p[k+2]=22; p[k+3]=Math.min(245,150+diff[i]);
    }
    ctx.putImageData(mask,0,0);
  }
  function count([x,y,r,b]) {
    let n=0;
    for(let j=y;j<b;j++) for(let i=x;i<r;i++) if(diff[j*W+i]>values.heat) n++;
    const total=(r-x)*(b-y);
    return {n,total,percent:(n*100/total).toFixed(1)+'%'};
  }
  function stats() {
    const {n,total,percent}=count(area);
    q('#y-value').textContent=percent;
    const ref = area===areas[1] ? 3 : 1;
    q('#y-ref').textContent=parts[ref].textContent+'对照 '+count(areas[ref]).percent;
    q('#y-count').textContent='超阈值 '+n.toLocaleString()+' / '+total.toLocaleString()+' 点';
  }
  function previews() {
    const [x,y,r,b]=area;
    // Show both crops with equal margins, without stretching the selection.
    const w=Math.min(W,Math.max(r-x,(b-y)*W/H)*1.08), h=w*H/W;
    const left=Math.min(W-w,Math.max(0,(x+r-w)/2)), top=Math.min(H-h,Math.max(0,(y+b-h)/2));
    root.querySelectorAll('figure canvas').forEach((canvas,i)=>{
      const image=i?after:before;
      if(!image.naturalWidth)return;
      const scale=image.naturalWidth/W;
      canvas.getContext('2d').drawImage(image,left*scale,top*scale,w*scale,h*scale,0,0,canvas.width,canvas.height);
    });
  }
  function select(rect) {
    area=rect;
    const id=areas.indexOf(rect);
    parts.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===id)));
    q('#y-label').textContent=parts[id]?.textContent||'框选';
    const [x,y,r,b]=rect;
    box.hidden=id===0;
    Object.assign(box.style,{left:x*100/W+'%',top:y*100/H+'%',width:(r-x)*100/W+'%',height:(b-y)*100/H+'%'});
    previews();stats();
  }
  function adjust(v) {
    values[mode]=v;
    if(mode==='wipe'){root.dataset.left=v<18?'off':'on';root.dataset.right=v>82?'off':'on'}
    slider.value=v;
    q('output').textContent=mode==='heat'?v+' / 255':v+'%';
    before.style.opacity=mode==='mix'?v/100:mode==='wipe'?1:0;
    before.style.clipPath=mode==='wipe'?'inset(0 '+(100-v)+'% 0 0)':'none';
    line.style.left=v+'%';
    if(mode==='heat' && diff){paint();stats()}
  }
  function change(next) {
    mode=next;root.dataset.mode=next;box.hidden=mode!=='heat'||!diff||area===areas[0];
    status.hidden=next!=='heat'||!!diff;
    if(next==='heat'&&!diff)loadEdges();
    modes.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.mode===mode)));
    const proof=next==='proof';
    q('#y-proof').hidden=!proof;
    q('#y-hint').hidden=proof;
    if(proof)return;
    heat.hidden=mode!=='heat'||!diff;
    if(mode==='heat'&&diff)select(area);
    line.hidden=mode!=='wipe';
    stage.style.cursor=mode==='wipe'?'ew-resize':mode==='heat'?'crosshair':'auto';
    stage.style.touchAction=mode==='heat'?'none':'pan-y';
    q('#y-hint').textContent=mode==='wipe'?'拖动分隔线，看看木椅和门联':mode==='heat'?'拖动框选局部':'移动滑块，查看重影';
    q('.y-adjust span').textContent={heat:'边缘差阈值',mix:'事前画面浓度',wipe:'左前 · 右后'}[mode];
    slider.max=mode==='heat'?255:100;
    slider.min=0;
    adjust(values[mode]);
  }
  function point(e) {
    const r=stage.getBoundingClientRect();
    return [Math.min(W-1,Math.max(0,Math.floor((e.clientX-r.left)*W/r.width))),
            Math.min(H-1,Math.max(0,Math.floor((e.clientY-r.top)*H/r.height)))];
  }
  function move(e) {
    if(!drag)return;
    const [x,y]=point(e),[a,b]=drag;
    if(mode==='wipe')adjust(Math.round(x*100/(W-1)));
    else if(Math.abs(a-x)+Math.abs(b-y)<10)select([Math.max(0,a-60),Math.max(0,b-36),Math.min(W,a+60),Math.min(H,b+36)]);
    else select([Math.min(x,a),Math.min(y,b),Math.max(x,a)+1,Math.max(y,b)+1]);
  }
  stage.onpointerdown=e=>{
    if((mode==='heat'&&!diff)||mode==='mix'||!e.isPrimary||e.button!==0)return;
    stage.setPointerCapture(e.pointerId);drag=point(e);move(e);
  };
  stage.onpointermove=e=>{if(e.isPrimary)move(e)};
  stage.onlostpointercapture=()=>{drag=null};
  slider.oninput=()=>adjust(slider.valueAsNumber);
  parts.forEach((el,i)=>el.onclick=()=>select(areas[i]));
  modes.forEach(el=>el.onclick=()=>change(el.dataset.mode));
  before.onload=after.onload=()=>{if(mode==='heat'&&diff)previews()};
  change('wipe');
})();
