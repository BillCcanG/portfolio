'use strict';
const $=id=>document.getElementById(id);
const txt=(el,value)=>{el.textContent=value;return el};
function add(parent,tag,value,cls=''){
  const e=document.createElement(tag);
  if(cls)e.className=cls;
  if(value)txt(e,value);
  parent.append(e);
  return e;
}
function mark(parent,current){
  for(const el of parent.children)el.setAttribute('aria-pressed',String(el===current));
}
const film=$('film'),end=$('endvideo'),timed=$('timed'),seek=$('seek');
const clock=t=>'00:'+t.toFixed(2).padStart(5,'0');
function lastMatch(items,test){
  for(let i=items.length-1;i>=0;i--)if(test(items[i]))return i;
  return -1;
}
const loads=new WeakMap();
function loading(video,on){
  if(video===end){
    end.controls=!on;
    $('startCut').hidden=!on;
  }
  video.closest('.watching')?.classList.toggle('busy',on);
  video.parentElement?.setAttribute('aria-busy',String(on));
}
function failed(video){
  loading(video,false);
  txt($('notice'),'视频未能播放，请刷新后重试。');
  $('notice').hidden=false;
}
function stop(video){
  const task=loads.get(video);
  if(task)task.play=false;
  video.pause();
}
function pauseOthers(active){
  for(const v of document.querySelectorAll('video'))if(v!==active)stop(v);
}
// Until requested, other sections show their poster without downloading the whole file.
function prepare(video){
  if(loads.has(video)||video.hasAttribute('src'))return;
  if(video===film)load(video,raw?'studio/take.mp4':'films/front.mp4');
  else if(video===timed)load(video,'studio/timed.mp4');
  else if(video===end)load(video,'studio/'+ending+'.mp4');
}
function start(video){
  prepare(video);
  pauseOthers(video);
  $('notice').hidden=true;
  const task=loads.get(video);
  if(task){task.play=true;loading(video,true)}
  // Keep play() inside the tap. Metadata is only needed to restore the seek point.
  video.play().catch(e=>{
    if(e.name==='AbortError'||!video.isConnected)return;
    if(task)task.play=false;
    failed(video);
  });
}
function toggle(video){
  if(video.paused&&!loads.get(video)?.play)start(video);
  else stop(video);
}
function point(video){return loads.get(video)?.at??video.currentTime}
function jump(video,t){
  prepare(video);
  const task=loads.get(video);
  if(task)task.at=t;
  else video.currentTime=t;
}
async function load(video,path,at=0,play=false){
  stop(video);
  if(play)pauseOthers(video);
  const task={at,play};
  loads.set(video,task);
  loading(video,true);
  video.onloadedmetadata=video.onerror=null;
  video.removeAttribute('src');
  video.load();
  const valid=()=>video.isConnected&&loads.get(video)===task;
  try{
    const src=path;
    if(!valid())return;
    video.onerror=()=>{if(valid()){loads.delete(video);failed(video)}};
    video.onloadedmetadata=()=>{
      if(!valid())return;
      loads.delete(video);
      loading(video,false);
      if(task.at||video===timed)video.currentTime=Math.min(task.at,video.duration);
    };
    video.src=src;
    if(play)start(video);
  }catch{if(valid()){loads.delete(video);failed(video)}}
}
document.addEventListener('play',e=>pauseOthers(e.target),true);
const marks=[0,6,14,21,25,30];
const beats=['藏照','跟随','越顶','看表','哨声'];
const captions=[
 [source.passage.split('镜头顺势')[0],'照片没入衣襟，镜头绕过木柱，祈祷的人露出脸。'],
 ['跟拍的人换了，镜头没有断。','先看泥地里的脚步，再抬到上尉的肩后。'],
 ['镜头从肩膀往上抬，越过木墙。','第 17 秒，飞机从两面木墙之间掠过。上尉的背影还在画面中央。'],
 ['怀表进入画面，脚步停了。','上尉转身，镜头第一次停下来等他。'],
 ['哨声响过，还要跟他出去吗？','定剪在第 27.25 秒切黑，留一秒听余音。']
];
let raw=false,active=-2,loop,unstarted=true;
const duration=()=>raw?721/24:678/24;
for(let i=0;i<5;i++){
  const b=add($('beats'),'button');
  b.setAttribute('aria-label','定位到'+beats[i]+'，第'+marks[i]+'秒');
  const img=add(b,'img');img.src='studio/beat-'+i+'.jpg';img.alt='';
  const label=add(b,'strong',beats[i]);
  add(label,'small',String(marks[i]).padStart(2,'0')+'s');
  b.onclick=()=>{stop(film);go(marks[i]);};
}
function display(t){
  t=Math.min(t,duration());
  seek.value=t;
  seek.style.setProperty('--progress',t*100/duration()+'%');
  txt($('studioNow'),clock(t));
  const i=unstarted?-1:Math.min(4,lastMatch(marks,m=>t>=m-.001));
  if(i===active)return;
  active=i;mark($('beats'),$('beats').children[i]);
  const j=i<0?0:i;
  txt($('tag'),(j===0?'主提示词节选':'镜头手记')+'　/　'+marks[j]+'–'+(raw||j<4?marks[j+1]:28.25)+' 秒');
  txt($('excerpt'),captions[j][0]);
  txt($('decision'),i<0?'手落下去时，木柱后面的人才露出脸。':i===4&&raw?'原片越出战壕，镜头向上拉开。':captions[i][1]);
}
function go(t){unstarted=false;jump(film,t);display(t)}
function tick(){display(film.currentTime);if(!film.paused)loop=requestAnimationFrame(tick)}
function playState(){
  const on=!film.paused;
  document.querySelector('.hero .watching').classList.toggle('running',on);
  $('play').setAttribute('aria-label',on?'暂停':'播放');
  $('toggle').setAttribute('aria-label',(on?'暂停':'播放')+(raw?'生成原片':'跟拍定剪'));
  cancelAnimationFrame(loop);
  if(on){unstarted=false;tick()}
}
function version(useRaw){
  if(raw===useRaw)return;
  const wasPlaying=!film.paused||!!loads.get(film)?.play,t=point(film);
  stop(film);raw=useRaw;active=-2;
  const len=duration();
  seek.max=len;txt($('length'),clock(len));
  mark($('final').parentElement,$(raw?'raw':'final'));
  load(film,raw?'studio/take.mp4':'films/front.mp4');
  if(!unstarted)go(t>=25?24:Math.min(t,len-.04));
  else display(0);
  playState();
  if(wasPlaying)start(film);
}
$('raw').onclick=()=>version(true);$('final').onclick=()=>version(false);
$('play').onclick=$('toggle').onclick=()=>toggle(film);
seek.oninput=()=>go(+seek.value);
film.onplay=film.onpause=playState;
film.ontimeupdate=()=>{if(film.paused)display(point(film))};
function audioKey(key,video){
 const b=$(key);
 b.onclick=()=>{video.muted=!video.muted;b.classList.toggle('silence',video.muted);b.title=video.muted?'打开声音':'静音';b.setAttribute('aria-label',b.title)};
}
audioKey('audio',film);
display(0);
function lightbox(label,path,at=0){
  pauseOthers();
  txt($('lightLabel'),label);
  const elem=add($('stage'),'video');
  elem.playsInline=true;elem.controls=true;
  $('light').showModal();
  load(elem,path,at,true);
}
$('full').onclick=()=>lightbox('别回头　/　'+(raw?'生成原片':'哨声定剪'),raw?'studio/take.mp4':'films/front.mp4',film.ended?0:point(film));
$('light').onclose=()=>{
  const v=$('stage').querySelector('video');
  if(v)stop(v);
  $('stage').replaceChildren();
};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
const rail=document.querySelector('.rail').cloneNode(true);
for(const child of rail.children)child.id='desk'+child.id[0].toUpperCase()+child.id.slice(1);
document.querySelector('.short').append(rail);audioKey('deskAudio',timed);
const slider=$('deskSeek');
slider.max=6;
slider.setAttribute('aria-label','开场六秒播放位置');
txt($('deskLength'),clock(6));
// The original paragraph stays verbatim. These are viewing cues in the edited clip.
const split=['沾满泥浆','发出轻微','镜头顺势','带出身旁','他紧闭双眼'];
const starts=split.map(word=>source.passage.indexOf(word));
const cues=[0,28/24,44/24,62/24,83/24];
txt($('passageTitle'),source.passage.slice(0,starts[0]));
const lines=cues.map((at,i)=>{
  const line=add($('lines'),'button',source.passage.slice(starts[i],starts[i+1]));
  line.dataset.at=at;
  line.dataset.time=clock(at).slice(3)+' s';
  line.onclick=()=>{stop(timed);jump(timed,at);highlight(at,true)};
  return line;
});
let selected=-1,run;
function highlight(t,force=false){
  slider.value=t;
  slider.style.setProperty('--progress',t*100/6+'%');
  txt($('deskStudioNow'),clock(t));
  const idx=t>=112/24?-1:lastMatch(cues,at=>at<=t+.001);
  if(selected===idx&&!force)return;
  selected=idx;
  lines.forEach((line,i)=>{
    if(i===idx)line.setAttribute('aria-current','true');
    else line.removeAttribute('aria-current');
  });
}
function watch(t){
  highlight(point(timed));
  if(!timed.paused)run=requestAnimationFrame(watch);
}
function deskState(){
  const on=!timed.paused;
  document.querySelector('.short').classList.toggle('running',on);
  $('deskPlay').setAttribute('aria-label',on?'暂停选段':'播放选段');
  $('deskToggle').setAttribute('aria-label',(on?'暂停':'播放')+'开场六秒');
  cancelAnimationFrame(run);watch();
}
timed.onplay=timed.onpause=deskState;
timed.ontimeupdate=()=>{if(timed.paused)highlight(point(timed))};
slider.oninput=()=>{jump(timed,+slider.value);highlight(+slider.value)};
$('deskPlay').onclick=$('deskToggle').onclick=()=>toggle(timed);
$('deskFull').onclick=()=>lightbox('别回头　/　0–6 秒','studio/timed.mp4',timed.ended?0:point(timed));
$('showCapture').onclick=()=>lightbox('映场操作实录　/　手工导入原稿节选，操作经剪辑','studio/workflow.mp4');
$('read').onclick=()=>{pauseOthers();jump(timed,0);highlight(0,true)};
$('angles').onclick=()=>{
  if(location.hash!=='#desk')history.pushState(null,'','#desk');
  $('desk').scrollIntoView({behavior:'instant'});
  jump(timed,0);highlight(0,true);start(timed);
};
highlight(0);
deskState();
let paired=false,ending='rise';
function changeEnd(key,auto=false){
  const long=key==='rise';
  ending=key;
  document.querySelectorAll('[data-cut]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cut===key)));
  const changed=end.dataset.key!==key;
  end.dataset.key=key;
  if(auto){
    if(changed)load(end,'studio/'+key+'.mp4');
    else jump(end,0);
  }
  txt($('endmark'),long?'A　原片 · 24.00–30.04 秒':'B　定剪 · 24.00–28.25 秒');
  txt($('cue'),long?'拉升至全景':'27.25 秒切黑');
  $('black').style.display=long?'none':'block';
  const data=source.peaks[key],max=Math.max(...source.peaks.rise,...source.peaks.whistle);
  $('waveform').setAttribute('d',data.map((p,i)=>{
    const h=Math.max(.35,29*Math.sqrt(p/max));
    return 'M'+(i*720/725).toFixed(2)+' '+(31-h).toFixed(2)+'v'+(2*h).toFixed(2);
  }).join(''));
  $('playhead').setAttribute('transform','translate(0 0)');
  if(auto)start(end);
}
function pairing(value){paired=value;txt($('pair'),value?'取消连看　×':'连看 A / B　▷')}
document.querySelectorAll('[data-cut]').forEach(b=>b.onclick=()=>{pairing(false);changeEnd(b.dataset.cut,true)});
$('pair').onclick=()=>{if(paired){pairing(false);stop(end)}else{pairing(true);changeEnd('rise',true)}};
end.onended=()=>{if(paired&&ending==='rise')changeEnd('whistle',true);else pairing(false)};
function waveTick(){
  $('playhead').setAttribute('transform','translate('+Math.min(720,end.currentTime*720*24/145)+' 0)');
  if(!end.paused)requestAnimationFrame(waveTick);
}
end.onplay=waveTick;end.onseeked=()=>{if(end.paused)waveTick()};
changeEnd('rise');
$('startCut').onclick=()=>start(end);
function prepareSection(){
  prepare(location.hash==='#desk'?timed:location.hash==='#cut'?end:film);
}
window.addEventListener('hashchange',prepareSection);
prepareSection();
// The three full-resolution stills and seek targets use the same 24 fps take.
const review=[
  [14,'空间与物件','慌忙塞进胸口衣袋','照片从手指间消失在衣襟里。口袋的位置没拍清，但藏东西的动作看得懂，保留。'],
  [62,'运镜与空间占位','镜头顺势微弧侧移绕过湿滑原木立柱','木柱移到画面中间，右边先露出一双手。左边的人还没出画，观众已经能看见下一位。'],
  [93,'表演与声音','粗糙双手死握胸前旧木十字架，嘴唇发颤哽咽低声祈祷','祈祷声响起时，新兵的侧脸还在左边。让它留在前景，等老兵的脸从柱后露全。']
];
$('methods').onclick=()=>{
  pauseOthers();
  const reader=$('reader');
  if(!reader.children.length){
    add(reader,'h2','一个长镜头，两个人');
    add(reader,'p','同一镜内的三个观察点。引号内为原稿，时间取自成片。点画面可回看对应帧。','meta');
    for(const [frame,field,quote,note] of review){
      const row=add(reader,'section');
      const pick=add(row,'button');
      const still=add(pick,'img');
      still.src='studio/cue-'+frame+'.jpg';
      still.alt='';
      const clockText=clock(frame/24);
      pick.setAttribute('aria-label','回看'+field+'，'+clockText);
      add(pick,'span',clockText+'　回看');
      const detail=add(row,'div');
      add(detail,'h3',field);
      add(detail,'blockquote','“'+quote+'”');
      add(detail,'p',note);
      pick.onclick=()=>{
        $('paper').close();
        jump(timed,frame/24);
        highlight(frame/24,true);
        $('deskToggle').focus({preventScroll:true});
        $('deskToggle').scrollIntoView({block:'center',behavior:'instant'});
      };
    }
  }
  $('paper').showModal();$('scroll').scrollTop=0;
};
