// Scroll story for the homepage. Without this file, or with reduced motion or a very
// short window, the page stays a normal static layout.
(() => {
  const root = document.documentElement;
  const story = document.getElementById('intervene');
  const stage = story.querySelector('.stage');
  const room = story.querySelector('.room');
  const canvas = story.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !ctx.roundRect) return; // older browsers keep the static layout
  const anchor = story.querySelector('.anchor');
  const label = story.querySelector('.label');
  const card = story.querySelector('.ours');
  const cardNet = card.querySelector('svg');
  const reveals = [...story.querySelectorAll('[data-in]')];
  const panels = [...story.querySelectorAll('[data-from]')];
  const beam = document.querySelector('.hero .beam');
  const hero = document.querySelector('.hero');
  const lines = [...document.querySelectorAll('.light')];

  // Backbone of green fluorescent protein (PDB 1EMA), smoothed, with its barrel axis vertical.
  // ss: s = strand, h = helix, l = loop. gap: residues not joined to the one before.
  const PROTEIN = {"xyz":[-145,-924,5,-80,-861,-67,-8,-817,-71,71,-812,-44,145,-809,-47,207,-771,-53,268,-733,-17,349,-711,23,428,-661,17,465,-574,-40,457,-479,-124,428,-380,-202,382,-273,-265,322,-165,-320,255,-57,-370,184,50,-416,109,158,-455,36,269,-478,-32,386,-474,-93,503,-444,-143,610,-419,-161,687,-437,-122,710,-485,-39,669,-520,49,583,-531,131,474,-520,209,362,-486,282,252,-437,351,145,-381,415,38,-317,468,-69,-243,491,-174,-159,470,-273,-68,421,-365,24,370,-448,112,336,-511,194,331,-526,269,331,-477,310,331,-391,292,357,-299,228,409,-210,143,462,-118,53,492,-19,-37,494,85,-126,478,187,-215,456,281,-306,432,355,-404,411,416,-491,404,491,-522,401,568,-474,363,614,-386,279,632,-309,193,641,-238,158,621,-151,177,560,-61,190,483,8,152,425,42,98,376,32,76,302,13,60,214,16,29,147,0,37,103,-57,111,63,-122,55,-221,-51,30,-302,16,51,-367,64,93,-399,129,108,-429,225,88,-491,320,55,-581,400,24,-679,465,-21,-756,505,-84,-777,504,-137,-763,449,-181,-757,369,-229,-737,307,-253,-678,256,-243,-611,181,-213,-563,93,-167,-558,24,-140,-600,-25,-154,-641,-83,-149,-647,-161,-102,-643,-247,-76,-630,-323,-106,-579,-357,-166,-488,-339,-229,-375,-305,-280,-257,-273,-319,-139,-232,-356,-18,-183,-387,104,-128,-396,222,-65,-388,333,4,-374,442,74,-369,546,141,-381,644,181,-389,711,154,-378,712,66,-364,639,-30,-350,524,-104,-335,404,-168,-319,287,-232,-292,168,-289,-247,48,-335,-189,-73,-363,-123,-190,-366,-53,-302,-360,27,-400,-380,116,-471,-437,206,-520,-494,283,-554,-495,325,-541,-441,307,-470,-381,242,-375,-351,163,-273,-353,89,-168,-374,17,-61,-403,-54,51,-424,-121,167,-423,-180,285,-399,-234,403,-361,-290,521,-316,-342,632,-267,-353,729,-211,-309,816,-156,-239,905,-120,-174,974,-87,-132,983,-22,-103,924,51,-69,843,69,-30,807,22,13,832,-22,70,861,-2,121,846,73,154,791,163,196,713,235,264,624,275,312,526,299,295,423,338,226,326,400,142,233,465,53,142,504,-49,57,504,-153,-19,470,-251,-90,420,-345,-166,370,-436,-252,320,-525,-333,256,-610,-394,176,-691,-437,89,-758,-461,5,-775,-461,-71,-725,-459,-116,-641,-458,-103,-570,-417,-41,-530,-327,38,-501,-219,113,-462,-110,185,-412,-2,258,-348,108,318,-265,212,354,-172,306,374,-82,398,389,0,498,401,68,606,410,122,718,421,156,809,453,145,844,515,86,815,562,2,750,547,-79,675,478,-153,597,396,-222,510,325,-287,414,266,-346,311,211,-396,205,152,-433,97,84,-451,-17,12,-449,-137,-60,-438,-255,-133,-421,-363,-212,-392,-452,-302,-370,-532,-383,-384,-625,-421,-414,-722,-397,-424,-787,-315,-415,-794,-198,-409,-755,-74,-425,-700,42,-456,-643,153,-483,-586,266,-492,-519,371,-458,-440,441,-369,-362,468,-251,-292,468,-131,-226,466,-19,-155,467,89,-77,455,199,2,422,304,82,375,400,165,317,490,241,249,588,297,170,692,329,88,798,352,19,881,375,-42,904,397,-118,860,430,-202,777,473,-266,677,490,-283,585,462,-241,532,391,-157,514,297,-60,503,198,32,473,99,120,421,6,205,348,-82,280,259,-168,340,161,-253,389,59,-330,438,-47,-383,502,-149,-415,580,-236,-467,642,-301,-560,674],"ss":"llhhhhhlllsssssssssssllssssssssssssllllssssssssllllllllhhhhlllllhhhlllllllllllhhhhlllllsssssssssllllsssssssssssllssssssssssslllllllllllllllllllssssslllllllssssssssssslllllsssssssssssslllllllllllsssssssssllllllllllllssssssssll","gap":[0,63]};

  const GOLD = [232, 196, 106], PURPLE = [76, 42, 134], DEEP = [43, 24, 80], LAVENDER = [214, 203, 232], WHITE = [255, 255, 255], LIGHT = [255, 232, 190];
  const N = PROTEIN.ss.length;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const span = (x, a, b) => clamp((x - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const rgb = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;

  /* ---------- the shapes the dots move between ---------- */
  const EDGES = [];
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) EDGES.push([c * 4 + r, c * 4 + r + 4]);
  for (const [a, b, c, d] of [[1,0,2,1],[1,1,2,2],[1,3,2,0],[1,2,2,3],[2,0,3,2],[2,1,3,3],[2,3,3,1],[3,0,4,3],[3,1,4,0],[3,2,4,1],[3,3,4,2]]) EDGES.push([a * 4 + b, c * 4 + d]);
  const PATH = [1, 6, 10, 12, 17];
  const CARD_EDGES = [];
  for (let c = 0; c < 3; c++) CARD_EDGES.push([c, 0, c + 1, 1], [c, 1, c + 1, 2], [c, 2, c + 1, 0]);
  const CELLS = 'g2p4p9p3p7g4p7g4p5p1p4p9p4p9g6p7p2p5p2p5p1g8p9p3p9p3p7p2gAp1'.match(/../g)
    .map((s) => mix(DEEP, s[0] === 'g' ? GOLD : LAVENDER, .22 + .78 * parseInt(s[1], 16) / 10));
  const jitter = Array.from({ length: N }, (_, i) => (Math.sin(i * 127.1) * 43758.5453 % 1 + 1) % 1);

  let W = 0, H = 0, box, narrow;
  function measure() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = stage.clientWidth; H = stage.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    narrow = W <= 820;
    const inner = Math.min(1200, W - 2 * Math.max(20, Math.min(48, W * .04)));
    const left = (W - inner) / 2;
    box = narrow ? { x: left, y: 84, w: inner, h: H * .5 - 84 } : { x: left + inner * .46, y: 110, w: inner * .54, h: H - 170 };
  }

  const fit = (w, h) => {
    const s = Math.min(box.w / w, box.h / h);
    return { s, x: box.x + (box.w - w * s) / 2, y: box.y + (box.h - h * s) / 2 };
  };
  function cardShape(i, net) {
    const n = i % 20, c = Math.min(3, n >> 2), r = Math.min(2, n & 3), s = net.w / 209;
    return { x: net.x + (16 + c * 59) * s, y: net.y + (16 + r * 59) * s, w: 27 * s, h: 27 * s, k: .5, c: c === 2 ? GOLD : LAVENDER };
  }
  function netShape(i, trace) {
    const n = i % 20, f = fit(616, 361), p = PATH.indexOf(n);
    const on = p < 0 ? 0 : span(trace * 4.4, p, p + .3);
    const d = 38 * f.s * (1 + .18 * on);
    return { x: f.x + (26 + (n >> 2) * 141) * f.s, y: f.y + (26 + (n & 3) * 103) * f.s, w: d, h: d, k: .5, c: mix(LAVENDER, GOLD, on) };
  }
  function gridShape(i, fill) {
    const n = i % 30, col = n % 6, f = fit(554, 356);
    const on = ease(span(fill * 1.6, col * .2, col * .2 + .5));
    return { x: f.x + (42 + col * 94) * f.s, y: f.y + (32 + (n / 6 | 0) * 73) * f.s, w: 84 * f.s, h: 64 * f.s, k: .07, c: mix(mix(DEEP, LAVENDER, .18), CELLS[n], on) };
  }
  function proteinShape(i, angle) {
    const p = PROTEIN.xyz, s = Math.min(box.w, box.h) * (narrow ? .5 : .56), cos = Math.cos(angle), sin = Math.sin(angle);
    const X = p[i * 3] / 999, Y = p[i * 3 + 1] / 999, Z = p[i * 3 + 2] / 999;
    const x = X * cos + Z * sin, z = Z * cos - X * sin, persp = 1 / (1 - z * .22);
    const kind = PROTEIN.ss[i], d = s * (kind === 'l' ? .028 : .05) * persp;
    const base = kind === 's' ? GOLD : kind === 'h' ? mix(LAVENDER, [176, 140, 232], .75) : mix(LAVENDER, WHITE, .3);
    return { x: box.x + box.w / 2 + x * s * persp, y: box.y + box.h / 2 - Y * s * persp, w: d, h: d, k: .5, z, c: mix(DEEP, base, .62 + .38 * clamp(z * .8 + .5)) };
  }

  /* ---------- one frame of the room ---------- */
  function paint(u, time) {
    const enter = ease(span(u, 1.3, 2.05));
    const trace = span(u, 2.95, 3.75);
    const toGrid = span(u, 4.0, 4.6);
    const fill = span(u, 4.55, 5.15);
    const toProtein = span(u, 5.55, 6.3);
    const angle = time * .00018 + u * .9;
    const sr = stage.getBoundingClientRect(), nr = cardNet.getBoundingClientRect();
    const net = { x: nr.left - sr.left, y: nr.top - sr.top, w: nr.width };

    ctx.clearRect(0, 0, W, H);

    // light from the keyhole, falling on whatever is being studied
    const glow = ease(span(u, 1.9, 2.6));
    if (glow) {
      const cy = box.y + box.h / 2, g = ctx.createLinearGradient(narrow ? 0 : box.x - W * .1, 0, box.x + box.w, 0);
      g.addColorStop(0, rgb(LIGHT, 0)); g.addColorStop(1, rgb(LIGHT, .085 * glow));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, cy - 12); ctx.lineTo(W, cy - box.h * .62); ctx.lineTo(W, cy + box.h * .62); ctx.lineTo(0, cy + 12); ctx.fill();
    }

    const dots = [];
    for (let i = 0; i < N; i++) {
      const go = (t) => ease(clamp(t * 1.5 - jitter[i] * .5));
      let a, b, t;
      if (toProtein > 0) { a = gridShape(i, fill); b = proteinShape(i, angle); t = go(toProtein); }
      else if (toGrid > 0) { a = netShape(i, trace); b = gridShape(i, fill); t = go(toGrid); }
      else { a = cardShape(i, net); b = netShape(i, trace); t = enter; }
      const flying = toGrid > 0 ? 1 - .8 * Math.sin(Math.PI * t) : 1;
      const arc = toGrid > 0 ? Math.sin(Math.PI * t) * (jitter[(i * 7) % N] - .5) * box.h * .35 : 0;
      const w = lerp(a.w, b.w, t), h = lerp(a.h, b.h, t), round = Math.min(w, h), full = clamp((flying - .6) / .4);
      dots.push({ i, x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) + arc, w: lerp(round, w, full) * flying, h: lerp(round, h, full) * flying, k: flying < .6 ? .5 : lerp(a.k, b.k, t), z: b.z || 0, c: mix(a.c, b.c, t) });
    }

    // circuit wiring and the traced path
    const wires = 1 - span(toGrid, 0, .25);
    if (wires) {
      ctx.lineCap = ctx.lineJoin = 'round';
      const s = net.w / 209;
      ctx.lineWidth = 3 * s; ctx.strokeStyle = rgb(LAVENDER, 1 - span(enter, 0, .5));
      ctx.beginPath();
      for (const [a, b, c, d] of CARD_EDGES) {
        const p = dots[a * 4 + b], q = dots[c * 4 + d];
        ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
      }
      ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = rgb(LAVENDER, .42 * wires * span(enter, .3, 1));
      ctx.beginPath();
      for (const [a, b] of EDGES) { ctx.moveTo(dots[a].x, dots[a].y); ctx.lineTo(dots[b].x, dots[b].y); }
      ctx.stroke();
      if (trace) {
        ctx.lineWidth = dots[0].w * .3; ctx.strokeStyle = rgb(GOLD, wires);
        ctx.beginPath(); ctx.moveTo(dots[PATH[0]].x, dots[PATH[0]].y);
        for (let k = 0; k < 4; k++) {
          const t = clamp(trace * 4.4 - k), p = dots[PATH[k]], q = dots[PATH[k + 1]];
          if (t > 0) ctx.lineTo(lerp(p.x, q.x, t), lerp(p.y, q.y, t));
        }
        ctx.stroke();
      }
    }

    // protein backbone, drawn back to front
    const chain = ease(span(toProtein, .75, 1));
    const order = toProtein > 0 ? [...dots].sort((p, q) => p.z - q.z) : dots;
    ctx.lineCap = 'round';
    for (const d of order) {
      ctx.fillStyle = rgb(d.c);
      ctx.beginPath();
      ctx.roundRect(d.x - d.w / 2, d.y - d.h / 2, d.w, d.h, Math.min(d.w, d.h) * d.k);
      ctx.fill();
      if (chain && !PROTEIN.gap.includes(d.i)) {
        const p = dots[d.i - 1];
        ctx.strokeStyle = rgb(d.c, chain); ctx.lineWidth = Math.min(d.w, p.w);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(d.x, d.y); ctx.stroke();
      }
    }
  }

  /* ---------- everything that follows the scroll position ---------- */
  function update(u, time) {
    for (const el of reveals) {
      const t = ease(span(u, +el.dataset.in, +el.dataset.in + .3));
      el.style.opacity = t;
      el.style.translate = `0 ${(1 - t) * 28}px`;
    }
    card.style.setProperty('--on', ease(span(u, .85, 1.1)));

    const zoom = ease(span(u, 1.35, 2.0));
    const open = u > 1.35;
    room.style.visibility = open ? 'visible' : 'hidden';
    if (open) {
      const s = stage.getBoundingClientRect(), r = card.getBoundingClientRect(), k = 1 - zoom;
      room.style.clipPath = `inset(${(r.top - s.top) * k}px ${(s.right - r.right) * k}px ${(s.bottom - r.bottom) * k}px ${(r.left - s.left) * k}px round ${10 * k}px)`;
      room.style.opacity = span(u, 1.35, 1.42);
      room.style.backgroundColor = rgb(mix(PURPLE, DEEP, span(u, 1.7, 2.4)));
      for (const p of panels) {
        const a = span(u, +p.dataset.from, +p.dataset.from + .25), b = p.dataset.to ? span(u, +p.dataset.to - .2, +p.dataset.to) : 0;
        p.style.opacity = a * (1 - b);
        p.style.visibility = a * (1 - b) ? 'visible' : 'hidden';
        p.style.translate = `0 ${(1 - ease(a)) * 48 - ease(b) * 48}px`;
      }
      paint(u, time);
    }
  }

  function reading() {
    // beam widens across the opening as it scrolls away
    const t = clamp(scrollY / (hero.offsetHeight * .8));
    beam.style.transform = `scale(${1 + t * 4.5}, ${1 + t * 1.3})`;
    // header turns dark while the reader is inside the model
    const r = story.getBoundingClientRect();
    root.classList.toggle('inside', -r.top / H > 1.85 && r.bottom > 40);
    // words light up as they reach the middle of the window
    for (const el of lines) {
      const b = el.getBoundingClientRect();
      if (b.bottom < -200 || b.top > innerHeight + 200) continue;
      const words = el.querySelectorAll('i'), p = clamp((innerHeight * .9 - b.top) / (innerHeight * .4 + b.height * .6)) * (words.length + 4);
      words.forEach((w, i) => { w.style.opacity = lerp(.22, 1, clamp((p - i) / 4)); });
    }
  }

  for (const el of lines) {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => { const s = document.createElement('i'); s.textContent = w; el.append(i ? ' ' : '', s); });
  }

  /* ---------- run only while it is needed ---------- */
  const allowed = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)');
  let current = null, last = 0, raf = 0, visible = false;
  function frame(now) {
    raf = 0;
    if (!allowed.matches) return;
    const target = -story.getBoundingClientRect().top / H;
    if (current === null) current = target;
    const dt = Math.min(1000, now - last); last = now;
    current += (target - current) * (1 - Math.exp(-dt / 90));
    if (Math.abs(target - current) < .0005 || Math.abs(target - current) > 1.5) current = target;
    update(current, now);
    // keep going while easing, or while the protein is turning
    if (visible && (current !== target || current > 5.5)) request();
  }
  const request = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const onScroll = () => { if (allowed.matches) { reading(); request(); } };

  function apply() {
    root.classList.toggle('motion', allowed.matches);
    // the Research link needs a scroll position in the story, and the heading itself otherwise
    label.removeAttribute('id'); anchor.removeAttribute('id');
    (allowed.matches ? anchor : label).id = 'research';
    if (allowed.matches) { measure(); current = null; onScroll(); }
    else {
      root.classList.remove('inside');
      for (const el of [...reveals, ...panels, room, beam, ...document.querySelectorAll('.light i')]) el.removeAttribute('style');
      card.removeAttribute('style');
    }
  }
  apply();
  const at = location.hash && document.getElementById(location.hash.slice(1));
  if (at) at.scrollIntoView({ behavior: 'instant' });
  allowed.addEventListener('change', apply);
  addEventListener('scroll', onScroll, { passive: true });
  new ResizeObserver(() => { if (allowed.matches) { measure(); onScroll(); } }).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) onScroll(); }).observe(story);
})();
