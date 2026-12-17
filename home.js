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
  su:'一家人赶飞机，车里没给她留座。',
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
  document.title = button.getAttribute('aria-label') + ' — 影像作品集';
  if (current === button) return;
  current.setAttribute('aria-pressed', 'false');
  current = button;
  current.setAttribute('aria-pressed', 'true');
  const {id, kind, time, label, href} = button.dataset;
  const name = $('name'), title = button.getAttribute('aria-label');
  name.classList.toggle('series', id === 'su');
  if (id === 'su') {
    const [first, last] = title.split('，');
    name.replaceChildren(first+'，',document.createElement('br'),last);
  } else name.textContent = title;
  $('poster').setAttribute('aria-label', '播放' + button.getAttribute('aria-label'));
  $('genre').textContent = kind;
  $('concept').hidden = $('score').hidden = $('longcut').hidden = id !== 'tide';
  $('episode2').hidden = id !== 'su';
  $('playtext').textContent = id === 'tide' ? '播放动作版' : id === 'su' ? '连播两集' : '播放影片';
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
  showArtwork(button);
}

// Only the selected film needs full-size stills. The reel doubles as an instant preview.
async function showArtwork(button) {
  const id = button.dataset.id;
  if (id === 'tide') return showMecha();
  const thumb = button.querySelector('img');
  const main = 'films/'+id+'.jpg?v=6';
  const sides = {crown:['crown1','crown4'],seat:['seat3','seat4'],su:['su-car','su-road']}[id];
  const paths = sides ? ['frames/'+sides[0]+'.jpg',main,'frames/'+sides[1]+'.jpg'] : [main];
  const preview = new Image();
  preview.alt = '';
  preview.src = thumb.currentSrc || thumb.src;
  preview.className = 'still '+id+' preview';
  if (preview.decode) await preview.decode().catch(()=>{});
  if (button !== current) return;
  if (preview.naturalWidth) scene.replaceChildren(preview);
  const stills = paths.map(async url => {
    const image = new Image();
    image.alt = '';
    image.fetchPriority = url === main ? 'high' : 'auto';
    const ready = new Promise(resolve => { image.onload = () => resolve(true); image.onerror = () => resolve(false); });
    image.src = url;
    if (!await ready) return null;
    if (image.decode) await image.decode().catch(()=>{});
    return image;
  });
  const primary = await stills[sides?1:0];
  if (!primary || button !== current) return;
  primary.className = 'still '+id;
  scene.replaceChildren(primary);
  if (!sides) return;
  const [left, ,right] = await Promise.all(stills);
  if (!left || !right || !primary.isConnected) return;
  const cover = document.createElement('div');
  cover.className = 'still triptych '+id;
  primary.className = '';
  cover.append(left,primary,right);
  scene.replaceChildren(cover);
}

function advance(step) {
  const next = films[(films.indexOf(current) + step + films.length) % films.length];
  select(next);
  if (films.includes(document.activeElement)) next.focus({preventScroll:true});
}
function route() {
  if (viewer.open) viewer.close();
  const id = location.hash.slice(1) || new URLSearchParams(location.search).get('v');
  const entry = {game:'v26', film:'front', drama:'su', v25:'su', action:'round', story:'v17'};
  select(films.find(f => f.dataset.id === (entry[id] || id)) || films[0], false);
}
const mecha = scene.querySelector('picture');
function showMecha() {
  if (!mecha.isConnected) scene.replaceChildren(mecha);
  const primary = mecha.querySelector('img');
  if (primary.complete && primary.naturalWidth) return;
  const thumb = films[0].querySelector('img');
  const initial = new Image();
  initial.className = 'still tide preview';
  initial.alt = '';
  initial.src = thumb.currentSrc || thumb.src;
  scene.prepend(initial);
  primary.onload = () => initial.remove();
  primary.onerror = () => mecha.remove();
  if (primary.complete && !primary.naturalWidth) mecha.remove();
}
showMecha();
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

function screenFilm(start = 0) {
  const {id, kind} = current.dataset;
  $('now').textContent = current.getAttribute('aria-label') + (id === 'su' ? '' : '　 /　 ' + kind);
  playFullFilm('films/' + id + '.mp4', start);
}
$('poster').onclick = $('watch').onclick = () => screenFilm();
$('episode2').onclick = () => screenFilm(136.3);
