// Original English dialogue and optional Chinese subtitles. Stored with the offline player.
const dialogue = {
  crown: [
    [.62,2.30,'国王死于中毒。','The king died of poison.'],
    [2.50,4.11,'卫兵，拿下王后。','Guards, take the queen.'],
    [4.69,5.40,'有意思。','Funny.'],
    [6.29,8.04,'医师在你的披风里找到了这个。','The healer found this in your cloak.'],
    [8.09,9.40,'烧了它！一派胡言！','Burn that lie!'],
    [9.57,11.33,'拔剑！现在就杀了她！','Draw steel and end her now!'],
    [13.64,14.93,'队长，走近些。','Step closer, Captain.'],
    [14.96,16.69,'告诉他，谁给你的人发饷。','And tell him who paid your men.'],
    [17.65,18.88,'恕我失礼，大人。','Forgive me, my lord.'],
    [19.19,20.51,'我效忠于王后。','I serve the queen.'],
    [22.18,23.97,'向你的新王下跪，','Kneel to your new king,'],
    [24.40,25.93,'要么把脑袋留在这儿。','or drop your head here.']
  ],
  seat: [
    [.47,2.30,'明天也得给你的书包留个座吗？','Does your backpack need a seat tomorrow too?'],
    [2.90,4.41,'莉芙，我正要把它挪开。','Liv, I was gonna move it.'],
    [4.61,6.19,'是挪了。挪到我座位上了。','You did. Onto my chair.'],
    [7.71,9.45,'泰勒又在学接吻的声音。','Tyler made that kissing noise again.'],
    [10.23,11.97,'化学课上你不在，他也这样。',"He does it in chem when you're not even there."],
    [12.30,13.23,'你也笑了。','You laughed too.'],
    [14.77,15.98,'我是冲你笑的。','I smiled at you.'],
    [16.60,17.98,'对啊，我说的就是这个。',"Yeah. That's what I mean."],
    [18.17,20.07,'本，我两只手都端着餐盘。','Ben, I had a tray in both hands.'],
    [20.30,21.89,'我以为你会往旁边挪挪。','I thought you were gonna scoot over.'],
    [27.74,29.08,'明天也能这样吗？','Can you do that tomorrow?'],
    [29.21,29.97,'嗯。','Yeah.']
  ]
};
let language='zh';
function attachDialogue(video,id,select) {
  const rows=dialogue[id];
  const stamp=t=>'00:00:'+t.toFixed(3).padStart(6,'0');
  const render=()=>{
    const old=video.querySelector('track');
    if(old){
      old.track.mode='disabled';
      old.remove();
      URL.revokeObjectURL(old.src);
    }
    if (!rows || language==='off') return;
    const index=language==='zh'?2:3;
    const content=rows.map(row=>stamp(row[0])+' --> '+stamp(row[1])+'\n'+row[index]).join('\n\n');
    const track=document.createElement('track');
    track.kind='subtitles';
    track.srclang=language;
    track.label=language==='zh'?'中文':'English';
    track.default=true;
    track.src=URL.createObjectURL(new Blob(['WEBVTT\n\n'+content+'\n'],{type:'text/vtt'}));
    video.appendChild(track);
    track.track.mode='showing';
  };
  select.hidden=!rows;
  select.value=language;
  select.onchange=rows?()=>{
    language=select.value;
    render();
    for (const other of document.querySelectorAll('select.cc')) {
      if(!other.hidden && other.value!==language){
        other.value=language;
        other.onchange();
      }
    }
  }:null;
  render();
}

