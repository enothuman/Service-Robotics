(function() {
  'use strict';

  // ===== GAME DATA =====
  var LEVEL_NAMES = [
    '\u00bfQu\u00e9 es un Coloide?',
    'Las Partes del Coloide',
    'Identifica los Componentes',
    'Chef de Lactonesa',
    'El Efecto Tyndall'
  ];

  var LEVEL1_QUESTIONS = [
    { text: 'Un coloide es una soluci\u00f3n verdadera.', answer: false, explanation: 'Falso. Un coloide NO es una soluci\u00f3n verdadera. Las part\u00edculas son m\u00e1s grandes que en una soluci\u00f3n, pero no se ven a simple vista.' },
    { text: 'La leche es un ejemplo de dispersi\u00f3n coloidal.', answer: true, explanation: '\u00a1Correcto! La leche es un coloide: gotitas de grasa dispersas en agua.' },
    { text: 'Las part\u00edculas de un coloide son muy grandes y se ven f\u00e1cilmente.', answer: false, explanation: 'Falso. Las part\u00edculas de un coloide son muy peque\u00f1as, no se ven a simple vista.' },
    { text: 'La mayonesa es un ejemplo de coloide.', answer: true, explanation: '\u00a1Correcto! La mayonesa es una emulsi\u00f3n: gotitas de aceite dispersas en agua.' },
    { text: 'La niebla es una dispersi\u00f3n coloidal de gotitas de agua en aire.', answer: true, explanation: '\u00a1Correcto! La niebla tiene gotitas de agua (fase dispersa) en aire (medio dispersor).' }
  ];

  var LEVEL2_ROUNDS = [
    { title: 'Diagrama de un coloide', desc: 'Part\u00edculas peque\u00f1as dispersas en un l\u00edquido', dispersaLabel: 'Part\u00edculas peque\u00f1as', dispersorLabel: 'L\u00edquido' },
    { title: 'Vaso de leche', desc: 'Gotitas de grasa dispersas en agua', dispersaLabel: 'Gotitas de grasa', dispersorLabel: 'Agua' },
    { title: 'Niebla', desc: 'Gotitas de agua dispersas en el aire', dispersaLabel: 'Gotitas de agua', dispersorLabel: 'Aire' }
  ];

  var LEVEL3_DATA = {
    examples: [
      { name: 'Mayonesa', asset: 'asset-mayo', dispersa: 0, dispersor: 0 },
      { name: 'Niebla', asset: 'asset-fog', dispersa: 1, dispersor: 1 },
      { name: 'Humo', asset: 'asset-smoke', dispersa: 2, dispersor: 1 }
    ],
    faseDispersa: ['Aceite (gotitas)', 'Gotitas de agua', 'Part\u00edculas s\u00f3lidas'],
    medioDispersor: ['Agua', 'Aire']
  };

  var LEVEL4_INGREDIENTS = [
    { id: 'leche', name: 'Leche', asset: 'asset-leche', correct: true },
    { id: 'aceite', name: 'Aceite', asset: 'asset-aceite', correct: true },
    { id: 'sal', name: 'Sal', asset: 'asset-sal', correct: true },
    { id: 'vinagre', name: 'Vinagre/Lim\u00f3n', asset: 'asset-vinagre', correct: true },
    { id: 'huevo', name: 'Huevo', asset: 'asset-huevo', correct: false },
    { id: 'mantequilla', name: 'Mantequilla', asset: 'asset-mantequilla', correct: false },
    { id: 'harina', name: 'Harina', asset: 'asset-harina', correct: false },
    { id: 'azucar', name: 'Az\u00facar', asset: 'asset-azucar', correct: false }
  ];

  var LEVEL5_BEAKERS = [
    { label: 'Agua + Alcohol', isColloid: false, color: '#B3E5FC' },
    { label: 'Agua + Az\u00facar', isColloid: false, color: '#C8E6C9' },
    { label: 'Agua + Leche', isColloid: true, color: '#F5F5F5' }
  ];

  var FEEDBACK_3 = ['\u00a1Excelente! \u00a1Eres un experto en coloides!', '\u00a1Incre\u00edble! \u00a1Perfecto!'];
  var FEEDBACK_2 = ['\u00a1Muy bien! \u00a1Ya casi lo dominas!', '\u00a1Buen trabajo!'];
  var FEEDBACK_1 = ['\u00a1Buen intento! Puedes intentarlo de nuevo.'];
  var FEEDBACK_0 = ['\u00a1No te preocupes! \u00a1T\u00fa puedes!'];

  // ===== STATE =====
  var gameState = {
    screen: 'TITLE',
    level: -1,
    scores: [0,0,0,0,0],
    stars: [0,0,0,0,0],
    unlocked: [true,false,false,false,false],
    total: 0,
    muted: false,
    lScore: 0,
    qIdx: 0,
    round: 0,
    selected: [],
    matchStep: 0,
    matchSel: null,
    matchConns: [],
    tempDispersa: -1,
    attempts: 0,
    tested: [false,false,false],
    classified: [null,null,null]
  };

  var $area, $nav, twInterval = null, scatterIds = [];

  function resetLevel() {
    gameState.lScore = 0; gameState.qIdx = 0; gameState.round = 0;
    gameState.selected = []; gameState.matchStep = 0; gameState.matchSel = null;
    gameState.matchConns = []; gameState.tempDispersa = -1; gameState.attempts = 0;
    gameState.tested = [false,false,false]; gameState.classified = [null,null,null];
  }

  // ===== HELPERS =====
  function $(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  function cloneSVG(id, w, h) {
    var a = document.getElementById(id);
    if (!a) return $('span', '', '?');
    var c = a.cloneNode(true);
    c.removeAttribute('id');
    c.style.display = 'block';
    if (w) c.setAttribute('width', w);
    if (h) c.setAttribute('height', h);
    return c;
  }

  function snd(type) {
    if (gameState.muted) return;
    try {
      var c = new (window.AudioContext || window.webkitAudioContext)();
      var o = c.createOscillator(), g = c.createGain();
      g.gain.value = 0.12; o.connect(g); g.connect(c.destination);
      if (type === 'ok') { o.type='sine'; o.frequency.value=880; g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.2); o.start(); o.stop(c.currentTime+0.2); }
      else if (type === 'no') { o.type='sawtooth'; o.frequency.value=220; g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.3); o.start(); o.stop(c.currentTime+0.3); }
      else if (type === 'win') { o.type='sine'; o.frequency.setValueAtTime(523,c.currentTime); o.frequency.setValueAtTime(659,c.currentTime+0.15); o.frequency.setValueAtTime(784,c.currentTime+0.3); o.frequency.setValueAtTime(1047,c.currentTime+0.45); g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.7); o.start(); o.stop(c.currentTime+0.7); }
      else { o.type='sine'; o.frequency.value=660; g.gain.exponentialRampToValueAtTime(0.001,c.currentTime+0.08); o.start(); o.stop(c.currentTime+0.08); }
    } catch(e) {}
  }

  function calcStars(s, mx) {
    var p = (s/mx)*100;
    return p >= 90 ? 3 : p >= 60 ? 2 : p >= 20 ? 1 : 0;
  }

  function feedback(st) {
    var m = st===3?FEEDBACK_3:st===2?FEEDBACK_2:st===1?FEEDBACK_1:FEEDBACK_0;
    return m[Math.floor(Math.random()*m.length)];
  }

  function typeWriter(el, txt, cb) {
    var i = 0; el.textContent = '';
    twInterval = setInterval(function() {
      if (i < txt.length) { el.textContent += txt[i]; i++; }
      else { clearInterval(twInterval); twInterval = null; if (cb) cb(); }
    }, 25);
  }

  function confetti(ct, n) {
    var cols = ['#FF7043','#FFD54F','#4CAF50','#00BFA6','#AB47BC','#29B6F6','#EF5350'];
    for (var i = 0; i < n; i++) {
      var p = $('div','confetti-piece');
      p.style.left = Math.random()*100+'%';
      p.style.top = '-10px';
      p.style.width = (6+Math.random()*8)+'px';
      p.style.height = (6+Math.random()*8)+'px';
      p.style.background = cols[Math.floor(Math.random()*cols.length)];
      p.style.borderRadius = Math.random()>0.5?'50%':'2px';
      p.style.animationDelay = (Math.random()*2)+'s';
      p.style.animationDuration = (2+Math.random()*2)+'s';
      ct.appendChild(p);
    }
  }

  function mascot(size) {
    var s = cloneSVG('asset-mascot', size || 80, (size||80)*1.16);
    s.classList.add('title-mascot');
    return s;
  }

  // ===== PERSISTENCE =====
  function save() {
    try { localStorage.setItem('coloides', JSON.stringify({ s:gameState.scores, st:gameState.stars, u:gameState.unlocked, t:gameState.total })); } catch(e) {}
  }
  function load() {
    try {
      var d = JSON.parse(localStorage.getItem('coloides'));
      if (d) { gameState.scores=d.s; gameState.stars=d.st; gameState.unlocked=d.u; gameState.total=d.t; }
    } catch(e) {}
  }
  function resetAll() {
    gameState.scores=[0,0,0,0,0]; gameState.stars=[0,0,0,0,0];
    gameState.unlocked=[true,false,false,false,false]; gameState.total=0; save();
  }

  // ===== NAVIGATION =====
  function go(screen) {
    if (twInterval) { clearInterval(twInterval); twInterval = null; }
    scatterIds.forEach(function(id) { clearInterval(id); }); scatterIds = [];
    $area.innerHTML = '';
    gameState.screen = screen;
    switch(screen) {
      case 'TITLE': renderTitle(); break;
      case 'SELECT': renderSelect(); break;
      case 'INTRO': renderIntro(); break;
      case 'PLAY': renderPlay(); break;
      case 'DONE': renderDone(); break;
      case 'DIPLOMA': renderDiploma(); break;
    }
    updateBar(); updateNav();
  }

  function updateBar() {
    var ts = gameState.stars.reduce(function(a,b){return a+b;},0);
    for (var i=1;i<=3;i++) {
      var e = document.getElementById('star'+i);
      if (e) { e.textContent = ts>=i*5?'\u2605':'\u2606'; ts>=i*5?e.classList.add('earned'):e.classList.remove('earned'); }
    }
    var sv = document.getElementById('score-value');
    if (sv) sv.textContent = gameState.total;
  }

  function updateNav() {
    $nav.innerHTML = '';
    for (var i=0;i<5;i++) {
      (function(idx) {
        var b = $('button','level-btn'+(gameState.unlocked[idx]?' unlocked':'')+(gameState.level===idx&&gameState.screen==='PLAY'?' current':'')+(gameState.stars[idx]>0?' completed':''), String(idx+1));
        b.addEventListener('click', function() {
          if (gameState.unlocked[idx]) { snd('cl'); gameState.level=idx; resetLevel(); go('INTRO'); }
        });
        $nav.appendChild(b);
      })(i);
    }
  }

  // ===== TITLE SCREEN =====
  function renderTitle() {
    gameState.level = -1;
    var s = $('div','title-screen');
    s.appendChild(mascot(120));
    var h = $('h1','','Coloides en Acci\u00f3n');
    s.appendChild(h);
    s.appendChild($('p','subtitle','Aprende sobre las dispersiones coloidales jugando'));
    var pb = $('button','btn btn-primary btn-large','\u00a1Jugar!');
    pb.addEventListener('click', function() { snd('cl'); go('SELECT'); });
    s.appendChild(pb);
    var rb = $('button','btn btn-small','Reiniciar Juego');
    rb.style.cssText = 'margin-top:15px;background:transparent;color:#999;border:1px solid #ccc;';
    rb.addEventListener('click', function() { if(confirm('\u00bfReiniciar todo el progreso?')) { resetAll(); go('TITLE'); } });
    s.appendChild(rb);
    $area.appendChild(s);
  }

  // ===== LEVEL SELECT =====
  function renderSelect() {
    var s = $('div','level-select');
    s.appendChild($('h2','','Selecciona un Nivel'));
    var g = $('div','level-grid');
    for (var i=0;i<5;i++) {
      (function(idx) {
        var c = $('div','level-card'+(!gameState.unlocked[idx]?' locked':''));
        c.addEventListener('click', function() {
          if (gameState.unlocked[idx]) { snd('cl'); gameState.level=idx; resetLevel(); go('INTRO'); }
        });
        var n = $('div','level-num',String(idx+1));
        c.appendChild(n);
        c.appendChild($('div','level-name',LEVEL_NAMES[idx]));
        var st = '';
        for (var j=0;j<3;j++) st += j<gameState.stars[idx]?'\u2605':'\u2606';
        c.appendChild($('div','level-stars',st));
        c.style.animation = 'fadeInScale 0.4s ease '+(idx*0.1)+'s both';
        g.appendChild(c);
      })(i);
    }
    s.appendChild(g);
    $area.appendChild(s);
  }

  // ===== LEVEL INTRO =====
  function renderIntro() {
    var idx = gameState.level;
    var s = $('div','');
    s.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:30px;text-align:center;';
    s.appendChild($('div','round-indicator','Nivel '+(idx+1)+' de 5'));
    var h = $('h2','',LEVEL_NAMES[idx]);
    h.style.cssText = 'color:#009688;margin-bottom:15px;';
    s.appendChild(h);

    var texts = [
      '\u00a1Hola! Soy Coli. Hoy aprenderemos sobre las dispersiones coloidales. Son mezclas con part\u00edculas tan peque\u00f1as que no se ven, \u00a1pero no est\u00e1n totalmente disueltas!',
      'Todo coloide tiene dos partes: la fase dispersa (part\u00edculas peque\u00f1as) y el medio dispersor (donde est\u00e1n). \u00a1Arrastra las etiquetas!',
      'Vamos a identificar la fase dispersa y el medio dispersor en ejemplos reales. \u00a1Conecta cada ejemplo con sus componentes!',
      'La lactonesa es una mayonesa sin huevo. Se hace con leche, aceite, sal y vinagre o lim\u00f3n. \u00a1Vamos a prepararla!',
      'El efecto Tyndall ocurre cuando un haz de luz se hace visible al pasar por un coloide. \u00a1Las part\u00edculas dispersan la luz!'
    ];

    var row = $('div','');
    row.style.cssText = 'display:flex;align-items:flex-start;gap:20px;max-width:600px;margin-bottom:30px;';
    row.appendChild(mascot(90));
    var bubble = $('div','speech-bubble');
    bubble.style.cssText = 'position:relative;left:0;opacity:1;transform:none;flex:1;';
    row.appendChild(bubble);
    s.appendChild(row);

    var btn = $('button','btn btn-primary btn-large','\u00a1Empezar!');
    btn.style.opacity = '0'; btn.style.transition = 'opacity 0.3s';
    btn.addEventListener('click', function() { snd('cl'); go('PLAY'); });
    s.appendChild(btn);
    $area.appendChild(s);

    typeWriter(bubble, texts[idx], function() { btn.style.opacity = '1'; });
  }

  // ===== PLAY ROUTER =====
  function renderPlay() {
    switch(gameState.level) {
      case 0: renderL1(); break;
      case 1: renderL2(); break;
      case 2: renderL3(); break;
      case 3: renderL4(); break;
      case 4: renderL5(); break;
    }
  }

  // ===== LEVEL 1: TRUE/FALSE =====
  function renderL1() {
    var ct = $('div','');
    ct.style.cssText = 'padding:20px;height:100%;display:flex;flex-direction:column;';
    var hd = $('div','');
    hd.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;';
    var title = $('h3','','Nivel 1: \u00bfQu\u00e9 es un Coloide?');
    title.style.cssText = 'color:#009688;';
    hd.appendChild(title);
    hd.appendChild($('span','round-indicator','Pregunta '+(gameState.qIdx+1)+' de '+LEVEL1_QUESTIONS.length));
    ct.appendChild(hd);

    var pb = $('div','progress-bar');
    var pf = $('div','progress-fill');
    pf.style.width = ((gameState.qIdx/LEVEL1_QUESTIONS.length)*100)+'%';
    pb.appendChild(pf); ct.appendChild(pb);

    var q = LEVEL1_QUESTIONS[gameState.qIdx];
    var card = $('div','card card-question');
    card.style.cssText = 'margin-top:30px;max-width:600px;align-self:center;width:100%;padding:25px;';
    var qt = $('p','',q.text);
    qt.style.cssText = 'font-size:18px;line-height:1.6;margin-bottom:20px;';
    card.appendChild(qt);

    var br = $('div','');
    br.style.cssText = 'display:flex;gap:15px;justify-content:center;';
    var fb = $('div','');
    fb.style.display = 'none';

    var vb = $('button','btn btn-success btn-large','VERDADERO');
    vb.addEventListener('click', function() { answerL1(true, card, br, fb); });
    var fBtn = $('button','btn btn-danger btn-large','FALSO');
    fBtn.addEventListener('click', function() { answerL1(false, card, br, fb); });
    br.appendChild(vb); br.appendChild(fBtn);
    card.appendChild(br); card.appendChild(fb);
    ct.appendChild(card);

    var mc = $('div','');
    mc.style.cssText = 'position:absolute;bottom:15px;left:15px;';
    mc.appendChild(mascot(60));
    ct.appendChild(mc);
    $area.appendChild(ct);
  }

  function answerL1(ans, card, br, fb) {
    var q = LEVEL1_QUESTIONS[gameState.qIdx];
    var ok = ans === q.answer;
    br.querySelectorAll('button').forEach(function(b) { b.style.pointerEvents='none'; b.style.opacity='0.5'; });
    if (ok) { gameState.lScore += 20; card.classList.add('card-correct'); snd('ok'); }
    else { card.classList.add('card-incorrect'); snd('no'); }
    fb.style.display = 'block';
    fb.style.marginTop = '15px';
    var fbp = $('p','',(ok?'\u00a1Correcto! ':'\u00a1Incorrecto! ')+q.explanation);
    fbp.style.cssText = 'font-size:14px;color:'+(ok?'#388E3C':'#C62828')+';';
    fb.appendChild(fbp);
    setTimeout(function() {
      gameState.qIdx++;
      if (gameState.qIdx < LEVEL1_QUESTIONS.length) go('PLAY');
      else finishLevel(gameState.lScore, 100);
    }, 2200);
  }

  // ===== LEVEL 2: DRAG & DROP =====
  function renderL2() {
    var rd = LEVEL2_ROUNDS[gameState.round];
    var ct = $('div','');
    ct.style.cssText = 'padding:20px;height:100%;display:flex;flex-direction:column;align-items:center;';
    var title = $('h3','','Nivel 2: Las Partes del Coloide');
    title.style.color = '#009688';
    ct.appendChild(title);
    ct.appendChild($('div','round-indicator','Ronda '+(gameState.round+1)+' de 3'));

    var pb = $('div','progress-bar');
    pb.style.cssText = 'max-width:400px;width:100%;';
    var pf = $('div','progress-fill');
    pf.style.width = ((gameState.round/3)*100)+'%';
    pb.appendChild(pf); ct.appendChild(pb);

    // Diagram
    var dia = $('div','');
    dia.style.cssText = 'position:relative;width:500px;height:280px;margin:15px 0;background:#F5F5F5;border-radius:12px;border:2px solid #E0E0E0;';
    var dtitle = $('div','',rd.title+': '+rd.desc);
    dtitle.style.cssText = 'text-align:center;padding:8px;font-weight:600;color:#555;font-size:14px;';
    dia.appendChild(dtitle);

    var svgBox = $('div','');
    svgBox.style.cssText = 'display:flex;justify-content:center;align-items:center;height:150px;';
    if (gameState.round === 0) {
      svgBox.innerHTML = '<svg viewBox="0 0 300 150" width="300" height="150"><rect x="80" y="10" width="140" height="130" rx="8" fill="none" stroke="#888" stroke-width="3"/><rect x="85" y="45" width="130" height="90" rx="4" fill="#B3E5FC" opacity="0.5"/><text x="150" y="90" text-anchor="middle" font-size="11" fill="#555">Medio</text><circle cx="110" cy="75" r="6" fill="#FF7043" opacity="0.8"/><circle cx="140" cy="95" r="5" fill="#FF7043" opacity="0.8"/><circle cx="170" cy="70" r="6" fill="#FF7043" opacity="0.8"/><circle cx="125" cy="115" r="5" fill="#FF7043" opacity="0.8"/><circle cx="160" cy="105" r="4" fill="#FF7043" opacity="0.8"/><circle cx="190" cy="85" r="5" fill="#FF7043" opacity="0.8"/><text x="150" y="75" text-anchor="middle" font-size="9" fill="#BF360C">part\u00edculas</text></svg>';
    } else if (gameState.round === 1) {
      svgBox.appendChild(cloneSVG('asset-milk', 80, 120));
    } else {
      svgBox.appendChild(cloneSVG('asset-fog', 160, 100));
    }
    dia.appendChild(svgBox);

    // Drop zones
    var dzRow = $('div','');
    dzRow.style.cssText = 'display:flex;justify-content:space-around;padding:0 20px;margin-top:5px;';
    var dzD = $('div','drop-zone','\u2190 Fase Dispersa \u2192');
    dzD.style.cssText += 'flex:1;margin:0 10px;text-align:center;font-size:13px;color:#999;';
    dzD.dataset.type = 'dispersa';
    var dzM = $('div','drop-zone','\u2190 Medio Dispersor \u2192');
    dzM.style.cssText += 'flex:1;margin:0 10px;text-align:center;font-size:13px;color:#999;';
    dzM.dataset.type = 'dispersor';
    dzRow.appendChild(dzD); dzRow.appendChild(dzM);
    dia.appendChild(dzRow);
    ct.appendChild(dia);

    // Draggable labels
    var dragRow = $('div','');
    dragRow.style.cssText = 'display:flex;gap:20px;justify-content:center;margin-top:15px;';
    var labels = [
      { text: 'FASE DISPERSA', type: 'dispersa', bg: '#00BFA6' },
      { text: 'MEDIO DISPERSOR', type: 'dispersor', bg: '#FF7043' }
    ];
    if (Math.random() > 0.5) labels.reverse();

    var placed = { dispersa: false, dispersor: false };

    labels.forEach(function(lbl) {
      var d = $('div','draggable',lbl.text);
      d.style.background = lbl.bg;
      d.dataset.type = lbl.type;
      initDrag(d, [dzD, dzM], function(dragEl, dz) {
        if (dragEl.dataset.type === dz.dataset.type) {
          snd('ok');
          dz.classList.add('filled');
          dz.textContent = dragEl.dataset.type==='dispersa'?rd.dispersaLabel:rd.dispersorLabel;
          dz.style.fontWeight = '600'; dz.style.color = '#333';
          dragEl.style.display = 'none';
          placed[dragEl.dataset.type] = true;
          gameState.lScore += 15;
          if (placed.dispersa && placed.dispersor) {
            setTimeout(function() {
              gameState.round++;
              if (gameState.round < 3) go('PLAY');
              else { if(gameState.attempts===0) gameState.lScore+=10; finishLevel(gameState.lScore,100); }
            }, 800);
          }
          return true;
        } else {
          snd('no'); dz.classList.add('wrong'); gameState.attempts++;
          setTimeout(function(){ dz.classList.remove('wrong'); },400);
          return false;
        }
      });
      dragRow.appendChild(d);
    });
    ct.appendChild(dragRow);
    $area.appendChild(ct);
  }

  function initDrag(el, zones, onDrop) {
    var sx,sy,isDrag=false;
    function pos(e) { return e.touches?{x:e.touches[0].clientX,y:e.touches[0].clientY}:{x:e.clientX,y:e.clientY}; }
    function start(e) {
      e.preventDefault(); var p=pos(e), r=el.getBoundingClientRect();
      sx=p.x-r.left; sy=p.y-r.top; isDrag=true;
      el.classList.add('dragging');
      el.style.position='fixed'; el.style.left=r.left+'px'; el.style.top=r.top+'px';
      el.style.margin='0'; el.style.zIndex='1000';
      zones.forEach(function(z){z.classList.add('highlight');});
    }
    function move(e) { if(!isDrag)return; e.preventDefault(); var p=pos(e); el.style.left=(p.x-sx)+'px'; el.style.top=(p.y-sy)+'px'; }
    function end() {
      if(!isDrag)return; isDrag=false; el.classList.remove('dragging');
      zones.forEach(function(z){z.classList.remove('highlight');});
      var r=el.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2, dropped=false;
      zones.forEach(function(z) {
        var zr=z.getBoundingClientRect();
        if(cx>=zr.left&&cx<=zr.right&&cy>=zr.top&&cy<=zr.bottom) { if(onDrop(el,z)!==false) dropped=true; }
      });
      if(!dropped) { el.style.position=''; el.style.left=''; el.style.top=''; el.style.margin=''; el.style.zIndex=''; }
    }
    el.addEventListener('mousedown',start);
    el.addEventListener('touchstart',start,{passive:false});
    document.addEventListener('mousemove',move);
    document.addEventListener('touchmove',move,{passive:false});
    document.addEventListener('mouseup',end);
    document.addEventListener('touchend',end);
  }

  // ===== LEVEL 3: MATCHING =====
  function renderL3() {
    var ct = $('div','');
    ct.style.cssText = 'padding:15px;height:100%;display:flex;flex-direction:column;';
    var title = $('h3','','Nivel 3: Identifica los Componentes');
    title.style.cssText = 'color:#009688;text-align:center;margin-bottom:8px;';
    ct.appendChild(title);

    var pb = $('div','progress-bar');
    pb.style.cssText = 'max-width:400px;margin:0 auto 10px;';
    var pf = $('div','progress-fill');
    pf.style.width = ((gameState.matchConns.length/3)*100)+'%';
    pb.appendChild(pf); ct.appendChild(pb);

    if (gameState.matchConns.length >= 3) { renderL3Bonus(ct); $area.appendChild(ct); return; }

    ct.appendChild($('p','','Haz clic en un ejemplo, luego su fase dispersa, luego su medio dispersor.'));
    ct.lastChild.style.cssText = 'text-align:center;font-size:13px;color:#666;margin-bottom:10px;';

    var cols = $('div','');
    cols.style.cssText = 'display:flex;justify-content:space-around;align-items:flex-start;flex:1;gap:10px;';

    var matchedEx = gameState.matchConns.map(function(c){return c.ex;});
    var matchedFd = gameState.matchConns.map(function(c){return c.fd;});

    // Col 1: Examples
    var c1 = $('div','');
    c1.style.cssText = 'display:flex;flex-direction:column;gap:12px;align-items:center;';
    c1.appendChild($('div','','EJEMPLO'));
    c1.lastChild.style.cssText = 'font-weight:700;color:#AB47BC;font-size:13px;margin-bottom:5px;';
    LEVEL3_DATA.examples.forEach(function(ex, idx) {
      var matched = matchedEx.indexOf(idx) !== -1;
      var card = $('div','match-card'+(matched?' matched':'')+(gameState.matchStep===0&&gameState.matchSel===idx?' selected':''));
      card.style.minWidth = '100px'; card.style.padding = '10px';
      var sv = cloneSVG(ex.asset, 60, 50); card.appendChild(sv);
      card.appendChild($('div','',ex.name));
      card.lastChild.style.cssText = 'font-size:12px;font-weight:600;margin-top:4px;';
      if (!matched) {
        card.addEventListener('click', function() {
          snd('cl'); gameState.matchStep=1; gameState.matchSel=idx; go('PLAY');
        });
      }
      c1.appendChild(card);
    });

    // Col 2: Fase dispersa
    var c2 = $('div','');
    c2.style.cssText = 'display:flex;flex-direction:column;gap:12px;align-items:center;';
    c2.appendChild($('div','','FASE DISPERSA'));
    c2.lastChild.style.cssText = 'font-weight:700;color:#00BFA6;font-size:13px;margin-bottom:5px;';
    LEVEL3_DATA.faseDispersa.forEach(function(name, idx) {
      var matched = matchedFd.indexOf(idx) !== -1;
      var card = $('div','match-card'+(matched?' matched':''), name);
      card.style.minWidth = '100px';
      if (!matched && gameState.matchStep === 1) {
        card.addEventListener('click', function() {
          var exIdx = gameState.matchSel;
          if (idx === LEVEL3_DATA.examples[exIdx].dispersa) {
            snd('ok'); gameState.lScore += 20;
            gameState.matchStep = 2; gameState.tempDispersa = idx;
            go('PLAY');
          } else {
            snd('no'); card.style.borderColor='#EF5350'; card.style.background='#FFEBEE';
            setTimeout(function(){ card.style.borderColor=''; card.style.background=''; },600);
          }
        });
      }
      c2.appendChild(card);
    });

    // Col 3: Medio dispersor
    var c3 = $('div','');
    c3.style.cssText = 'display:flex;flex-direction:column;gap:12px;align-items:center;';
    c3.appendChild($('div','','MEDIO DISPERSOR'));
    c3.lastChild.style.cssText = 'font-weight:700;color:#FF7043;font-size:13px;margin-bottom:5px;';
    LEVEL3_DATA.medioDispersor.forEach(function(name, idx) {
      var card = $('div','match-card', name);
      card.style.minWidth = '100px';
      if (gameState.matchStep === 2) {
        card.addEventListener('click', function() {
          var exIdx = gameState.matchSel;
          if (idx === LEVEL3_DATA.examples[exIdx].dispersor) {
            snd('ok'); gameState.lScore += 20;
            gameState.matchConns.push({ ex: exIdx, fd: gameState.tempDispersa, md: idx });
            gameState.matchStep = 0; gameState.matchSel = null;
            go('PLAY');
          } else {
            snd('no'); card.style.borderColor='#EF5350'; card.style.background='#FFEBEE';
            setTimeout(function(){ card.style.borderColor=''; card.style.background=''; },600);
          }
        });
      }
      c3.appendChild(card);
    });

    cols.appendChild(c1); cols.appendChild(c2); cols.appendChild(c3);
    ct.appendChild(cols);

    // Step instruction
    var inst = '';
    if (gameState.matchStep===0) inst='Selecciona un ejemplo de la izquierda.';
    else if (gameState.matchStep===1) inst='Selecciona la FASE DISPERSA de '+LEVEL3_DATA.examples[gameState.matchSel].name+'.';
    else inst='Selecciona el MEDIO DISPERSOR de '+LEVEL3_DATA.examples[gameState.matchSel].name+'.';
    var ip = $('p','',inst);
    ip.style.cssText = 'text-align:center;font-size:13px;color:#009688;margin-top:10px;font-weight:500;';
    ct.appendChild(ip);
    $area.appendChild(ct);
  }

  function renderL3Bonus(ct) {
    var qa = $('div','');
    qa.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;';
    qa.appendChild($('div','','\u00a1Todas las conexiones correctas!'));
    qa.lastChild.style.cssText = 'font-size:16px;font-weight:600;color:#4CAF50;margin-bottom:10px;';
    qa.appendChild($('h3','','Pregunta Bonus: La mayonesa es un tipo de coloide llamado...'));
    qa.lastChild.style.cssText = 'margin-bottom:20px;color:#333;';

    var opts = ['Emulsi\u00f3n','Gel','Aerosol','Suspensi\u00f3n'];
    var oc = $('div','mc-options');
    opts.forEach(function(opt) {
      var b = $('div','mc-option',opt);
      b.addEventListener('click', function() {
        oc.querySelectorAll('.mc-option').forEach(function(x){ x.style.pointerEvents='none'; });
        if (opt==='Emulsi\u00f3n') { b.classList.add('correct'); gameState.lScore+=30; snd('ok'); }
        else { b.classList.add('wrong'); snd('no'); oc.querySelector('.mc-option').classList.add('correct'); }
        setTimeout(function(){ finishLevel(gameState.lScore, 150); }, 1500);
      });
      oc.appendChild(b);
    });
    qa.appendChild(oc);
    ct.appendChild(qa);
  }

  // ===== LEVEL 4: RECIPE BUILDER =====
  function renderL4() {
    var ct = $('div','');
    ct.style.cssText = 'padding:15px;height:100%;display:flex;flex-direction:column;';
    var title = $('h3','','Nivel 4: Chef de Lactonesa');
    title.style.cssText = 'color:#009688;text-align:center;margin-bottom:5px;';
    ct.appendChild(title);

    var correctCount = gameState.selected.filter(function(id) {
      return LEVEL4_INGREDIENTS.find(function(i){return i.id===id;}).correct;
    }).length;

    if (correctCount >= 4) { renderL4Question(ct); $area.appendChild(ct); return; }

    var pb = $('div','progress-bar');
    pb.style.cssText = 'max-width:400px;margin:0 auto 10px;';
    var pf = $('div','progress-fill');
    pf.style.width = ((correctCount/4)*100)+'%';
    pb.appendChild(pf); ct.appendChild(pb);

    ct.appendChild($('p','','Selecciona los 4 ingredientes correctos. \u00a1Recuerda: es mayonesa SIN huevo!'));
    ct.lastChild.style.cssText = 'text-align:center;font-size:14px;color:#666;margin-bottom:10px;';

    var main = $('div','');
    main.style.cssText = 'display:flex;justify-content:center;align-items:flex-start;gap:30px;flex:1;';

    var grid = $('div','');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:12px;max-width:450px;';

    var shuffled = LEVEL4_INGREDIENTS.slice().sort(function(){return Math.random()-0.5;});
    shuffled.forEach(function(ing) {
      var isSel = gameState.selected.indexOf(ing.id) !== -1;
      var card = $('div','ingredient-card'+(isSel?' selected':''));
      card.style.cssText = 'width:95px;height:100px;';
      card.appendChild(cloneSVG(ing.asset, 40, 48));
      card.appendChild($('div','ingredient-name',ing.name));
      if (!isSel) {
        card.addEventListener('click', function() {
          if (ing.correct) {
            snd('ok'); gameState.selected.push(ing.id); gameState.lScore += 15;
            card.classList.add('selected');
            var nc = gameState.selected.filter(function(id){ return LEVEL4_INGREDIENTS.find(function(i){return i.id===id;}).correct; }).length;
            if (nc >= 4) setTimeout(function(){ go('PLAY'); }, 600);
          } else {
            snd('no'); card.classList.add('wrong-pick');
            gameState.lScore = Math.max(0, gameState.lScore - 5);
            var msg = ing.id==='huevo'?'\u00a1Sin huevo! La lactonesa no lleva huevo.':'\u00a1Ese ingrediente no va en la lactonesa!';
            var fb = $('div','',msg);
            fb.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#FFEBEE;padding:12px 20px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.2);z-index:100;font-size:14px;color:#C62828;font-weight:500;white-space:nowrap;';
            $area.appendChild(fb);
            setTimeout(function(){ if(fb.parentNode)fb.parentNode.removeChild(fb); card.classList.remove('wrong-pick'); }, 1500);
          }
        });
      }
      grid.appendChild(card);
    });
    main.appendChild(grid);

    // Bowl
    var bowl = $('div','');
    bowl.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:8px;';
    bowl.appendChild($('div','','Bol de mezcla'));
    bowl.lastChild.style.cssText = 'font-size:13px;font-weight:600;color:#795548;';
    bowl.appendChild(cloneSVG('asset-bowl', 120, 80));
    if (gameState.selected.length > 0) {
      var txt = gameState.selected.map(function(id){ var i=LEVEL4_INGREDIENTS.find(function(x){return x.id===id;}); return i?i.name:''; }).join(', ');
      bowl.appendChild($('div','',txt));
      bowl.lastChild.style.cssText = 'font-size:11px;color:#555;text-align:center;max-width:120px;';
    }
    main.appendChild(bowl);
    ct.appendChild(main);
    $area.appendChild(ct);
  }

  function renderL4Question(ct) {
    var qa = $('div','');
    qa.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;';
    qa.appendChild($('div','','\u00a1Ingredientes correctos! Mezclando...'));
    qa.lastChild.style.cssText = 'font-size:16px;font-weight:600;color:#4CAF50;margin-bottom:15px;';
    qa.appendChild($('h3','','En la lactonesa, \u00bfqu\u00e9 act\u00faa como emulsionante?'));
    qa.lastChild.style.cssText = 'margin-bottom:20px;color:#333;text-align:center;';

    var opts = ['La sal','La prote\u00edna de la leche','El vinagre','El aceite'];
    var oc = $('div','mc-options');
    opts.forEach(function(opt, idx) {
      var b = $('div','mc-option',opt);
      b.addEventListener('click', function() {
        oc.querySelectorAll('.mc-option').forEach(function(x){ x.style.pointerEvents='none'; });
        if (opt==='La prote\u00edna de la leche') { b.classList.add('correct'); gameState.lScore+=40; snd('ok'); }
        else { b.classList.add('wrong'); snd('no'); oc.querySelectorAll('.mc-option')[1].classList.add('correct'); }
        setTimeout(function(){ finishLevel(gameState.lScore, 100); }, 1500);
      });
      oc.appendChild(b);
    });
    qa.appendChild(oc);
    ct.appendChild(qa);
  }

  // ===== LEVEL 5: TYNDALL EFFECT =====
  function renderL5() {
    var allTested = gameState.tested.every(function(t){return t;});
    if (allTested && gameState.classified.some(function(c){return c===null;})) { renderL5Classify(); return; }
    if (allTested && gameState.classified.every(function(c){return c!==null;})) { renderL5Final(); return; }

    var ct = $('div','dark-room');
    ct.appendChild($('h3','','Nivel 5: El Efecto Tyndall'));
    ct.lastChild.style.cssText = 'color:#B0BEC5;text-align:center;padding:12px;font-size:16px;';
    ct.appendChild($('p','','Haz clic en un vaso para encender la linterna.'));
    ct.lastChild.style.cssText = 'color:#78909C;text-align:center;font-size:13px;margin-bottom:10px;';

    // Flashlight
    var fl = $('div','');
    fl.style.cssText = 'position:absolute;left:30px;top:220px;';
    fl.appendChild(cloneSVG('asset-flashlight'));
    ct.appendChild(fl);

    LEVEL5_BEAKERS.forEach(function(bk, idx) {
      var box = $('div','beaker-container');
      box.style.left = (220 + idx*200) + 'px';
      box.style.top = '160px';
      var sv = cloneSVG('asset-beaker', 90, 117);
      var liq = sv.querySelector('.beaker-liquid');
      if (liq) liq.setAttribute('fill', bk.color);
      box.appendChild(sv);
      box.appendChild($('div','beaker-label',bk.label));
      if (gameState.tested[idx]) {
        box.appendChild($('div','','\u2713 Probado'));
        box.lastChild.style.cssText = 'color:#4CAF50;font-size:12px;font-weight:600;';
      }
      box.addEventListener('click', function() {
        if (gameState.tested[idx]) return;
        snd('cl'); gameState.tested[idx] = true; gameState.lScore += 10;
        showBeam(ct, idx, bk);
      });
      ct.appendChild(box);
    });
    $area.appendChild(ct);
  }

  function showBeam(ct, idx, bk) {
    ct.querySelectorAll('.light-beam').forEach(function(b){b.remove();});
    ct.querySelectorAll('.scatter-particle').forEach(function(p){p.remove();});

    var sx = 120, sy = 240, ex = 220+idx*200+45;
    var beam = $('div','light-beam'+(bk.isColloid?' tyndall':''));
    beam.style.left = sx+'px'; beam.style.top = sy+'px'; beam.style.width = (ex-sx)+'px';
    ct.appendChild(beam);
    setTimeout(function(){ beam.classList.add('active'); }, 50);

    var rt = $('div','',bk.isColloid?'\u00a1Se ve el haz! \u00a1Efecto Tyndall!':'No se ve el haz de luz.');
    rt.style.cssText = 'position:absolute;left:'+(220+idx*200)+'px;top:310px;color:'+(bk.isColloid?'#FFD54F':'#78909C')+';font-size:12px;font-weight:600;text-align:center;width:90px;animation:fadeIn 0.5s;';
    ct.appendChild(rt);

    if (bk.isColloid) {
      snd('win');
      var si = setInterval(function() {
        for (var i=0;i<3;i++) {
          var px=ex-20+Math.random()*40, py=sy-15+Math.random()*30;
          var p = $('div','scatter-particle');
          p.style.left=px+'px'; p.style.top=py+'px';
          p.style.setProperty('--dx',(Math.random()*10-5)+'px');
          p.style.setProperty('--dy',(Math.random()*10-5)+'px');
          p.style.animationDelay = (Math.random()*0.5)+'s';
          ct.appendChild(p);
          (function(pp){ setTimeout(function(){ if(pp.parentNode)pp.parentNode.removeChild(pp); },2000); })(p);
        }
      }, 300);
      scatterIds.push(si);
    }

    // Mark tested on button
    var boxes = ct.querySelectorAll('.beaker-container');
    if (boxes[idx]) {
      var chk = $('div','','\u2713 Probado');
      chk.style.cssText = 'color:#4CAF50;font-size:12px;font-weight:600;';
      boxes[idx].appendChild(chk);
    }

    setTimeout(function() {
      if (gameState.tested.every(function(t){return t;})) {
        setTimeout(function(){ go('PLAY'); }, 1200);
      }
    }, 800);
  }

  function renderL5Classify() {
    var ct = $('div','');
    ct.style.cssText = 'padding:20px;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(180deg,#1a1a2e,#16213e);';
    ct.appendChild($('h3','','Clasifica cada mezcla'));
    ct.lastChild.style.cssText = 'color:#B0BEC5;margin-bottom:15px;';
    ct.appendChild($('p','','\u00bfEs una soluci\u00f3n o un coloide?'));
    ct.lastChild.style.cssText = 'color:#78909C;font-size:14px;margin-bottom:20px;';

    var allDone = true;
    LEVEL5_BEAKERS.forEach(function(bk, idx) {
      if (gameState.classified[idx] !== null) return;
      allDone = false;
      var row = $('div','');
      row.style.cssText = 'display:flex;align-items:center;gap:15px;margin-bottom:15px;background:rgba(255,255,255,0.05);padding:12px 20px;border-radius:8px;';
      row.appendChild($('span','',bk.label));
      row.lastChild.style.cssText = 'color:#B0BEC5;font-weight:600;min-width:140px;font-size:14px;';

      var sb = $('button','btn btn-small','SOLUCI\u00d3N');
      sb.style.cssText += 'background:#29B6F6;color:white;';
      sb.addEventListener('click', function() {
        gameState.classified[idx] = 'sol';
        if (!bk.isColloid) { gameState.lScore+=15; snd('ok'); } else snd('no');
        go('PLAY');
      });
      var cb = $('button','btn btn-small','COLOIDE');
      cb.style.cssText += 'background:#AB47BC;color:white;';
      cb.addEventListener('click', function() {
        gameState.classified[idx] = 'col';
        if (bk.isColloid) { gameState.lScore+=15; snd('ok'); } else snd('no');
        go('PLAY');
      });
      row.appendChild(sb); row.appendChild(cb);
      ct.appendChild(row);
    });

    if (allDone) { renderL5Final(); return; }
    $area.appendChild(ct);
  }

  function renderL5Final() {
    var ct = $('div','');
    ct.style.cssText = 'padding:20px;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(180deg,#1a1a2e,#16213e);';
    ct.appendChild($('h3','','Pregunta Final'));
    ct.lastChild.style.cssText = 'color:#FFD54F;margin-bottom:20px;';
    ct.appendChild($('p','','\u00bfPor qu\u00e9 se ve el haz de luz en la mezcla de agua con leche?'));
    ct.lastChild.style.cssText = 'color:#B0BEC5;font-size:16px;margin-bottom:25px;text-align:center;max-width:500px;';

    var opts = [
      'Porque el agua es transparente',
      'Porque las part\u00edculas del coloide dispersan la luz',
      'Porque la leche es blanca',
      'Porque el vaso es especial'
    ];
    var oc = $('div','mc-options');
    opts.forEach(function(opt) {
      var b = $('div','mc-option',opt);
      b.style.cssText += 'background:rgba(255,255,255,0.08);color:#B0BEC5;border-color:rgba(255,255,255,0.15);';
      b.addEventListener('click', function() {
        oc.querySelectorAll('.mc-option').forEach(function(x){ x.style.pointerEvents='none'; });
        if (opt.indexOf('part\u00edculas del coloide') !== -1) { b.classList.add('correct'); gameState.lScore+=25; snd('ok'); }
        else { b.classList.add('wrong'); snd('no'); oc.querySelectorAll('.mc-option')[1].classList.add('correct'); }
        setTimeout(function(){ finishLevel(gameState.lScore, 100); }, 1500);
      });
      oc.appendChild(b);
    });
    ct.appendChild(oc);
    $area.appendChild(ct);
  }

  // ===== LEVEL COMPLETE =====
  function finishLevel(raw, mx) {
    var norm = Math.round((raw/mx)*100);
    var st = calcStars(raw, mx);
    var idx = gameState.level;
    if (norm > gameState.scores[idx]) gameState.scores[idx] = norm;
    if (st > gameState.stars[idx]) gameState.stars[idx] = st;
    gameState.total = gameState.scores.reduce(function(a,b){return a+b;},0);
    if (st>=1 && idx<4) gameState.unlocked[idx+1] = true;
    save();
    go('DONE');
  }

  function renderDone() {
    var idx = gameState.level;
    var st = gameState.stars[idx];
    var sc = gameState.scores[idx];

    var ct = $('div','');
    ct.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:30px;text-align:center;position:relative;background:linear-gradient(180deg,#E0F7FA,#FFF8E7);';

    ct.appendChild($('h2','','\u00a1Nivel '+(idx+1)+' Completado!'));
    ct.lastChild.style.color = '#009688';

    var sr = $('div','stars-result');
    for (var i=0;i<3;i++) {
      var s = $('span','star-big'+(i<st?' earned':''), i<st?'\u2605':'\u2606');
      sr.appendChild(s);
    }
    ct.appendChild(sr);

    ct.appendChild($('p','',sc+' puntos'));
    ct.lastChild.style.cssText = 'font-size:24px;font-weight:700;color:#333;font-family:var(--font-mono);';

    // Mascot with feedback
    var mr = $('div','');
    mr.style.cssText = 'display:flex;align-items:center;gap:15px;margin:15px 0;';
    mr.appendChild(mascot(70));
    var bub = $('div','speech-bubble',feedback(st));
    bub.style.cssText = 'position:relative;left:0;opacity:1;transform:none;';
    mr.appendChild(bub);
    ct.appendChild(mr);

    var br = $('div','');
    br.style.cssText = 'display:flex;gap:12px;margin-top:10px;flex-wrap:wrap;justify-content:center;';

    var rb = $('button','btn btn-small','Repetir Nivel');
    rb.style.cssText += 'background:#78909C;color:white;';
    rb.addEventListener('click', function() { snd('cl'); resetLevel(); go('INTRO'); });
    br.appendChild(rb);

    if (idx<4 && gameState.unlocked[idx+1]) {
      var nb = $('button','btn btn-primary','Siguiente Nivel');
      nb.addEventListener('click', function() { snd('cl'); gameState.level=idx+1; resetLevel(); go('INTRO'); });
      br.appendChild(nb);
    } else if (idx===4) {
      var db = $('button','btn btn-orange','Ver Diploma');
      db.addEventListener('click', function() { snd('win'); go('DIPLOMA'); });
      br.appendChild(db);
    }

    var lb = $('button','btn btn-small','Niveles');
    lb.style.cssText += 'background:transparent;color:#666;border:1px solid #ccc;';
    lb.addEventListener('click', function() { snd('cl'); go('SELECT'); });
    br.appendChild(lb);
    ct.appendChild(br);

    if (st===3) { snd('win'); confetti(ct, 40); }
    else if (st>=1) snd('ok');

    $area.appendChild(ct);
  }

  // ===== DIPLOMA =====
  function renderDiploma() {
    var ts = gameState.stars.reduce(function(a,b){return a+b;},0);
    var ct = $('div','');
    ct.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:30px;text-align:center;position:relative;background:linear-gradient(135deg,#FFF8E1,#E0F7FA,#FFF3E0);';

    ct.appendChild(mascot(80));
    ct.lastChild.style.marginBottom = '10px';

    var dip = $('div','diploma');
    dip.appendChild($('h2','','Diploma de Qu\u00edmico Coloidal'));
    dip.appendChild($('p','diploma-subtitle','\u00a1Has completado todos los niveles!'));

    var sr = $('div','stars-result');
    sr.style.justifyContent = 'center';
    for (var i=0;i<ts;i++) {
      var s = $('span','','\u2605');
      s.style.cssText = 'font-size:20px;color:#FFD54F;text-shadow:0 0 8px rgba(255,213,79,0.6);';
      sr.appendChild(s);
    }
    dip.appendChild(sr);

    dip.appendChild($('p','diploma-score',gameState.total+' puntos'));
    dip.appendChild($('p','',ts+' de 15 estrellas obtenidas'));
    dip.lastChild.style.cssText = 'font-size:14px;color:#795548;margin-top:10px;';
    ct.appendChild(dip);

    var br = $('div','');
    br.style.cssText = 'display:flex;gap:12px;margin-top:20px;';
    var pb = $('button','btn btn-primary','Jugar de Nuevo');
    pb.addEventListener('click', function() { resetAll(); snd('cl'); go('TITLE'); });
    br.appendChild(pb);
    var lb = $('button','btn btn-small','Volver a Niveles');
    lb.style.cssText += 'background:transparent;color:#666;border:1px solid #ccc;';
    lb.addEventListener('click', function() { snd('cl'); go('SELECT'); });
    br.appendChild(lb);
    ct.appendChild(br);

    confetti(ct, 60);
    snd('win');
    $area.appendChild(ct);
  }

  // ===== RESPONSIVE =====
  function resize() {
    var w = document.getElementById('game-wrapper');
    if (!w) return;
    var vw = window.innerWidth;
    if (vw < 840) {
      w.style.transform = 'scale('+(vw/840)+')';
      w.style.transformOrigin = 'top center';
    } else {
      w.style.transform = '';
    }
  }

  // ===== INIT =====
  document.addEventListener('DOMContentLoaded', function() {
    $area = document.getElementById('game-area');
    $nav = document.getElementById('level-nav');
    var mb = document.getElementById('mute-btn');
    if (mb) mb.addEventListener('click', function() {
      gameState.muted = !gameState.muted;
      mb.classList.toggle('muted');
      mb.title = gameState.muted ? 'Activar sonido' : 'Silenciar';
    });
    load(); resize();
    window.addEventListener('resize', resize);
    go('TITLE');
  });

})();
