/* ═══════════════════════════════════════════════
   GOKUMONKYO — main.js
   10 escenas: 1·2·3·4·4B·5·6·7·8·9
   Partículas · Navegación · Transformaciones
════════════════════════════════════════════════ */
'use strict';

/* ── MAPA DE ESCENAS (en orden narrativo) ────── */
const SCENE_ORDER = [
  'scene-1','scene-1b','scene-2','scene-3','scene-3b','scene-4',
  'scene-4b','scene-5','scene-6','scene-7',
  'scene-8','scene-9'
];
const TOTAL = SCENE_ORDER.length;

/* ── DATOS DE HOTSPOTS (escena 4) ────────────── */
const PANEL_DATA = [
  { src: 'assets/photos/carta-2.jpg',       label: 'Panel superior',  text: '«Un deseo para el futuro»' },
  { src: 'assets/photos/luna-panel.jpg',    label: 'Panel izquierdo', text: 'La luna' },
  { src: 'assets/photos/carta-1.jpg',       label: 'Panel inferior',  text: '«Esta Navidad»' },
  { src: 'assets/photos/caja-abierta.jpg',  label: 'Panel derecho',   text: 'Decoración' },
  { src: 'assets/photos/anillos-abiertos.jpg', label: 'Centro',       text: 'La cajita con los anillos' },
];

/* ── ESTADO GLOBAL ───────────────────────────── */
const G = {
  idx:           0,
  busy:          false,
  s3step:        0,
  s3bOpen:       false,   /* estado de la caja digital */
  s3bFocusedPanel: null,  /* panel enfocado en la caja 3D */
  s5idx:         0,
  s6idx:         0,
  s7idx:         0,
};

/* ── UTILIDADES ──────────────────────────────── */
const $   = id => document.getElementById(id);
const qsa = s  => [...document.querySelectorAll(s)];
const clamp = (n,a,b) => Math.min(Math.max(n,a),b);

/* ══════════════════════════════════════════════
   PARTÍCULAS
══════════════════════════════════════════════ */
(function initParticles() {
  const cv  = $('particles-canvas');
  const ctx = cv.getContext('2d');
  let W, H, pts;

  const resize = () => {
    W = cv.width  = innerWidth;
    H = cv.height = innerHeight;
  };

  const mkPt = () => {
    const r = Math.random();
    const col = r < .28 ? 'rgba(201,168,76,'
              : r < .52 ? 'rgba(232,146,124,'
              : r < .68 ? 'rgba(155,126,200,'
              :            'rgba(74,144,217,';
    return {
      x: Math.random()*W, y: Math.random()*H,
      vx:(Math.random()-.5)*.28, vy:(Math.random()-.5)*.28,
      sz: Math.random()*1.5+.4,
      a:  Math.random()*.45+.07,
      da: (Math.random()>.5?1:-1)*.003,
      star: Math.random()<.16, col,
    };
  };

  const build = n => { pts = Array.from({length:n}, mkPt); };

  const drawStar = (x,y,r,a,col) => {
    ctx.save(); ctx.globalAlpha=a; ctx.translate(x,y);
    ctx.beginPath();
    for(let i=0;i<4;i++){
      const ang=(i/4)*Math.PI*2;
      ctx.lineTo(Math.cos(ang)*(i%2?r*.8:r*2.3), Math.sin(ang)*(i%2?r*.8:r*2.3));
    }
    ctx.closePath(); ctx.fillStyle=col+a+')'; ctx.fill(); ctx.restore();
  };

  /* Burst dorado (escena 9) */
  let burst = [];
  window._goldBurst = () => {
    for(let i=0;i<40;i++) burst.push({
      x: W/2+(Math.random()-.5)*W*.5,
      y: H/2+(Math.random()-.5)*H*.5,
      vx:(Math.random()-.5)*1.4,
      vy:-(Math.random()*1.7+.3),
      a:.95, sz:Math.random()*2.6+1,
    });
  };

  /* Corazones flotantes continuos (escena 9) */
  let hearts = [];
  let heartsActive = false;

  const drawHeart = (x, y, sz, a, col) => {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, y);
    ctx.scale(sz, sz);
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.bezierCurveTo( 5, -8,  10, -3,  0,  5);
    ctx.bezierCurveTo(-10, -3, -5, -8,  0, -3);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  };

  const mkHeart = () => ({
    x:  Math.random() * W,
    y:  H + 20,
    vx: (Math.random() - .5) * .6,
    vy: -(Math.random() * .8 + .4),
    sz: Math.random() * 1.4 + .5,
    a:  Math.random() * .5 + .3,
    da: -(Math.random() * .002 + .001),
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: Math.random() * .03 + .01,
    col: ['rgba(232,146,124,1)','rgba(201,168,76,1)','rgba(155,126,200,1)','rgba(248,180,180,1)'][Math.floor(Math.random()*4)],
  });

  window._startHearts = () => { heartsActive = true; };
  window._stopHearts  = () => { heartsActive = false; hearts = []; };

  /* Corazones siempre activos desde el inicio */
  heartsActive = true;

  const loop = () => {
    ctx.clearRect(0,0,W,H);
    for(const p of pts){
      p.x+=p.vx; p.y+=p.vy; p.a+=p.da;
      if(p.a<.05||p.a>.55) p.da*=-1;
      if(p.x<0)p.x=W; if(p.x>W)p.x=0;
      if(p.y<0)p.y=H; if(p.y>H)p.y=0;
      if(p.star) drawStar(p.x,p.y,p.sz,p.a,p.col);
      else{
        ctx.beginPath(); ctx.arc(p.x,p.y,p.sz,0,Math.PI*2);
        ctx.fillStyle=p.col+p.a+')'; ctx.fill();
      }
    }
    burst = burst.filter(s=>s.a>0);
    for(const s of burst){
      s.x+=s.vx; s.y+=s.vy; s.vy+=.025; s.a-=.007;
      ctx.beginPath(); ctx.arc(s.x,s.y,s.sz,0,Math.PI*2);
      ctx.fillStyle=`rgba(201,168,76,${s.a})`; ctx.fill();
    }

    /* Corazones flotantes */
    if(heartsActive && Math.random() < .06) hearts.push(mkHeart());
    hearts = hearts.filter(h => h.a > 0 && h.y > -30);
    for(const h of hearts){
      h.wobble += h.wobbleSpeed;
      h.x  += h.vx + Math.sin(h.wobble) * .4;
      h.y  += h.vy;
      h.a  += h.da;
      drawHeart(h.x, h.y, h.sz, Math.max(0, h.a), h.col);
    }

    requestAnimationFrame(loop);
  };

  window.addEventListener('resize',()=>{
    resize(); build(Math.min(Math.floor(W*H/9000),175));
  });
  resize(); build(Math.min(Math.floor(W*H/9000),175)); loop();
})();