const playFullFilm = (() => {
  const dialog = document.getElementById('viewer');
  const video = document.getElementById('original');
  const quality = document.getElementById('quality');
  const cc = dialog.querySelector('.cc');
  if (navigator.connection?.saveData) quality.value = 'lite';
  const screenBox = document.getElementById('screenBox');
  const enter = document.getElementById('widePlay');
  const leave = document.getElementById('leaveWide');
  const wide = () => screenBox.classList.contains('wide');
  let locked = false;
  function normalView() {
    if (!wide()) return;
    screenBox.classList.remove('wide');
    leave.hidden = true;
    if (locked) screen.orientation.unlock();
    locked = false;
    if (dialog.open) enter.focus({preventScroll:true});
    if (document.fullscreenElement === screenBox) document.exitFullscreen();
  }
  enter.onclick = async () => {
    screenBox.classList.add('wide');
    leave.hidden = false;
    leave.focus({preventScroll:true});
    // When native fullscreen or orientation lock is unavailable the inner frame
    // rotates within the viewport. Never reload the playing media on rotation.
    if (!document.fullscreenEnabled || !screenBox.requestFullscreen) return;
    try {
      await screenBox.requestFullscreen({navigationUI:'hide'});
      if (wide() && screen.orientation?.lock) {
        await screen.orientation.lock('landscape');
        if (wide()) locked = true;
        else screen.orientation.unlock();
      }
    } catch (err) {
      if (!['NotSupportedError','SecurityError','TypeError','NotAllowedError','AbortError'].includes(err.name))
        console.warn('全屏不可用，使用页内横屏',err);
    }
  };
  leave.onclick = normalView;
  screenBox.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement !== screenBox) normalView();
  });
  dialog.addEventListener('cancel', e => {
    if (wide()) { e.preventDefault(); normalView(); }
  });
  const help = document.createElement('div');
  help.id = 'videoHelp';
  help.hidden = true;
  help.innerHTML = '<span role="status"></span><div><button type="button" id="tryLite">切到流畅</button><button type="button" id="retryFilm">重试</button><a target="_blank" rel="noopener">单独打开</a></div>';
  document.getElementById('wideArea').appendChild(help);
  const smooth = help.querySelector('#tryLite');
  const retry = help.querySelector('#retryFilm');
  let file, pendingTime, timer;
  let manual = false;
  function lowerQuality() {
    return { films:'lite', lite:'mobile' }[quality.value];
  }
  function stepDown(play) {
    quality.value = lowerQuality();
    load(position(),play);
  }
  function clearWait() {
    clearTimeout(timer);
    help.hidden = true;
    dialog.removeAttribute('aria-busy');
  }
  function offer(message) {
    clearWait();
    smooth.hidden = !lowerQuality();
    smooth.textContent = quality.value === 'films' ? '切到流畅' : '切到省流';
    retry.textContent = message === '点击继续播放' ? '播放' : '重试';
    help.querySelector('span').textContent = message;
    help.hidden = false;
  }
  function watchLoad() {
    if (!help.hidden || !dialog.open) return;
    clearTimeout(timer);
    const started = video.currentTime > .1 && !pendingTime;
    const delay = !manual && lowerQuality() ? (started ? 3200 : 8000) : 6000;
    timer = setTimeout(() => {
      if (!dialog.open || (video.paused && video.readyState >= 2)) return;
      // Keep a manual choice on slow links. Only step down automatically on default playback.
      if (!manual && lowerQuality() && !video.paused) stepDown(true);
      else offer('载入较慢，可以继续等候');
    },delay);
  }
  function release() {
    normalView();
    clearWait();
    video.onloadedmetadata = video.onplaying = video.oncanplay = null;
    video.onseeked = video.onwaiting = video.onerror = null;
    video.pause();
    attachDialogue(video,null,cc);
    video.removeAttribute('src');
    video.removeAttribute('poster');
    video.load();
  }
  function position() {
    return pendingTime || video.currentTime || 0;
  }
  function load(at, play) {
    const url = quality.value + '/' + file;
    clearWait();
    pendingTime = at;
    help.querySelector('a').href = url;
    dialog.setAttribute('aria-busy','true');
    video.onwaiting = watchLoad;
    video.oncanplay = video.onplaying = () => {
      if (!pendingTime) clearWait();
    };
    video.onseeked = null;
    video.onloadedmetadata = () => {
      dialog.removeAttribute('aria-busy');
      if (!pendingTime) return;
      const resumeAt = Math.min(pendingTime, video.duration);
      let retries = 0;
      video.onseeked = () => {
        // WebKit can report the first frame after a source change, even after seeking.
        if (video.currentTime < .2 && resumeAt > .5 && retries < 2) {
          retries++;
          video.currentTime = resumeAt;
          return;
        }
        video.onseeked = null;
        pendingTime = 0;
        clearWait();
      };
      video.currentTime = resumeAt;
    };
    video.onerror = () => {
      if (!dialog.open) return;
      if (lowerQuality()) {
        stepDown(play);
      } else {
        offer('影片未能载入，请检查网络');
      }
    };
    video.src = url;
    watchLoad();
    if (play) video.play().catch(error => {
      if (!dialog.open || error.name === 'AbortError' || video.getAttribute('src') !== url) return;
      if (error.name === 'NotAllowedError') offer('点击继续播放');
    });
    else video.load();
  }
  smooth.onclick = () => stepDown(true);
  retry.onclick = () => load(position(),true);
  quality.onchange = () => {
    manual = true;
    load(position(), !video.paused || !!video.error);
  };
  document.getElementById('close').onclick = () => dialog.close();
  dialog.onclose = () => { if (!dialog.open) release(); };
  return (path, start = 0) => {
    if (typeof dialog.showModal !== 'function') {
      location.assign(start ? path+'#t='+start : path);
      return;
    }
    file = path.split('/').pop();
    enter.hidden = ['su.mp4','seat.mp4','crown.mp4'].includes(file);
    const film = path.replace('/tide-long.mp4','/tide.mp4');
    for (const track of dialog.querySelectorAll('.track')) {
      track.hidden = film !== 'films/' + track.dataset.film + '.mp4';
    }
    video.poster = film === 'films/tide.mp4' ? 'films/tide-mecha.jpg' : film.replace('.mp4','.jpg?v=6');
    attachDialogue(video,file.split('.')[0],cc);
    dialog.showModal();
    load(start,true);
  };
})();
