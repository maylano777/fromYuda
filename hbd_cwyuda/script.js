const els = document.querySelectorAll('.fade-el');
const obs = new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    }
  });
}, {threshold:0.15, rootMargin:'0px 0px -40px 0px'});
els.forEach(el=>obs.observe(el));

// ---- Background music ----
const bgm = document.getElementById('bgm');
const musicBtn = document.getElementById('musicToggle');

function setPlayingUI(isPlaying){
  musicBtn.classList.toggle('is-playing', isPlaying);
  musicBtn.setAttribute('aria-pressed', String(isPlaying));
  musicBtn.setAttribute('aria-label', isPlaying ? 'Jeda musik' : 'Putar musik');
}

// Coba autoplay saat halaman dibuka (banyak browser akan menolak ini
// sampai ada interaksi dari user, makanya ada fallback di bawah)
bgm.play().then(()=> setPlayingUI(true)).catch(()=> setPlayingUI(false));

// Begitu user pertama kali tap/klik di mana pun, coba mainkan lagi
function firstGesture(){
  if(bgm.paused){
    bgm.play().then(()=> setPlayingUI(true)).catch(()=>{});
  }
  document.removeEventListener('click', firstGesture);
  document.removeEventListener('touchstart', firstGesture);
}
document.addEventListener('click', firstGesture, {once:true});
document.addEventListener('touchstart', firstGesture, {once:true});

// Tombol manual play/pause
musicBtn.addEventListener('click', function(e){
  e.stopPropagation();
  if(bgm.paused){
    bgm.play().then(()=> setPlayingUI(true)).catch(()=>{});
  } else {
    bgm.pause();
    setPlayingUI(false);
  }
});

// ---- Paper notes ----
const noteOverlay = document.getElementById('noteOverlay');
const noteBigBody = document.getElementById('noteBigBody');
const noteClose = document.getElementById('noteClose');
const paperNotes = document.querySelectorAll('.paper-note');
let lastNote = null;

function openNote(note){
  lastNote = note;
  noteBigBody.innerHTML =
    note.querySelector('.note-text').innerHTML +
    note.querySelector('.note-sign').outerHTML;
  noteBigBody.scrollTop = 0;
  noteOverlay.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  noteClose.focus();
}
function closeNote(){
  noteOverlay.classList.remove('is-open');
  document.body.style.overflow = '';
  if(lastNote) lastNote.focus();
}

paperNotes.forEach(note => {
  note.addEventListener('click', () => openNote(note));
  note.addEventListener('keydown', e => {
    if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openNote(note); }
  });
});

function markLongNotes(){
  paperNotes.forEach(note => {
    const t = note.querySelector('.note-text');
    note.classList.toggle('is-long', t.scrollHeight > t.clientHeight + 2);
  });
}
(document.fonts ? document.fonts.ready : Promise.resolve()).then(markLongNotes);
window.addEventListener('resize', markLongNotes);

noteClose.addEventListener('click', closeNote);
noteOverlay.addEventListener('click', e => { if(e.target === noteOverlay) closeNote(); });
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeNote(); });
/* sakura.js — taruh SETELAH <script src="extras.js"></script>
   Mengganti ombak di bawah video dengan pohon sakura + kelopak berguguran.
   CSS-nya sudah ada di dalam file ini, jadi nggak perlu file css tambahan. */