/* ══════════════════════════════════════════════
   PROGRESO
══════════════════════════════════════════════ */
function updateProgress() {
  const pct = (G.idx/(TOTAL-1))*100;
  $('progress-fill').style.width = pct+'%';
  $('progress-label').textContent = `${G.idx+1} / ${TOTAL}`;
}

/* ══════════════════════════════════════════════
   NAVEGACIÓN ENTRE ESCENAS
══════════════════════════════════════════════ */
function goTo(toIdx, dir) {
  if(G.busy) return;
  if(toIdx<0||toIdx>=TOTAL||toIdx===G.idx) return;
  G.busy = true;

  const curEl = $(SCENE_ORDER[G.idx]);
  const nxtEl = $(SCENE_ORDER[toIdx]);

  curEl.classList.remove('active');
  curEl.classList.add(dir==='fwd'?'exit-up':'exit-dn');

  nxtEl.style.transform = dir==='fwd'?'translateY(34px)':'translateY(-34px)';
  nxtEl.style.opacity   = '0';
  nxtEl.classList.add('active');
  nxtEl.getBoundingClientRect();
  nxtEl.style.transform = '';
  nxtEl.style.opacity   = '';

  setTimeout(()=>{
    curEl.classList.remove('exit-up','exit-dn');
    G.idx  = toIdx;
    G.busy = false;
    updateProgress();
    onEnter(toIdx);
  }, 900);
}

/* ── AVANZAR (con lógica por escena) ─────────── */
function advance() {
  const sceneId = SCENE_ORDER[G.idx];

  if(sceneId==='scene-3') {
    if(G.s3step < 2) { s3NextStep(); return; }
    G.s3step = 0;
  }

  /* Escena 3B: si la caja no está abierta, abrirla primero */
  if(sceneId==='scene-3b') {
    if(!G.s3bOpen) { dboxOpen(); return; }
  }

  if(sceneId==='scene-5' && G.s5idx<2) { layerNav('s5',+1,2); return; }
  if(sceneId==='scene-6' && G.s6idx<1) { layerNav('s6',+1,1); return; }
  if(sceneId==='scene-7' && G.s7idx<2) { layerNav('s7',+1,2); return; }

  goTo(G.idx+1,'fwd');
}

