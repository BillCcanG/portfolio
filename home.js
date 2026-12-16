'use strict';
const $ = id => document.getElementById(id);
const films = Array.from(document.querySelectorAll('.reel button'));
const scene = document.querySelector('.scene');
const viewer = $('viewer');
let current = films[0];
const lines = {
  tide: $('logline').textContent,
  v26:'穿过大厅，他看见窗外悬着一座城。',
  crown:'“Step closer, Captain.”',
  seat:'“I smiled at you.”',
  front:'他把照片塞回衣襟，跟上了前面的人。',
  round:'擂台上挥出去的一拳，落在了后厨。',
  v25:'父亲一直站在她们身后，手里攥着钥匙。',
  v17:'栏杆早就抬起来了，两个人还站在原地。'
};
$('prev').onclick = () => advance(-1);
$('next').onclick = () => advance(1);
$('longcut').onclick = () => {
  $('now').textContent = '防波堤　/　完整版';
  playFullFilm('films/tide-long.mp4');
};

function select(button, writeHash = true) {
  if (writeHash && location.hash !== '#' + button.dataset.id) {
    history.replaceState(null, '', '#' + button.dataset.id);
  }
  document.title = button.getAttribute('aria-label') + ' — 王子畅 · 影像作品集';
  if (current === button) return;
  current.setAttribute('aria-pressed', 'false');
  current = button;
  current.setAttribute('aria-pressed', 'true');
  const {id, kind, time, label, href} = button.dataset;
  $('name').textContent = button.getAttribute('aria-label');
  $('poster').setAttribute('aria-label', '播放' + button.getAttribute('aria-label'));
  $('genre').textContent = kind;
  $('longcut').hidden = id !== 'tide';
  $('playtext').textContent = id === 'tide' ? '播放动作版' : '播放影片';
  $('logline').textContent = lines[id];
  const overseas=id==='crown'||id==='seat';
  $('name').lang=overseas?'en':'zh-CN';
  $('language').hidden=$('partner').hidden=!overseas;
  const links=document.querySelectorAll('header nav a');
  links[0].toggleAttribute('aria-current',!overseas);
  links[1].toggleAttribute('aria-current',overseas);
  links[overseas?1:0].setAttribute('aria-current','page');
  if(overseas){
    $('partner').href=id==='crown'?'#seat':'#crown';
    $('partner').textContent='另一部短剧';
    $('partner').setAttribute('aria-label','切换至 '+films.find(b=>b.dataset.id===(id==='crown'?'seat':'crown')).getAttribute('aria-label'));
  }
  $('pos').textContent = String(films.indexOf(button)+1).padStart(2,'0');
  $('length').textContent = time;
  $('detail').hidden = !href;
  $('detail').textContent = label || '';
  $('detail').href = href || '';
  let cover = button.querySelector('img').cloneNode();
  if (id === 'v25' || overseas) {
    cover = document.createElement('div');
    cover.className = 'triptych';
    const keys=id==='crown'?['crown1','crown2','crown4']:id==='seat'?['seat3','seat2','seat4']:['key-1','key-2','key-3'];
    for (const key of keys) {
      const image = new Image();
      image.src = 'frames/' + key + '.jpg';
      image.alt = '';
      cover.append(image);
    }
  }
  cover.classList.add('still', id);
  const previous = scene.lastElementChild;
  scene.replaceChildren(previous, cover);
  const transition = cover.getAnimations()[0];
  if (transition) transition.finished.then(() => previous.remove(), () => previous.remove());
  else previous.remove();
}

function advance(step) {
  const next = films[(films.indexOf(current) + step + films.length) % films.length];
  select(next);
  if (films.includes(document.activeElement)) next.focus({preventScroll:true});
}
function route() {
  if (viewer.open) viewer.close();
  const id = location.hash.slice(1) || new URLSearchParams(location.search).get('v');
  const entry = {game:'v26', film:'front', drama:'v25', action:'round', story:'v17'};
  select(films.find(f => f.dataset.id === (entry[id] || id)) || films[0], false);
}
route();
window.addEventListener('hashchange', route);
window.addEventListener('pageshow', event => { if (event.persisted) route(); });
for (const film of films) film.onclick = () => select(film);
window.addEventListener('keydown', event => {
  if (document.querySelector('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowRight') advance(1);
  if (event.key === 'ArrowLeft') advance(-1);
});
let start;
$('poster').ontouchstart = event => { start = event.touches[0] };
$('poster').addEventListener('touchend', event => {
  const end = event.changedTouches[0], dx = end.clientX - start.clientX;
  if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.6) {
    event.preventDefault();
    advance(dx < 0 ? 1 : -1);
  }
}, {passive:false});

$('poster').onclick = $('watch').onclick = () => {
  $('now').textContent = current.getAttribute('aria-label') + '　 /　 ' + current.dataset.kind;
  playFullFilm('films/' + current.dataset.id + '.mp4');
};
