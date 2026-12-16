'use strict';
const films = [
  ['tide','防波堤','机甲动作','01:05','场面'],
  ['crown','I Serve the Queen','宫廷短剧','00:30','人物'],
  ['seat','Save Me a Seat','校园短剧','00:30','人物'],
  ['round','三回合','动作预告','00:27','场面'],
  ['v26','天上那座城','科幻短剧','01:18','叙事'],
  ['front','别回头','一镜到底','00:28','场面'],
  ['v25','那把钥匙','竖屏短剧','01:10','叙事'],
  ['v17','等火车过去','青春短片','00:30','叙事']
].map(([id,name,kind,time,type])=>({id,name,kind,time,type,file:'films/'+id+'.mp4'}));
const $=id=>document.getElementById(id);
let selected=films[0];
const modal=$('viewer');
$('watch').onclick=()=>{
  $('sample')?.pause();
  $('now').textContent=selected.name+'　 /　 '+selected.kind;
  playFullFilm(selected.file);
};
function closePlayer(){modal.close()}
if(document.body.className==='notes'){
  const chapters={
    tide:{
      label:'防波堤　/　65 秒动作版',title:'拳落之后',intent:'拳头砸下去，水花要晚一点才起来。\n等水花溅开，这一拳才算打完。',
      span:[0,65],marks:[
        [0,'压肩',32/24,'蛛蟹夹住肩甲，机甲往后滑。先给一记短震，再切钢靴和碎裂的码头，交代它承受了多大的力量。'],
        [638/24,'落拳',638/24,'出拳前抽掉鼓点。拳头碰到甲壳时，画面多停一帧，镜头仍往左震，随后切到倒下的集装箱。'],
        [972/24,'击退',972/24,'这一拳向右。让镜头也跟着往右弹，留下兽头后仰和第二拍才溅开的水花。'],
        [1299/24,'掌心',1299/24,'掌心抵住兽头，蓄力约 1.8 秒。爆发前先收掉音乐，等浪头砸回港池，再给一次更轻的震动。']
      ]
    },
    front:{
      label:'别回头　/　一镜到底',title:'跟着他，\n穿过战壕。',intent:'他把照片收好，镜头才绕到他身后。\n从这里开始，只能看见他的背影。',
      span:[0,678/24],marks:[
        [0,'照片',17/24,'照片收进衣襟时，镜头从脸侧滑过，旁边的祈祷声渐渐清楚。'],
        [5.4,'跟随',320/24,'镜头先落到泥地，再顺着脚步抬起来。一只手搭上肩膀，带出下一个人。'],
        [15.1,'越顶',423/24,'先听见轰鸣，再看到飞机从两面木墙之间掠过。肩膀始终留在画面下方。'],
        [23.75,'哨声',648/24,'他抬起手，画面切黑。最后一声短哨留在黑暗里。']
      ]
    },
    reverse:{
      label:'别回头　/　一镜到底',title:'让人群\n迎面而来。',intent:'另一版把镜头放到队伍前面。\n镜头往后退，人物的表情留在眼前。',
      span:[0,721/24],marks:[
        [0,'并坐',74/24,'两个人挤在画面两边，沿着中间的木板路，能一直看到战壕深处。'],
        [11.45,'让位',360/24,'前景的两张脸让开，远处的人走进空隙，接过画面的重心。'],
        [18.25,'抬头',481/24,'视线跟着人群抬高，飞机掠过。镜头落回人群时，火光从背后亮起。'],
        [22.9,'停步',626/24,'镜头退到梯子边，停下来等他转身。“别回头”这句话，留给他身边的人。']
      ]
    },
    round:{
      label:'三回合　/　动作预告',title:'三场交手',intent:'擂台、后厨、车厢，各留三秒。\n等观众认清地方，再把换场时间减半。',
      span:[0,27],marks:[
        [0,'起势',34/24,'顶光从两人之间落下来。擂台和后厨各留三秒，先看清人物站位。'],
        [6,'换场',170/24,'从后厨切进车厢，画面先挤到两张脸之间。过道一露出来，就看清了两个人的位置。第 9 秒回到围网边的远景。'],
        [13.5,'加速',404/24,'车厢、后厨、车厢，连续三段各 36 帧。第 18 秒回到擂台，动作慢下来，留一点时间看表情。'],
        [20.25,'落地',577/24,'后厨翻过台面，车厢撞上座椅，擂台换低机位看落地。两个机位里，倒地的人朝向变了。我在 24.50 秒切黑半秒，让下一声鼓带出远景。']
      ]
    },
    crown:{
      label:'I Serve the Queen',title:'队长开口时',intent:'队长说完那句“我效忠于王后”，镜头还留在下令抓她的人脸上。',
      span:[0,30],marks:[
        [0,'下令',2,'手压住卷轴，指控声从画外传来。先看这只手，再看被指控的人。'],
        [4.5,'证物',6.1,'王后没有起身。指尖推过小瓶，视线仍停在桌子对面。'],
        [16.4,'转向',18.3,'队长说出效忠的对象，画面留在红衣男人身上。他等着卫兵动手，却没人动。'],
        [25.1,'沉默',27.1,'最后给红衣男人一个近景。王后说完话，镜头还等了几秒，他没有答。']
      ]
    },
    seat:{
      label:'Save Me a Seat',title:'那天的笑声',intent:'他以为她也在跟着别人笑他。她说，那天我是冲你笑的。',
      span:[0,30],marks:[
        [0,'占座',3,'书包放在两人中间。她站着，他坐着，视线一高一低。'],
        [7.8,'忍笑',8.8,'听到男孩提起那个玩笑，她先笑了一下，再开口解释。'],
        [16.5,'误会',17.8,'男孩抬眼看她。一个说的是跟着别人笑，一个说的是冲他微笑。'],
        [24.8,'让座',27.4,'回到长椅的双人镜头。他把书包抱到自己腿上，她才坐下。']
      ]
    },
    v17:{
      label:'等火车过去　/　青春短片',title:'列车经过',intent:'先让两个人站在同一个画面里。\n车过了，再看他们各自的反应。',
      span:[0,30],marks:[
        [0,'递伞',2.4,'递过来的伞停在两人中间。镜头留在侧面，能同时看到她的手和他的反应。'],
        [7,'低头',9.3,'从她肩后看过去。他的视线落在伞柄上，她的后脑还留在前景。'],
        [13,'车过',15.7,'列车从身后擦过，头发被风吹乱。镜头停在她脸上，等她重新开口。'],
        [24,'远景',26.7,'回到开场的距离，栏杆升起来。两个人都站着没走。']
      ]
    },
    v25:{
      label:'那把钥匙　/　竖屏短剧',title:'一串钥匙',intent:'结尾十四秒，先让父亲留在两人身后。\n等她抬眼，再看他摊开的手。',
      span:[0,14],marks:[
        [0,'相拥',1,'母女在台阶前相拥。判决书还握在手里，只露出一角。'],
        [4,'身后',5.3,'两个人还抱在一起。父亲站在身后抬手擦眼睛，视线从前景移向了他。'],
        [8,'抬眼',9.1,'钥匙从画面右边伸进来。先看她低头，留一点时间，等她抬眼看向父亲。'],
        [12,'掌心',13,'父亲摊开手。最后一镜只留钥匙和手心，到这里切出。']
      ]
    },
    yard:{label:'院落　/　连续性检查',title:'院落前后',intent:'门框对得上，牌匾上的字却变了。\n框选局部，或打开校字预览。'}
  };
  const floatClips=[
    [11,26,'风眼','风暴之中','先沿他的目光看过去，再回到他脸上。\n等他离开画面，风眼才完整露出来。',
      [[0,'侧面',1.25,'右下角亮起蓝光，人的视线也落在右下。'],[5,'反打',5.7,'从他肩后看过去，蓝框里的女人第一次出现。'],[7,'回望',11.65,'切回正面，火云在他背后打旋。'],[14,'风眼',14.55,'人物退出画面，同一片天空撑满整个画幅。']]],
    [38,47,'俯冲','越过边框','先把城市放进一块小屏幕。\n镜头贴近，边框从四周消失。',
      [[0,'屏幕',1.5,'先让观众看清城墙和水面的位置。'],[4,'越界',4.4,'镜头靠近上沿，蓝色边框逐渐退到画外。'],[5,'俯视',5.7,'从高处看，街道的走向变得清楚。'],[6.3,'入城',7.9,'视点继续下降，逆光落在建筑之间。']]],
    [51,61,'对望','隔屏相望','跟着手的动作进入大厅。\n从一双眼睛，退回到屏幕两端。',
      [[0,'伸手',.66,'手从画面下方伸出，先挡住一部分远景。'],[3,'大厅',3.54,'蓝色边框里换成了暖色的室内。'],[4,'特写',5.2,'切近到眼睛，暂时看不到她身边的环境。'],[7,'退远',8.28,'蓝色边框重新出现，两个人仍然隔着屏幕。']]],
    [61,73,'悬城','窗外有座城','穿过大厅，抬头看窗外。\n城在空中停了几秒，画面才切回他的脸。',
      [[0,'人物',.5,'画面先落在他的脸和旁边那块亮屏上。'],[2.3,'仰望',3.43,'从大厅移向窗格，框外的亮处先吸引视线。'],[4.33,'全景',5.86,'窗格消失，整座城悬在地平线上方。'],[7.65,'反应',8.7,'从城市的远景切回眼睛。蓝色边框也跟着退开。']]]
  ];
  let floatId=3;
  for(const [i,[a,b,caption,title,intent,points]] of floatClips.entries()){
    const btn=document.createElement('button');
    btn.innerHTML=caption+' <small>'+(b-a)+'s</small>';
    btn.onclick=()=>{floatId=i;display()};
    $('chaptersFloat').append(btn);
  }
  const cuts=[0,72,144,216,270,324,360,396,432,486,522,558];
  const locations=['擂台','后厨','车厢','擂台','后厨','车厢','后厨','车厢','擂台','后厨','车厢','擂台'];
  const venue=i=>locations[i];
  for(const [i,x] of cuts.entries()){
    const bar=document.createElement('button');
    bar.title=bar.ariaLabel=venue(i)+' · '+(x/24).toFixed(2)+' 秒';
    bar.onclick=()=>seek(x/24);
    bar.style.flexGrow=(cuts[i+1]??648)-x;
    $('cuts').append(bar);
  }
  const clock=t=>{
    const cs=Math.round(t*100);
    return String(Math.floor(cs/6000)).padStart(2,'0')+':'+(cs%6000/100).toFixed(2).padStart(5,'0');
  };
  const video=$('sample'),range=$('scrub'),canvas=$('canvas'),sound=$('sound');
  let start,end,marks,id,frame,active,segment;
  function lastMatch(items,test){
    for(let i=items.length-1;i>=0;i--)if(test(items[i]))return i;
    return -1;
  }
  function update(localTime){
    if(!marks||id==='yard')return;
    const t=Math.max(start,Math.min(end,localTime));
    range.value=t;
    range.style.setProperty('--pct',((t-start)/(end-start))*100+'%');
    $('tc').textContent=clock(t+offset);
    const i=lastMatch(marks,m=>t>=m[0]-.003);
    if(stopAt===null && active!==i){
      active=i;
      Array.from($('stops').children).forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
      $('annotation').textContent=marks[i][3];
    }
    if(id==='round'){
      const n=lastMatch(cuts,x=>x<=t*24+.003);
      if(segment!==n){
        if(segment>=0)$('cuts').children[segment].className='';
        segment=n;
        $('cuts').children[n].className='on';
        const duration=(cuts[n+1]??648)-cuts[n];
        $('moment').textContent=String(n+1).padStart(2,'0')+' / '+cuts.length+'　'+venue(n)+'　'+duration+' 帧';
      }
    }
  }
  const previews=JSON.parse($('previewFrames').textContent);
  let offset=0;
  let playRequested=false;
  function loadClip(path){
    playRequested=false;
    video.preload='metadata';
    // Only full-length clips have a lower-bitrate copy with the same timeline.
    video.onerror=path.startsWith('films/')?()=>{
      if(!video.error||id==='yard')return;
      const at=video.currentTime||Number(range.value);
      const rate=video.playbackRate,resume=playRequested||!video.paused;
      video.onerror=null;
      video.src=path.replace('films/','lite/');
      video.currentTime=at;
      video.playbackRate=rate;
      if(resume)play();
    }:null;
    video.src=path;
    canvas.classList.remove('waiting');
  }
  function ready(action){
    if(video.hasAttribute('src'))action();
  }
  function play(){
    playRequested=true;
    const src=video.src;
    video.play().catch(e=>{
      if(src!==video.src||e.name==='AbortError')return;
      if(e.name==='NotAllowedError')playRequested=false;
      resetPlay();
    });
  }
  function seek(time){
    stopAt=null;video.pause();update(time);
    ready(()=>{video.currentTime=time});
  }
  function fromStart(){stopAt=null;ready(()=>{video.currentTime=start;play()})}
  let stopAt=null;
  const walk=n=>{
    stopAt=null;
    seek(Math.min(end-1/24,Math.max(start,(Math.round(video.currentTime*24)+n)/24)));
  };
  $('stepBack').onclick=()=>walk(-1);
  $('stepAhead').onclick=()=>walk(1);
  $('half').onclick=()=>{
    video.playbackRate=video.playbackRate === 1 ? 0.5 : 1;
    $('half').setAttribute('aria-pressed',String(video.playbackRate===.5));
  };
  $('replayHit').onclick=()=>{
    const target=marks[active][2];
    const last=active===3;
    const at=Math.max(start,target-(last?2.3:1.2));
    video.pause();
    ready(()=>{
      stopAt=Math.min(end,target+(last?3.75:1.55));
      video.currentTime=at;
      play();
    });
  };
  function tick(){
    if(stopAt!==null && video.currentTime>=stopAt){seek(stopAt);return}
    if(video.paused)return;
    if(video.currentTime>=end){seek(end);return}
    update(video.currentTime);
    frame=requestAnimationFrame(tick);
  }
  function resetPlay(){
    cancelAnimationFrame(frame);
    canvas.classList.remove('playing');
    canvas.setAttribute('aria-label','播放选段');
  }
  video.onplaying=()=>canvas.classList.remove('opening');
  video.onplay=()=>{
    canvas.classList.add('playing');
    canvas.setAttribute('aria-label','暂停选段');
    cancelAnimationFrame(frame);
    tick();
  };
  video.onpause=()=>{
    if(video.paused&&!video.error)playRequested=false;
    resetPlay();
  };
  video.onseeked=()=>{
    if(video.readyState>=2)canvas.classList.remove('opening');
    update(video.currentTime);
  };
  video.ontimeupdate=()=>{
    if(!marks||!video.hasAttribute('src')||id==='yard')return;
    if(video.currentTime>end+.02)seek(end);
    else update(video.currentTime);
  };
  canvas.onclick=()=>{
    stopAt=null;
    if(!video.paused)video.pause();
    else if(video.currentTime>=end-.04||video.currentTime<start)fromStart();
    else ready(play);
  };
  range.oninput=()=>seek(+range.value);
  $('restart').onclick=fromStart;
  function showVolume(){
    const label=video.muted?'开启声音':'静音';
    sound.setAttribute('aria-label',label);
    sound.title=label;
    sound.classList.toggle('muted',video.muted);
  }
  sound.onclick=()=>{video.muted=!video.muted};
  video.onvolumechange=showVolume;
  showVolume();
  function display(){
    canvas.classList.remove('waiting');
    video.pause();
    resetPlay();
    if(modal.open)closePlayer();
    const hash=location.hash.slice(1);
    const [a,b,caption,title,intent,points]=floatClips[floatId];
    chapters.v26={label:'天上那座城　/　四段节选　·　全片 01:18',title,intent,span:[0,b-a],
      marks:points.map((point,j)=>[...point,'frames/p'+floatId+j+'.jpg'])};
    id=Object.prototype.hasOwnProperty.call(chapters,hash)?hash:'tide';
    offset=id==='v26'?a:id==='v25'?56:0;
    stopAt=null;
    $('impact').hidden=id!=='tide';
    video.playbackRate=1;
    $('half').setAttribute('aria-pressed','false');
    const overseas=id==='crown'||id==='seat';
    const portrait=id==='v17'||id==='v25'||overseas;
    $('subtitleMenu').hidden=!overseas;
    attachDialogue(video,id,$('subtitleMenu').querySelector('select'));
    $('portraits').hidden=!portrait;
    document.title=chapters[id].label.split('　')[0]+' — 镜头手记';
    $('chaptersFloat').hidden=id!=='v26';
    for(const track of document.querySelectorAll('#study .track'))track.hidden=track.dataset.film!==id;
    [...$('chaptersFloat').children].forEach((x,i)=>x.setAttribute('aria-pressed',i===floatId));
    const scene=chapters[id], yard=id==='yard', war=id==='front'||id==='reverse';
    marks=scene.marks;
    for(const link of document.querySelectorAll('.chapters a,#takes a,#portraits a')){
      const tab=link.closest('.chapters') ? (war?'front':portrait?'v17':id) : id;
      if(link.hash==='#'+tab)link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
    $('kicker').textContent=scene.label;
    $('title').textContent=scene.title;
    $('intent').textContent=scene.intent;
    $('court').hidden=!yard;
    $('study').hidden=$('watch').hidden=yard;
    $('takes').hidden=!war;
    if(yard){
      if(!document.getElementById('yard-data')){
        const script=document.createElement('script');
        script.id='yard-data';
        script.src='yard.js';
        const modes=$('court').querySelectorAll('[data-mode]');
        const tools=$('court').querySelectorAll('[data-area],#y-slide');
        const status=$('yardStatus');
        status.hidden=false;
        status.textContent='正在载入比对数据…';
        tools.forEach(el=>el.disabled=true);
        // Remember the selected view while the comparison data is in flight.
        let requested;
        for(const button of modes)button.onclick=()=>{
          requested=button;
          for(const option of modes)option.setAttribute('aria-pressed',String(option===button));
          $('y-proof').hidden=button.dataset.mode!=='proof';
        };
        script.onload=()=>{
          status.hidden=true;
          tools.forEach(el=>el.disabled=false);
          if(requested&&!$('court').hidden)requested.click();
        };
        script.onerror=()=>{
          script.remove();
          status.textContent='比对数据未能载入，点击重试';
          status.disabled=false;
          status.onclick=()=>{status.disabled=true;display()};
        };
        document.head.append(script);
      }
      return;
    }
    selected=films.find(f=>f.id===id)??{name:'别回头',kind:'正面迎拍',file:'films/reverse.mp4'};
    [start,end]=scene.span;
    range.min=start;
    range.max=end;
    $('limit').textContent=clock(end+offset);
    $('timing').hidden=id!=='round';
    if(segment>=0)$('cuts').children[segment].className='';
    segment=-1;
    $('study').classList.toggle('wide',war||id==='v17');
    $('study').classList.toggle('vertical',id==='v25'||overseas);
    $('stops').replaceChildren();
    for(const [i,[,name,t]] of marks.entries()){
      const button=document.createElement('button');
      const img=new Image();
      const src=marks[i][4]||'frames/'+id+(i+1)+'.jpg';
      const preview=previews[id]?.[i];
      if(preview && img.decode){
        img.src=preview;
        const full=new Image();
        full.src=src;
        full.decode().then(()=>{img.src=src},()=>{if(!img.naturalWidth)img.src=src});
      }else img.src=src;
      img.alt='';
      button.append(img,name);
      if(id==='tide'){
        const cue=document.createElement('time');
        cue.textContent=clock(t);
        button.append(cue);
      }
      button.onclick=()=>seek(t);
      $('stops').appendChild(button);
    }
    active=-1;
    canvas.classList.add('opening');
    const poster=id==='v26'&&floatId!==3 ? 'frames/key'+floatId+'.jpg' :
      id==='v25' ? 'frames/v251.jpg' : 'films/'+id+'.jpg?v=6';
    video.poster=poster;
    const preview=previews[id]?.[0];
    canvas.style.backgroundImage='url("'+poster+'")'+(preview?',url("'+preview+'")':'');
    loadClip(id==='v26'?'frames/cut'+floatId+'.mp4':id==='v25'?'frames/key-end.mp4':selected.file);
    update(start);
  }
  window.addEventListener('hashchange',display);
  display();
}