function retreat() {
  const sceneId = SCENE_ORDER[G.idx];
  if(sceneId==='scene-5' && G.s5idx>0) { layerNav('s5',-1,1); return; }
  if(sceneId==='scene-6' && G.s6idx>0) { layerNav('s6',-1,1); return; }
  if(sceneId==='scene-7' && G.s7idx>0) { layerNav('s7',-1,2); return; }
  goTo(G.idx-1,'bwd');
}

/* ══════════════════════════════════════════════
   LÓGICA AL ENTRAR EN CADA ESCENA
══════════════════════════════════════════════ */
function onEnter(idx) {
  const id = SCENE_ORDER[idx];
  if(id==='scene-1')  initS1();
  if(id==='scene-1b') initS1b();
  if(id==='scene-2')  initS2();
  if(id==='scene-3')  initS3();
  if(id==='scene-3b') initS3b();
  if(id==='scene-4')  initS4();
  if(id==='scene-4b') initS4b();
  if(id==='scene-5')  initSCard('s5',2);
  if(id==='scene-6')  initSCard('s6',1);
  if(id==='scene-7')  initS7();
  if(id==='scene-8')  initS8();
  if(id==='scene-9')  initS9();
}

/* ── REANIMADOR ──────────────────────────────── */
function reanimate(el, anim) {
  if(!el) return;
  el.style.animation = 'none';
  el.style.opacity   = '0';
  el.getBoundingClientRect();
  el.style.animation = anim;
}

/* ══════════════════════════════════════════════
   ESCENA 1
══════════════════════════════════════════════ */
function initS1() {
  qsa('#s1-title .letter').forEach((el,i)=>{
    reanimate(el, `letter-in .55s ${.38+i*.09}s forwards`);
  });
  reanimate($('s1-eyebrow'), 'fadein .8s .3s forwards');
  reanimate($('s1-sub'),     'fadein .8s 1.6s forwards');
  const ph = $('s1-photo-reveal');
  reanimate(ph, 'fadein-up .9s 2s forwards');
}

/* ══════════════════════════════════════════════
   ESCENA 1B — CARTA DE INTENCIÓN
══════════════════════════════════════════════ */
function initS1b() {
  ['s1b-p1','s1b-p2','s1b-p3','s1b-p4'].forEach((id,i)=>{
    const el=$(id); if(!el) return;
    el.style.animation='none'; el.style.opacity='0';
    el.getBoundingClientRect();
    el.style.animation=`fadein-up .9s ${.3+i*.55}s forwards`;
  });
  ['s1b-deco-top','s1b-deco-bot'].forEach((id,i)=>{
    const el=$(id); if(!el) return;
    el.style.animation='none'; el.style.opacity='0';
    el.getBoundingClientRect();
    el.style.animation=`fadein .6s ${i*.5}s forwards`;
  });
}

/* ══════════════════════════════════════════════
   ESCENA 2
══════════════════════════════════════════════ */
function initS2() {
  qsa('.fact-item').forEach(el=>{
    el.style.animation='none'; el.style.opacity='0';
    el.getBoundingClientRect(); el.style.animation='';
  });
  animCounter($('s2-counter'),0,1,1200);
}

/* ══════════════════════════════════════════════
   ESCENA 3 — TRANSFORMACIÓN 2D → 3D → REAL
══════════════════════════════════════════════ */
function initS3() {
  G.s3step = 0;
  ['s3-line1','s3-line2','s3-line3'].forEach((id,i)=>{
    reanimate($(id), `fadein .9s ${.2+i*.7}s forwards`);
  });
  /* Resetear estados */
  setTransformState('s3-state-2d');
  const hint = $('s3-hint');
  if(hint) hint.textContent = 'Pulsa para ver la transformación';
}

function s3NextStep() {
  G.s3step++;
  if(G.s3step===1) {
    setTransformState('s3-state-3d');
    const h=$('s3-hint');
    if(h) h.textContent = 'Pulsa para la revelación';
  } else if(G.s3step===2) {
    flash(()=>{
      setTransformState('s3-state-real');
      const h=$('s3-hint');
      if(h) h.textContent = 'Pulsa para continuar';
    });
  }
}

function setTransformState(activeId) {
  ['s3-state-2d','s3-state-3d','s3-state-real'].forEach(id=>{
    const el=$(id); if(!el) return;
    el.classList.remove('state-active','state-exit');
    if(id===activeId) el.classList.add('state-active');
    else el.classList.add('state-exit');
  });
  /* Limpiar exit tras transición */
  setTimeout(()=>{
    ['s3-state-2d','s3-state-3d','s3-state-real'].forEach(id=>{
      const el=$(id); if(el) el.classList.remove('state-exit');
    });
  }, 750);
}