(function(){
  var css =
    '.sakura-scene{position:relative;width:min(520px,100%);aspect-ratio:400/250;margin:.2rem auto 2.4rem;overflow:hidden;}' +
    '.sakura-scene svg{position:absolute;inset:0;width:100%;height:100%;display:block;}' +
    '.sk-crown{transform-origin:200px 150px;animation:skSway 6s ease-in-out infinite alternate;}' +
    '@keyframes skSway{from{transform:rotate(-.8deg);}to{transform:rotate(.8deg);}}' +
    '.sk-petal{position:absolute;opacity:0;pointer-events:none;' +
      'animation:skFall var(--d) linear var(--dl) infinite;}' +
    '.sk-petal i{display:block;border-radius:150% 0 150% 0;' +
      'background:linear-gradient(135deg,#fff0f6,var(--c));' +
      'animation:skSpin var(--sp) ease-in-out infinite alternate;}' +
    '@keyframes skFall{' +
      '0%{top:14%;left:var(--x0);opacity:0;}' +
      '10%{opacity:1;}' +
      '88%{opacity:1;}' +
      '100%{top:90%;left:var(--x1);opacity:0;}}' +
    '@keyframes skSpin{' +
      'from{transform:translateX(-7px) rotate(-35deg);}' +
      'to{transform:translateX(9px) rotate(55deg);}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  // Angka acak yang selalu sama setiap dibuka, supaya pohonnya konsisten
  var seed = 7;
  function rnd(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  var pinks = ['#ffd0e2', '#ffbcd6', '#ffe3ee', '#ffa8c9', '#fff0f6'];

  // Mahkota bunga
  var crown = '';
  for (var i = 0; i < 95; i++) {
    var a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
    var cx = 200 + Math.cos(a) * r * 140;
    var cy = 88 + Math.sin(a) * r * 60;
    var rad = 6 + rnd() * 7;
    var col = pinks[Math.floor(rnd() * pinks.length)];
    crown += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + rad.toFixed(1) +
             '" fill="' + col + '" opacity="' + (0.8 + rnd() * 0.2).toFixed(2) + '"/>';
  }

  // Kelopak yang sudah jatuh di tanah
  var ground = '';
  for (var g = 0; g < 16; g++) {
    ground += '<ellipse cx="' + (45 + rnd() * 310).toFixed(1) + '" cy="' + (241 + rnd() * 6).toFixed(1) +
              '" rx="4" ry="2.2" fill="' + pinks[Math.floor(rnd() * pinks.length)] +
              '" opacity=".85" transform="rotate(' + Math.floor(rnd() * 180) + ' 200 244)"/>';
  }

  var svg =
    '<svg viewBox="0 0 400 250" aria-hidden="true">' +
      '<ellipse cx="200" cy="245" rx="185" ry="8" fill="#7a2a52" opacity=".55"/>' +
      '<g fill="none" stroke="#4a1d36" stroke-linecap="round">' +
        '<path d="M200 246 C198 212 203 184 196 152" stroke-width="14"/>' +
        '<path d="M197 168 C180 152 160 142 135 120" stroke-width="8"/>' +
        '<path d="M198 152 C215 137 240 130 268 108" stroke-width="8"/>' +
        '<path d="M196 152 C194 128 200 108 206 88" stroke-width="6"/>' +
        '<path d="M160 142 C150 134 130 137 112 130" stroke-width="4"/>' +
        '<path d="M240 130 C255 132 272 128 292 136" stroke-width="4"/>' +
        '<path d="M135 120 C128 108 124 98 120 88" stroke-width="3"/>' +
        '<path d="M268 108 C272 98 280 92 288 84" stroke-width="3"/>' +
        '<path d="M206 88 C196 78 188 74 180 66" stroke-width="3"/>' +
      '</g>' +
      '<g class="sk-crown">' + crown + '</g>' +
      '<g>' + ground + '</g>' +
    '</svg>';

  // Kelopak yang berguguran
  var petals = '';
  for (var p = 0; p < 22; p++) {
    var size = 7 + Math.floor(rnd() * 7);
    var x0 = 14 + rnd() * 64;
    var x1 = x0 + (-10 + rnd() * 30);
    var dur = 5 + rnd() * 5;
    var col2 = pinks[Math.floor(rnd() * pinks.length)];
    petals += '<span class="sk-petal" style="--x0:' + x0.toFixed(1) + '%;--x1:' + x1.toFixed(1) +
              '%;--d:' + dur.toFixed(1) + 's;--dl:-' + (rnd() * dur).toFixed(1) + 's;--sp:' +
              (1.6 + rnd() * 2).toFixed(1) + 's;--c:' + col2 + '"><i style="width:' + size +
              'px;height:' + Math.round(size * 0.75) + 'px"></i></span>';
  }

  var scene = document.createElement('div');
  scene.className = 'sakura-scene';
  scene.setAttribute('aria-hidden', 'true');
  scene.innerHTML = svg + petals;

  var wave = document.querySelector('.wave-anim');
  if (wave) {
    wave.replaceWith(scene);
  } else {
    var cap = document.querySelector('.video-caption');
    if (cap) cap.after(scene);
  }
})();