/* ══════════════════════════════════════════════
   ESCENA 3B — CAJA DIGITAL INTERACTIVA
══════════════════════════════════════════════ */
function initS3b() {
  G.s3bOpen = false;
  G.s3bFocusedPanel = null; // para trackear qué panel está enfocado
  dboxReset();

  /* Reanimar heading */
  const h = $('dbox-heading');
  if(h) reanimate(h, 'fadein .7s .2s forwards');

  /* Botón abrir */
  const btnOpen  = $('dbox-btn-open');
  const btnReset = $('dbox-btn-reset');
  if(btnOpen) {
    btnOpen.style.display = 'inline-block';
    btnOpen.onclick = e => { e.stopPropagation(); dboxOpen(); };
  }
  if(btnReset) {
    btnReset.style.display = 'none';
    btnReset.onclick = e => { e.stopPropagation(); dboxReset(); };
  }

  /* Clic en la propia caja también la abre */
  const dbox = $('dbox');
  if(dbox) {
    dbox.onclick = e => {
      e.stopPropagation();
      if(!G.s3bOpen) dboxOpen();
    };
  }

  /* Agregar listeners a los paneles para zoom */
  setupPanelZoom();

  /* Actualizar hint */
  const hint = $('dbox-hint');
  if(hint) hint.textContent = 'Pulsa el botón para abrir';
}

function dboxOpen() {
  if(G.s3bOpen) return;
  G.s3bOpen = true;

  const dbox     = $('dbox');
  const btnOpen  = $('dbox-btn-open');
  const btnReset = $('dbox-btn-reset');
  const hint     = $('dbox-hint');

  if(!dbox) return;

  /* Detener la animación idle fijando el transform actual */
  const computed = getComputedStyle(dbox).transform;
  dbox.style.animation = 'none';
  dbox.style.transform = computed;
  dbox.getBoundingClientRect(); /* force reflow */

  /* Pequeña pausa y luego abrir */
  setTimeout(()=>{
    dbox.classList.add('dbox-open');
    if(btnOpen)  btnOpen.style.display  = 'none';
    if(btnReset) btnReset.style.display = 'inline-block';
    if(hint) hint.textContent = 'Toca un panel para verlo de cerca · pulsa para continuar';
  }, 80);
}

function dboxReset() {
  G.s3bOpen = false;
  G.s3bFocusedPanel = null;
  const dbox = $('dbox');
  if(!dbox) return;
  dbox.classList.remove('dbox-open','dbox-opening','dbox-focus-front','dbox-focus-back','dbox-focus-left','dbox-focus-right');
  /* Restaurar animación idle */
  dbox.style.transform = '';
  dbox.style.animation = '';

  const btnOpen  = $('dbox-btn-open');
  const btnReset = $('dbox-btn-reset');
  if(btnOpen)  btnOpen.style.display  = 'inline-block';
  if(btnReset) btnReset.style.display = 'none';
  
  const hint = $('dbox-hint');
  if(hint) hint.textContent = 'Pulsa el botón para abrir';
}

/* ══════════════════════════════════════════════
   DATOS DE LOS PANELES DIGITALES (array para navegación)
══════════════════════════════════════════════ */
const DBOX_DIGITAL_PANELS = [
  { 
    id: 'front',
    src: 'assets/photos/card-1.jpg', 
    label: 'Carta 1', 
    text: 'Esta Navidad · Para ti'
  },
  { 
    id: 'back',
    src: 'assets/photos/card-2.jpg', 
    label: 'Carta 2', 
    text: 'Un deseo para el futuro'
  },
  { 
    id: 'left',
    src: 'assets/photos/luna-digital.jpg', 
    label: 'Panel', 
    text: 'La Luna · Te amo'
  }
];

let currentDigitalPanelIndex = 0;

/* ══════════════════════════════════════════════
   ZOOM EN PANELES DE LA CAJA DIGITAL
══════════════════════════════════════════════ */
function setupPanelZoom() {
  const panels = {
    'dp-front': 'front',
    'dp-back': 'back',
    'dp-left': 'left'
  };
  
  // Listeners en los paneles
  Object.keys(panels).forEach(id => {
    const panel = $(id);
    if(panel) {
      panel.style.cursor = 'pointer';
      panel.onclick = e => {
        e.stopPropagation();
        if(G.s3bOpen) focusPanel(panels[id]);
      };
    }
  });
  
  // Listener del botón cerrar modal
  const closeBtn = $('dbox-panel-close');
  if(closeBtn) {
    closeBtn.onclick = e => {
      e.stopPropagation();
      closePanelDetail();
    };
  }
  
  // Listeners de navegación del modal
  const prevBtn = $('dbox-panel-prev');
  const nextBtn = $('dbox-panel-next');
  if(prevBtn) {
    prevBtn.onclick = e => {
      e.stopPropagation();
      navigateDigitalPanel(-1);
    };
  }
  if(nextBtn) {
    nextBtn.onclick = e => {
      e.stopPropagation();
      navigateDigitalPanel(1);
    };
  }
}

function focusPanel(panelName) {
  const dbox = $('dbox');
  const hint = $('dbox-hint');
  if(!dbox) return;
  
  // Si ya está enfocado en este panel, hacer zoom out
  if(G.s3bFocusedPanel === panelName) {
    G.s3bFocusedPanel = null;
    dbox.classList.remove('dbox-focus-front','dbox-focus-back','dbox-focus-left');
    if(hint) hint.textContent = 'Haz clic en un panel para verlo de cerca';
    return;
  }
  
  // Quitar clases anteriores
  dbox.classList.remove('dbox-focus-front','dbox-focus-back','dbox-focus-left');
  
  // Agregar clase de enfoque
  G.s3bFocusedPanel = panelName;
  dbox.classList.add(`dbox-focus-${panelName}`);
  
  if(hint) hint.textContent = 'Toca nuevamente para alejar · pulsa para continuar';
  
  // Encontrar el índice del panel y abrir modal
  const panelIndex = DBOX_DIGITAL_PANELS.findIndex(p => p.id === panelName);
  if(panelIndex !== -1) {
    setTimeout(() => {
      openPanelDetail(panelIndex);
    }, 800);
  }
}

function navigateDigitalPanel(direction) {
  currentDigitalPanelIndex += direction;
  if(currentDigitalPanelIndex < 0) currentDigitalPanelIndex = DBOX_DIGITAL_PANELS.length - 1;
  if(currentDigitalPanelIndex >= DBOX_DIGITAL_PANELS.length) currentDigitalPanelIndex = 0;
  
  updateDigitalPanelDisplay();
}

function updateDigitalPanelDisplay() {
  const data = DBOX_DIGITAL_PANELS[currentDigitalPanelIndex];
  const img  = $('dbox-panel-img');
  const text = $('dbox-panel-text');
  const cap  = $('dbox-panel-caption');
  
  if(img)  img.src = data.src;
  if(img)  img.alt = data.text;
  if(text) text.textContent = data.text;
  if(cap)  cap.querySelector('.rc-pill').textContent = data.label;
  
  updateDots('dbox-panel-dots', currentDigitalPanelIndex);
}

function openPanelDetail(panelIndex) {
  currentDigitalPanelIndex = panelIndex;
  const det = $('dbox-panel-detail');
  if(det) det.classList.remove('hidden');
  
  updateDigitalPanelDisplay();
  buildDots('dbox-panel-dots', DBOX_DIGITAL_PANELS.length, currentDigitalPanelIndex);
}

function closePanelDetail() {
  const det = $('dbox-panel-detail');
  if(det) det.classList.add('hidden');
}

/* Cerrar modal al hacer clic en el fondo */
document.addEventListener('DOMContentLoaded', () => {
  const modal = $('dbox-panel-detail');
  if(modal) {
    modal.addEventListener('click', e => {
      if(e.target === modal) closePanelDetail();
    });
  }
});

/* ══════════════════════════════════════════════
   ESCENA 4 — CAJA DESPLEGADA CON HOTSPOTS
══════════════════════════════════════════════ */
function initS4() {
  /* Cerrar detalle si estaba abierto */
  const det = $('s4-detail');
  if(det) det.classList.add('hidden');

  /* Hotspots */
  qsa('.hotspot').forEach(hs=>{
    hs.onclick = e => {
      e.stopPropagation();
      openPanel(parseInt(hs.dataset.panel,10));
    };
  });

  /* Botón cerrar */
  const close = $('s4-close');
  if(close) close.onclick = e => {
    e.stopPropagation();
    $('s4-detail').classList.add('hidden');
  };
}

function openPanel(panelIdx) {
  const data = PANEL_DATA[panelIdx];
  if(!data) return;
  const img  = $('s4-detail-img');
  const text = $('s4-detail-text');
  const cap  = $('s4-detail-caption');
  const det  = $('s4-detail');
  if(img)  img.src = data.src;
  if(img)  img.alt = data.text;
  if(text) text.textContent = data.text;
  if(cap)  cap.querySelector('.rc-pill').textContent = data.label;
  if(det)  det.classList.remove('hidden');
}

/* ══════════════════════════════════════════════
   ESCENA 4B — MANUALIDADES
══════════════════════════════════════════════ */
function initS4b() {
  /* Reanimar tarjetas */
  qsa('.hm-card').forEach(el=>{
    el.style.animation='none'; el.style.opacity='0';
    el.getBoundingClientRect(); el.style.animation='';
  });
  reanimate($('hm-preface'),  'fadein .8s .5s forwards');
  reanimate($('hm-closing'),  'fadein 1s 1.2s forwards');
  reanimate($('hm-title'),    'fadein .7s .3s forwards');
}

/* ══════════════════════════════════════════════
   ESCENAS 5 y 6 — CARTAS (2 capas)
══════════════════════════════════════════════ */
function initSCard(prefix, maxIdx) {
  /* Resetear índice */
  if(prefix==='s5') G.s5idx=0;
  if(prefix==='s6') G.s6idx=0;

  const layers = getCardLayers(prefix);
  layers.forEach((id,i)=>{
    const el=$(id); if(!el) return;
    el.classList.remove('layer-active','layer-exit');
    if(i===0) el.classList.add('layer-active');
  });
  buildDots(`${prefix}-dots`, layers.length, 0);

  $(`${prefix}-prev`).onclick = e=>{ e.stopPropagation(); layerNav(prefix,-1,maxIdx); };
  $(`${prefix}-next`).onclick = e=>{ e.stopPropagation(); layerNav(prefix,+1,maxIdx); };
}

function getCardLayers(prefix) {
  if(prefix==='s5') return ['s5-l3d','s5-lreal'];
  if(prefix==='s6') return ['s6-l3d','s6-lreal'];
  if(prefix==='s7') return ['s7-l1','s7-l2','s7-l3'];
  return [];
}

function layerNav(prefix, dir, maxIdx) {
  const curIdx = prefix==='s5'?G.s5idx : prefix==='s6'?G.s6idx : G.s7idx;
  const newIdx = clamp(curIdx+dir, 0, maxIdx);
  if(newIdx===curIdx) return;

  const layers = getCardLayers(prefix);
  const oldEl  = $(layers[curIdx]);
  const newEl  = $(layers[newIdx]);

  if(oldEl){ oldEl.classList.remove('layer-active'); oldEl.classList.add('layer-exit'); setTimeout(()=>oldEl.classList.remove('layer-exit'),650); }
  if(newEl){
    newEl.style.transform = dir>0?'translateX(45px) scale(.97)':'translateX(-45px) scale(.97)';
    newEl.style.opacity   = '0';
    newEl.classList.add('layer-active');
    newEl.getBoundingClientRect();
    newEl.style.transform = '';
    newEl.style.opacity   = '';
  }

  if(prefix==='s5') G.s5idx=newIdx;
  if(prefix==='s6') G.s6idx=newIdx;
  if(prefix==='s7') G.s7idx=newIdx;

  updateDots(`${prefix}-dots`, newIdx);
}

/* ══════════════════════════════════════════════
   ESCENA 7 — ANILLOS (3 capas)
══════════════════════════════════════════════ */
function initS7() {
  G.s7idx = 0;
  const layers = getCardLayers('s7');
  layers.forEach((id,i)=>{
    const el=$(id); if(!el) return;
    el.classList.remove('layer-active','layer-exit');
    if(i===0) el.classList.add('layer-active');
  });
  buildDots('s7-dots', layers.length, 0);
  $('s7-prev').onclick = e=>{ e.stopPropagation(); layerNav('s7',-1,2); };
  $('s7-next').onclick = e=>{ e.stopPropagation(); layerNav('s7',+1,2); };
}

/* ══════════════════════════════════════════════
   ESCENA 8 — EL SIGNIFICADO
══════════════════════════════════════════════ */
function initS8() {
  qsa('.meaning-line').forEach(el=>{
    el.style.animation='none'; el.style.opacity='0';
    el.getBoundingClientRect(); el.style.animation='';
  });
}

/* ══════════════════════════════════════════════
   ESCENA 9 — EL FINAL
══════════════════════════════════════════════ */
function initS9() {
  ['s9-quote','s9-divider','s9-dedication','s9-sig'].forEach(id=>{
    const el=$(id); if(!el) return;
    el.style.animation='none'; el.style.opacity='0';
    el.getBoundingClientRect(); el.style.animation='';
  });
  window._goldBurst();
  /* Montar reproductor de voz (primera vez que se llega a escena 9) */
  setTimeout(window._mountVoicePlayer, 500);
}

/* ══════════════════════════════════════════════
   HELPERS
══════════════════════════════════════════════ */
function buildDots(containerId, total, activeIdx) {
  const el=$(containerId); if(!el) return;
  el.innerHTML='';
  for(let i=0;i<total;i++){
    const d=document.createElement('span');
    d.className='dot'+(i===activeIdx?' active':'');
    el.appendChild(d);
  }
}

function updateDots(containerId, activeIdx) {
  qsa(`#${containerId} .dot`).forEach((d,i)=>{
    d.classList.toggle('active', i===activeIdx);
  });
}

function animCounter(el, from, to, dur) {
  if(!el) return;
  const start=performance.now();
  const run=now=>{
    const p=Math.min((now-start)/dur,1);
    el.textContent=String(Math.round(from+(to-from)*(1-Math.pow(1-p,3)))).padStart(3,'0');
    if(p<1) requestAnimationFrame(run);
  };
  requestAnimationFrame(run);
}

function flash(cb) {
  const f=$('flash-overlay');
  f.classList.add('on');
  setTimeout(()=>{ f.classList.remove('on'); cb&&cb(); }, 180);
}

/* ══════════════════════════════════════════════
   CONTROLES DE TECLADO Y CLIC
══════════════════════════════════════════════ */
document.addEventListener('keydown', e=>{
  if(e.code==='Space'||e.code==='ArrowRight'){ e.preventDefault(); advance(); }
  if(e.code==='ArrowLeft')                   { e.preventDefault(); retreat(); }
});

document.addEventListener('click', e=>{
  /* Ignorar clicks en controles internos */
  if(e.target.closest('.dim-btn, .hotspot, #s4-close, #s4-detail')) return;

  /* En escena 4: clic cierra detalle si está abierto */
  const sceneId = SCENE_ORDER[G.idx];
  if(sceneId==='scene-4'){
    const det=$('s4-detail');
    if(det&&!det.classList.contains('hidden')){ det.classList.add('hidden'); return; }
  }
  advance();
});

/* Swipe táctil */
(function(){
  let sx=0,sy=0;
  document.addEventListener('touchstart',e=>{ sx=e.touches[0].clientX; sy=e.touches[0].clientY; },{passive:true});
  document.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-sx;
    const dy=e.changedTouches[0].clientY-sy;
    if(Math.abs(dx)<40&&Math.abs(dy)<40) return;
    if(Math.abs(dx)>Math.abs(dy)){
      if(dx<-40) advance();
      else       retreat();
    }
  },{passive:true});
})();

/* ══════════════════════════════════════════════
   ARRANQUE
══════════════════════════════════════════════ */
(function boot(){
  $('scene-1').classList.add('active');
  updateProgress();
  onEnter(0);
})();

/* ══════════════════════════════════════════════
   MÚSICA AMBIENTAL
   · No autoplay (política de navegadores)
   · Primer clic en pantalla arranca la música
   · Botón ♪ para pausar / reanudar
   · Fade in al iniciar, fade out al pausar
══════════════════════════════════════════════ */
(function initAudio() {
  const audio = $('ambient-audio');
  const btn   = $('audio-btn');
  const icon  = $('audio-icon');
  if(!audio || !btn) return;

  audio.volume = 0;
  let playing  = false;
  let started  = false;
  let fadeTick = null;

  /* Fade in/out suave */
  function fadeTo(targetVol, duration, cb) {
    if(fadeTick) clearInterval(fadeTick);
    const steps    = 30;
    const interval = duration / steps;
    const delta    = (targetVol - audio.volume) / steps;
    fadeTick = setInterval(()=>{
      audio.volume = Math.min(1, Math.max(0, audio.volume + delta));
      if((delta>0 && audio.volume>=targetVol) || (delta<0 && audio.volume<=targetVol)){
        audio.volume = targetVol;
        clearInterval(fadeTick);
        cb && cb();
      }
    }, interval);
  }

  function startMusic() {
    if(started && playing) return;
    if(!started) {
      audio.currentTime = 0;
      started = true;
    }
    audio.play().then(()=>{
      playing = true;
      btn.classList.add('playing');
      icon.textContent = '♪';
      fadeTo(0.35, 2000);
    }).catch(()=>{}); /* silencio si el navegador bloquea */
  }

  function pauseMusic() {
    fadeTo(0, 800, ()=>{ audio.pause(); });
    playing = false;
    btn.classList.remove('playing');
    icon.textContent = '♩';
  }

  /* Botón de control */
  btn.addEventListener('click', e=>{
    e.stopPropagation();
    if(playing) pauseMusic();
    else        startMusic();
  });

  /* Primer clic en cualquier parte de la pantalla arranca la música */
  function firstInteraction() {
    if(!started) startMusic();
    document.removeEventListener('click',  firstInteraction);
    document.removeEventListener('keydown', firstInteraction);
  }
  document.addEventListener('click',  firstInteraction);
  document.addEventListener('keydown', firstInteraction);
})();

/* ══════════════════════════════════════════════
   REPRODUCTOR DE VOZ FINAL
   · Se inicializa al entrar en escena 9
   · Botón ▶/⏸ · Barra de progreso · Tiempo
   · La música ambiental baja al reproducir la voz
   · Vuelve a subir cuando termina o se pausa
══════════════════════════════════════════════ */
(function initVoicePlayer() {
  /* Referencias DOM — pueden no existir hasta que
     la escena 9 está en el HTML, así que buscamos
     en cada acción, no al cargar */
  function getEls() {
    return {
      audio:    document.getElementById('voice-audio'),
      playBtn:  document.getElementById('voice-play-btn'),
      playIcon: document.getElementById('voice-play-icon'),
      fill:     document.getElementById('voice-progress-fill'),
      bar:      document.getElementById('voice-progress-bar'),
      time:     document.getElementById('voice-time'),
      label:    document.getElementById('voice-label'),
      ambient:  document.getElementById('ambient-audio'),
    };
  }

  function fmt(secs) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2,'0')}`;
  }

  /* Fade de volumen del ambiente */
  function ambientFadeTo(target, ms) {
    const a = document.getElementById('ambient-audio');
    if(!a) return;
    clearInterval(a._fadeTick);
    const steps = 20;
    const delta = (target - a.volume) / steps;
    a._fadeTick = setInterval(()=>{
      a.volume = Math.max(0, Math.min(1, a.volume + delta));
      if(Math.abs(a.volume - target) < .01) {
        a.volume = target;
        clearInterval(a._fadeTick);
      }
    }, ms / steps);
  }

  /* Montamos listeners la primera vez que se llama */
  let mounted = false;

  window._mountVoicePlayer = function() {
    if(mounted) return;
    const els = getEls();
    if(!els.audio || !els.playBtn) return;
    mounted = true;

    /* Configurar volumen al máximo */
    els.audio.volume = 1.0;

    /* ── Botón play / pause ─────────────────── */
    els.playBtn.addEventListener('click', e => {
      e.stopPropagation();
      if(els.audio.paused) {
        els.audio.volume = 1.0; // Asegurar volumen máximo
        els.audio.play();
        els.playBtn.classList.add('vp-playing');
        els.playIcon.textContent = '⏸';
        if(els.label) els.label.textContent = 'Reproduciendo…';
        ambientFadeTo(0.05, 1200);  /* música baja más para que se escuche mejor la voz */
      } else {
        els.audio.pause();
        els.playBtn.classList.remove('vp-playing');
        els.playIcon.textContent = '▶';
        if(els.label) els.label.textContent = 'Pausado';
        ambientFadeTo(0.35, 1200); /* música sube */
      }
    });

    /* ── Progreso ───────────────────────────── */
    els.audio.addEventListener('timeupdate', () => {
      if(!els.audio.duration) return;
      const pct = (els.audio.currentTime / els.audio.duration) * 100;
      if(els.fill) els.fill.style.width = pct + '%';
      if(els.time) els.time.textContent = fmt(els.audio.currentTime);
    });

    /* ── Seek al hacer clic en la barra ─────── */
    if(els.bar) {
      els.bar.addEventListener('click', e => {
        e.stopPropagation();
        const rect  = els.bar.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;
        els.audio.currentTime = ratio * els.audio.duration;
      });
    }

    /* ── Al terminar ────────────────────────── */
    els.audio.addEventListener('ended', () => {
      els.playBtn.classList.remove('vp-playing');
      els.playIcon.textContent = '▶';
      if(els.fill) els.fill.style.width = '0%';
      if(els.time) els.time.textContent = '0:00';
      if(els.label) els.label.textContent = 'Escucha mi mensaje';
      els.audio.currentTime = 0;
      ambientFadeTo(0.35, 1500); /* música vuelve */
    });
  };
})();
