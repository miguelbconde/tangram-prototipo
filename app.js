/* Tangram · protótipo de manipulação
   Arrastar, girar (toque e dois dedos, passos de 45°), virar o paralelogramo,
   encaixe magnético, desfazer, bancada de testes. Sem dependências externas. */
'use strict';

const VERSAO = 'v13 · 29/12/2026 · linhas da solução sempre desligadas ao abrir';
const SVGNS = 'http://www.w3.org/2000/svg';

/* ---------- Geometria das peças (quadrado de lado 4) ---------- */
const DEF = [
  { id: 'gA', v: [[0,0],[4,0],[2,2]] },          // triângulo grande
  { id: 'gB', v: [[0,0],[2,2],[0,4]] },          // triângulo grande
  { id: 'm',  v: [[4,2],[4,4],[2,4]] },          // triângulo médio
  { id: 'pA', v: [[4,0],[4,2],[3,1]] },          // triângulo pequeno
  { id: 'q',  v: [[2,2],[3,1],[4,2],[3,3]] },    // quadrado
  { id: 'pB', v: [[2,2],[3,3],[1,3]] },          // triângulo pequeno
  { id: 'par', v: [[1,3],[3,3],[2,4],[0,4]], espelhavel: true } // paralelogramo
];
/* Figuras: geradas por ferramentas/figuras.py, cada uma com solução verificada (figuras.js) */
let indiceFig = 0;
try { indiceFig = Math.min(FIGURAS.length - 1, Math.max(0, +(localStorage.getItem('tangram-figura') || 0))); } catch (e) {}
let resolvidas = new Set();
try { resolvidas = new Set(JSON.parse(localStorage.getItem('tangram-resolvidas') || '[]')); } catch (e) {}
const fig = () => FIGURAS[indiceFig];
const ativas = () => pecas.filter(p => fig().solucao[p.id]);
function aplicarConjunto() { for (const p of pecas) if (p.el) p.el.style.display = fig().solucao[p.id] ? '' : 'none'; }
function silMundo() { const f = fig(); return f.contorno.map(l => l.map(([x, y]) => [x + sil.x, y + sil.y])); }
function dentroSil(pt) { let n = 0; for (const l of silMundo()) if (dentro(pt, l)) n++; return n % 2 === 1; }

function centroide(v) {
  // centroide de área de polígono simples
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < v.length; i++) {
    const [x0, y0] = v[i], [x1, y1] = v[(i + 1) % v.length];
    const c = x0 * y1 - x1 * y0;
    a += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c;
  }
  a /= 2;
  return [cx / (6 * a), cy / (6 * a)];
}
function area(v) {
  let a = 0;
  for (let i = 0; i < v.length; i++) {
    const [x0, y0] = v[i], [x1, y1] = v[(i + 1) % v.length];
    a += x0 * y1 - x1 * y0;
  }
  return Math.abs(a) / 2;
}

const pecas = DEF.map((d, i) => {
  const c = centroide(d.v);
  return {
    id: d.id, indice: i, espelhavel: !!d.espelhavel,
    local: d.v.map(([x, y]) => [x - c[0], y - c[1]]),
    solucao: c,                       // posição do centroide na solução (rot 0)
    est: { x: 0, y: 0, rot: 0, esp: 1 },   // estado lógico
    vis: { x: 0, y: 0, rot: 0, esp: 1 },   // estado exibido (anima)
    vira: 1, virando: null,                // espelhamento animado no plano da mesa
    anim: null, el: null
  };
});

function vertices(p, est = p.est) {
  const r = est.rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return p.local.map(([x, y]) => {
    x *= est.esp;
    return [est.x + x * c - y * s, est.y + x * s + y * c];
  });
}

/* ---------- Ajustes (bancada) ---------- */
const PADRAO = { toque: 'sim', doisDedos: 'sim', ima: '2', tamanho: 'M', erguer: 'sim', linhas: 'nao', som: 'sim', timbre: 'qin' };
let ajustes = { ...PADRAO };
try { Object.assign(ajustes, JSON.parse(localStorage.getItem('tangram-ajustes') || '{}')); } catch (e) {}
ajustes.linhas = 'nao'; // as linhas da solução valem só até fechar o app: um toque sem querer não entrega a resposta para sempre
function salvarAjustes() { try { localStorage.setItem('tangram-ajustes', JSON.stringify({ ...ajustes, linhas: 'nao' })); } catch (e) {} }

let tema = 'claro';
try { tema = localStorage.getItem('tangram-tema') || 'claro'; } catch (e) {}

/* ---------- Mesa: escala e disposição ---------- */
const mesa = document.getElementById('mesa');
const camSil = document.getElementById('camada-silhueta');
const camPecas = document.getElementById('camada-pecas');
const camCtrl = document.getElementById('camada-controles');

let px = 50;          // pixels por unidade
let W = 10, H = 10;   // mundo em unidades
let sil = { x: 0, y: 0 }; // canto superior esquerdo da silhueta
let bandeja = { x0: 0, y0: 0, x1: 1, y1: 1 };
const ALTURA_BARRA = 56;

function calcularLayout() {
  const w = window.innerWidth, h = window.innerHeight;
  const f = { P: 0.85, M: 1, G: 1.15 }[ajustes.tamanho] || 1;
  const retrato = h >= w;
  const L = fig().larg, A = fig().alt, hu = h - ALTURA_BARRA;
  // a escala acomoda a silhueta da figura e a bandeja das peças
  // menos peças, bandeja menor: as peças ficam maiores na tela
  const n = Object.keys(fig().solucao).length, bandH = 3.2 + 0.85 * n, minL = 4.6 + 0.52 * n, bandL = 3.3 + 0.53 * n;
  px = (retrato ? Math.min(w / Math.max(minL, L + 1), hu / (A + bandH)) : Math.min(w / (L + bandL + 1.4), hu / Math.max(minL, A + 1.4))) * f;
  W = w / px; H = h / px;
  const topo = ALTURA_BARRA / px;
  if (retrato) {
    sil = { x: (W - L) / 2, y: topo + 0.45 };
    bandeja = { x0: 0.25, y0: sil.y + A + 0.6, x1: W - 0.25, y1: H - 0.25 };
  } else {
    const larguraEsq = W - (bandL + 0.2);
    sil = { x: Math.max(0.5, (larguraEsq - L) / 2), y: topo + Math.max(0.3, (H - topo - A) / 2) };
    bandeja = { x0: Math.max(sil.x + L + 0.6, W - bandL), y0: topo + 0.1, x1: W - 0.25, y1: H - 0.25 };
  }
  mesa.setAttribute('viewBox', `0 0 ${W} ${H}`);
}

/* ---------- Desenho ---------- */
function el(nome, attrs = {}, pai) {
  const e = document.createElementNS(SVGNS, nome);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (pai) pai.appendChild(e);
  return e;
}
const pts = v => v.map(p => p[0].toFixed(4) + ',' + p[1].toFixed(4)).join(' ');

function desenharSilhueta() {
  camSil.innerHTML = '';
  const g = el('g', { transform: `translate(${sil.x} ${sil.y})` }, camSil);
  for (const l of fig().contorno) el('polygon', { points: pts(l), class: 'silhueta' }, g);
  if (ajustes.linhas === 'sim') {
    for (const p of ativas()) el('polygon', { points: pts(vertices(p, fig().solucao[p.id])), class: 'guia' }, g);
  }
}

function criarPecas() {
  for (const p of pecas) {
    const g = el('g', { class: 'peca', 'data-id': p.id }, camPecas);
    el('polygon', { points: pts(p.local), class: 'corpo', style: `fill: var(--p${p.indice})` }, g);
    el('polygon', { points: pts(p.local), class: 'textura-camada', fill: `url(#t${p.indice})` }, g);
    el('polygon', { points: pts(p.local), class: 'contorno' }, g);
    p.el = g;
  }
}

function aplicarTransform(p) {
  const v = p.vis;
  p.el.setAttribute('transform', `translate(${v.x.toFixed(4)} ${v.y.toFixed(4)}) scale(${p.vira.toFixed(4)} 1) rotate(${v.rot.toFixed(3)}) scale(${v.esp} 1)`);
}

/* ---------- Animação ---------- */
const suave = t => 1 - Math.pow(1 - t, 3);
let rafAtivo = false;
function animar(p, dur = 180) {
  p.anim = { de: { ...p.vis }, para: { ...p.est }, t0: performance.now(), dur };
  if (!rafAtivo) { rafAtivo = true; requestAnimationFrame(quadro); }
}
function quadro(agora) {
  let continuar = false;
  for (const p of pecas) {
    if (p.virando) {
      const t = Math.min(1, (agora - p.virando.t0) / p.virando.dur);
      p.vira = 1 - 2 * suave(t);
      if (t >= 1) { p.virando = null; p.vira = 1; Object.assign(p.vis, p.est); }
      aplicarTransform(p);
      if (p.virando) continuar = true;
      continue;
    }
    if (!p.anim) continue;
    const { de, para, t0, dur } = p.anim;
    const t = Math.min(1, (agora - t0) / dur), k = suave(t);
    for (const c of ['x', 'y', 'rot', 'esp']) p.vis[c] = de[c] + (para[c] - de[c]) * k;
    aplicarTransform(p);
    if (t < 1) continuar = true; else p.anim = null;
  }
  atualizarBotaoVirar();
  if (continuar) requestAnimationFrame(quadro); else rafAtivo = false;
}
function fixarVisual(p) { p.anim = null; p.virando = null; p.vira = 1; Object.assign(p.vis, p.est); aplicarTransform(p); }

/* ---------- Colisão (SAT, peças convexas) ---------- */
function projetar(v, ax) {
  let min = Infinity, max = -Infinity;
  for (const [x, y] of v) { const d = x * ax[0] + y * ax[1]; if (d < min) min = d; if (d > max) max = d; }
  return [min, max];
}
function sobrepoe(a, b, folga = 0) {
  for (const poli of [a, b]) {
    for (let i = 0; i < poli.length; i++) {
      const [x0, y0] = poli[i], [x1, y1] = poli[(i + 1) % poli.length];
      const n = [y0 - y1, x1 - x0], l = Math.hypot(n[0], n[1]);
      const ax = [n[0] / l, n[1] / l];
      const [a0, a1] = projetar(a, ax), [b0, b1] = projetar(b, ax);
      if (a1 + folga <= b0 || b1 + folga <= a0) return false;
    }
  }
  return true;
}
function caixa(v) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of v) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
}

/* ---------- Espalhar peças na bandeja ---------- */
function espalhar(lista, fixas = []) {
  const ordem = [...lista].sort((a, b) => area(b.local) - area(a.local));
  const ocupadas = fixas.map(p => vertices(p));
  for (const p of ordem) {
    let ok = false;
    for (const folga of [0.22, 0.1, 0]) {
      for (let tent = 0; tent < 500 && !ok; tent++) {
        const est = {
          x: bandeja.x0 + Math.random() * (bandeja.x1 - bandeja.x0),
          y: bandeja.y0 + Math.random() * (bandeja.y1 - bandeja.y0),
          rot: 45 * Math.floor(Math.random() * 8),
          esp: p.espelhavel && Math.random() < 0.5 ? -1 : 1
        };
        const v = vertices(p, est), c = caixa(v);
        if (c.x0 < bandeja.x0 || c.x1 > bandeja.x1 || c.y0 < bandeja.y0 || c.y1 > bandeja.y1) continue;
        if (ocupadas.some(o => sobrepoe(v, o, folga))) continue;
        p.est = est; ocupadas.push(v); ok = true;
      }
      if (ok) break;
    }
    if (!ok) { // último recurso: centro da bandeja
      p.est = { x: (bandeja.x0 + bandeja.x1) / 2, y: (bandeja.y0 + bandeja.y1) / 2, rot: 0, esp: 1 };
      ocupadas.push(vertices(p));
    }
  }
}

/* ---------- Encaixe magnético ---------- */
const IMA_PX = [0, 10, 18, 28];
function alvos(excluir) {
  const pontos = [], segs = [];
  const add = v => {
    for (let i = 0; i < v.length; i++) { pontos.push(v[i]); segs.push([v[i], v[(i + 1) % v.length]]); }
  };
  for (const l of silMundo()) add(l);
  for (const q of ativas()) if (q !== excluir) add(vertices(q));
  return { pontos, segs };
}
function projecaoSeg(p, [a, b]) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2;
  t = Math.max(0, Math.min(1, t));
  return [a[0] + t * dx, a[1] + t * dy];
}
/* devolve o deslocamento [dx, dy] do encaixe, ou null */
function encaixe(p) {
  const nivel = +ajustes.ima;
  if (!nivel) return null;
  const lim = IMA_PX[nivel] / px;
  const { pontos, segs } = alvos(p);
  const meus = vertices(p);
  const meusSegs = meus.map((v, i) => [v, meus[(i + 1) % meus.length]]);
  let melhor = null, melhorD = Infinity;
  // vértice com vértice (prioridade)
  for (const v of meus) for (const t of pontos) {
    const d = Math.hypot(t[0] - v[0], t[1] - v[1]);
    if (d < lim && d < melhorD) { melhorD = d; melhor = [t[0] - v[0], t[1] - v[1]]; }
  }
  if (melhor) return melhor;
  // vértice com lado (deslizar ao longo de um lado)
  const limL = lim * 0.8;
  for (const v of meus) for (const s of segs) {
    const pr = projecaoSeg(v, s), d = Math.hypot(pr[0] - v[0], pr[1] - v[1]);
    if (d < limL && d < melhorD) { melhorD = d; melhor = [pr[0] - v[0], pr[1] - v[1]]; }
  }
  for (const t of pontos) for (const s of meusSegs) {
    const pr = projecaoSeg(t, s), d = Math.hypot(t[0] - pr[0], t[1] - pr[1]);
    if (d < limL && d < melhorD) { melhorD = d; melhor = [t[0] - pr[0], t[1] - pr[1]]; }
  }
  return melhor;
}

function limitarNaMesa(p) {
  const m = 0.35;
  p.est.x = Math.max(m, Math.min(W - m, p.est.x));
  p.est.y = Math.max(ALTURA_BARRA / px * 0.6, Math.min(H - m, p.est.y));
}

/* ---------- Som e vibração ---------- */
let audio = null;
function garantirAudio() {
  if (audio || ajustes.som !== 'sim') return;
  try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audio = null; }
}
function somMadeira(intens = 1) {
  if (ajustes.som !== 'sim') return;
  garantirAudio();
  if (!audio) return;
  if (audio.state === 'suspended') audio.resume();
  const t = audio.currentTime;
  // estalo curto: ruído filtrado
  const n = Math.floor(audio.sampleRate * 0.05);
  const buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
  const ruido = audio.createBufferSource(); ruido.buffer = buf;
  const filtro = audio.createBiquadFilter(); filtro.type = 'bandpass'; filtro.frequency.value = 1700; filtro.Q.value = 2.2;
  const g1 = audio.createGain(); g1.gain.value = 0.22 * intens;
  ruido.connect(filtro).connect(g1).connect(audio.destination);
  ruido.start(t);
  // corpo: tom grave e breve
  const o = audio.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(260, t + 0.07);
  const g2 = audio.createGain(); g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.12 * intens, t + 0.004); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  o.connect(g2).connect(audio.destination); o.start(t); o.stop(t + 0.1);
}
/* ---- Timbre "qin": muyu (peixe de madeira) no encaixe, harmônico de guqin na figura completa ---- */
function somMuyu(intens = 1) {
  if (ajustes.som !== 'sim') return;
  garantirAudio();
  if (!audio) return;
  if (audio.state === 'suspended') audio.resume();
  const t = audio.currentTime, saida = audio.createGain();
  saida.gain.value = 0.9 * intens; saida.connect(audio.destination);
  // corpo oco: dois modos ressonantes do bloco escavado, com leve queda de altura
  [[640, 0.16, 0.11], [1720, 0.05, 0.05]].forEach(([f, g, dur]) => {
    const o = audio.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.04, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.025);
    const e = audio.createGain();
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + 0.003); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(e).connect(saida); o.start(t); o.stop(t + dur + 0.02);
  });
  // batida da baqueta: ruído curtíssimo e ressonante
  const n = Math.floor(audio.sampleRate * 0.02);
  const buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);
  const r = audio.createBufferSource(); r.buffer = buf;
  const fl = audio.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = 900; fl.Q.value = 8;
  const gr = audio.createGain(); gr.gain.value = 0.35;
  r.connect(fl).connect(gr).connect(saida); r.start(t);
}
function somEncaixe(intens = 1) { (ajustes.timbre === 'qin' ? somMuyu : somMadeira)(intens); }

function vibrar() { try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} }

/* ---------- Histórico (desfazer) ---------- */
const historico = [];
const btDesfazer = document.getElementById('bt-desfazer');
function retrato() { const r = {}; for (const p of pecas) r[p.id] = { ...p.est }; return r; }
function guardar() { historico.push(retrato()); if (historico.length > 200) historico.shift(); btDesfazer.disabled = false; }
function desfazer() {
  if (esfumando) return;
  cancelarTransicao();
  const r = historico.pop();
  if (!r) return;
  pecas.forEach(p => { p.est = { ...r[p.id] }; animar(p, 220); });
  btDesfazer.disabled = historico.length === 0;
  verificar();
}

/* ---------- Seleção e botão de virar ---------- */
let selecionada = null;
const btVirar = el('g', { class: 'bt-virar oculto' }, camCtrl);
const btVirarCirc = el('circle', { r: 0.3 }, btVirar);
const btVirarIcone = el('g', {}, btVirar);
el('path', { d: 'M0 -0.17 V0.17', class: 'eixo' }, btVirarIcone);
el('path', { d: 'M-0.05 -0.12 L-0.17 0 L-0.05 0.12 Z' }, btVirarIcone);
el('path', { d: 'M0.05 -0.12 L0.17 0 L0.05 0.12 Z' }, btVirarIcone);

function selecionar(p) {
  if (selecionada && selecionada !== p) selecionada.el.classList.remove('selecionada');
  selecionada = p;
  if (p) p.el.classList.add('selecionada');
  atualizarBotaoVirar();
}
let arrastando = false;
function atualizarBotaoVirar() {
  const p = selecionada;
  if (!p || !p.espelhavel || arrastando) { btVirar.classList.add('oculto'); return; }
  const r = Math.max(0.3, 22 / px);
  btVirarCirc.setAttribute('r', r);
  btVirarIcone.setAttribute('transform', `scale(${r / 0.3})`);
  const c = caixa(vertices(p, p.vis));
  const folga = Math.max(0.18, 20 / px); // distância entre a peça e o botão
  let x = (c.x0 + c.x1) / 2, y = c.y0 - r - folga;
  if (y - r < ALTURA_BARRA / px) y = c.y1 + r + folga;
  x = Math.max(r + 0.05, Math.min(W - r - 0.05, x));
  btVirar.setAttribute('transform', `translate(${x} ${y})`);
  btVirar.classList.remove('oculto');
  btVirar._centro = [x, y, r];
}

/* ---------- Ações ---------- */
function trazerParaFrente(p) {
  // move as peças que estão por cima para baixo dela, sem tirar do lugar o elemento tocado
  // (mover o elemento sob o dedo faz o iPhone perder o fim do toque)
  let prox = p.el.nextSibling;
  while (prox) { const n = prox.nextSibling; camPecas.insertBefore(prox, p.el); prox = n; }
  const i = pecas.indexOf(p); pecas.splice(i, 1); pecas.push(p);
}

function assentar(p, { girou = false } = {}) {
  // rotação em múltiplos de 45°
  p.est.rot = Math.round(p.est.rot / 45) * 45;
  limitarNaMesa(p);
  const d = encaixe(p);
  let encaixou = false;
  if (d) { p.est.x += d[0]; p.est.y += d[1]; encaixou = true; }
  animar(p, encaixou ? 150 : (girou ? 200 : 120));
  if (encaixou) { somEncaixe(); vibrar(); }
  verificar();
}

function girar(p, sentido = 1) {
  guardar();
  p.est.rot += 45 * sentido;
  assentar(p, { girou: true });
}
function virar(p) {
  if (!p.espelhavel) return;
  guardar();
  Object.assign(p.vis, p.est); p.anim = null;
  p.est.esp *= -1;
  p.est.rot = -p.est.rot; // espelho horizontal da aparência atual
  p.virando = { t0: performance.now(), dur: 280 };
  if (!rafAtivo) { rafAtivo = true; requestAnimationFrame(quadro); }
  setTimeout(() => { if (!arrastando && !p.virando) assentar(p); }, 300);
}

/* ---------- Verificação da figura ---------- */
let completa = false;
function verificar() {
  const polis = ativas().map(p => vertices(p));
  const N = 48, c = caixa(silMundo().flat());
  let falhas = 0, total = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = c.x0 + (i + 0.437) / N * (c.x1 - c.x0);
    const y = c.y0 + (j + 0.591) / N * (c.y1 - c.y0);
    if (!dentroSil([x, y])) continue;
    total++;
    let n = 0;
    for (const q of polis) if (dentro([x, y], q)) n++;
    if (n !== 1) falhas++;
  }
  const ok = total > 0 && falhas / total < 0.012;
  if (ok && !completa) {
    completa = true; mesa.classList.add('completa'); selecionar(null);
    resolvidas.add(fig().id);
    try { localStorage.setItem('tangram-resolvidas', JSON.stringify([...resolvidas])); } catch (e) {}
    iniciarTransicao();
  }
  if (!ok && completa) { completa = false; mesa.classList.remove('completa'); cancelarTransicao(); }
  return ok;
}
function dentro([x, y], v) {
  let d = false;
  for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
    const [xi, yi] = v[i], [xj, yj] = v[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d;
  }
  return d;
}

/* ---------- Gestos ---------- */
function pontoMundo(e) {
  const r = mesa.getBoundingClientRect();
  return [(e.clientX - r.left) / px, (e.clientY - r.top) / px];
}
function distSeg(p, s) { const pr = projecaoSeg(p, s); return Math.hypot(pr[0] - p[0], pr[1] - p[1]); }
function pecaDentro(pt) {
  const lista = ativas();
  for (let i = lista.length - 1; i >= 0; i--) if (dentro(pt, vertices(lista[i]))) return lista[i];
  return null;
}
function pecaEm(pt) {
  const lista = ativas();
  for (let i = lista.length - 1; i >= 0; i--) if (dentro(pt, vertices(lista[i]))) return lista[i];
  // tolerância para pontas finas
  const tol = 12 / px;
  let melhor = null, md = tol;
  for (let i = lista.length - 1; i >= 0; i--) {
    const v = vertices(lista[i]);
    for (let k = 0; k < v.length; k++) {
      const d = distSeg(pt, [v[k], v[(k + 1) % v.length]]);
      if (d < md) { md = d; melhor = lista[i]; }
    }
  }
  return melhor;
}

function capturar(e) { try { mesa.setPointerCapture(e.pointerId); } catch (err) {} }
let gesto = null; // { peca, ponteiros: Map, modo, t0, inicio, desloc, ergue, ... }
const ERGUER_PX = 34;

mesa.addEventListener('pointerdown', e => {
  garantirAudio();
  const pt = pontoMundo(e);
  // botão de virar
  // (o toque dentro de uma peça sempre pega a peça; o botão só vale fora delas)
  if (!gesto && btVirar._centro && !btVirar.classList.contains('oculto') && !pecaDentro(pt)) {
    const [bx, by, br] = btVirar._centro;
    if (Math.hypot(pt[0] - bx, pt[1] - by) <= br * 1.2) { virar(selecionada); e.preventDefault(); return; }
  }
  if (gesto && e.isPrimary) {
    // Um "primeiro dedo" novo com um gesto ainda aberto: o fim do gesto anterior se perdeu
    // (acontece no Safari do iPhone). Fecha o gesto velho e segue normalmente.
    encerrarGesto();
  }
  if (gesto) {
    // segundo dedo: rotação
    if (ajustes.doisDedos !== 'sim' || gesto.ponteiros.size >= 2) return;
    capturar(e);
    gesto.ponteiros.set(e.pointerId, pt);
    iniciarRotacao();
    return;
  }
  const p = pecaEm(pt);
  if (!p) { selecionar(null); return; }
  if (completa) { if (esfumando) return; completa = false; mesa.classList.remove('completa'); cancelarTransicao(); }
  capturar(e);
  if (p.virando) fixarVisual(p);
  p.anim = null; Object.assign(p.est, p.vis); // pega a peça onde ela está
  trazerParaFrente(p);
  selecionar(p);
  gesto = {
    peca: p, ponteiros: new Map([[e.pointerId, pt]]), modo: 'espera',
    t0: performance.now(), inicio: pt, antes: retrato(),
    desloc: [p.est.x - pt[0], p.est.y - pt[1]],
    toqueDedo: e.pointerType === 'touch' || e.pointerType === 'pen',
    ergue: 0, moveu: false
  };
  e.preventDefault();
});

function iniciarRotacao() {
  const g = gesto, [a, b] = [...g.ponteiros.values()];
  g.modo = 'girar';
  g.rotIni = g.peca.est.rot;
  g.angIni = Math.atan2(b[1] - a[1], b[0] - a[0]);
  g.meioIni = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  g.posIni = [g.peca.est.x, g.peca.est.y];
  g.moveu = true;
  arrastando = true; g.peca.el.classList.add('erguida'); g.peca.el.setAttribute('filter', 'url(#sombra)');
}

mesa.addEventListener('pointermove', e => {
  const g = gesto;
  if (!g || !g.ponteiros.has(e.pointerId)) return;
  const pt = pontoMundo(e);
  g.ponteiros.set(e.pointerId, pt);
  const p = g.peca;
  if (g.modo === 'espera') {
    if (Math.hypot(pt[0] - g.inicio[0], pt[1] - g.inicio[1]) * px > 7) {
      g.modo = 'arrastar'; g.moveu = true; arrastando = true;
      p.el.classList.add('erguida'); p.el.setAttribute('filter', 'url(#sombra)');
      atualizarBotaoVirar();
    } else return;
  }
  if (g.modo === 'arrastar') {
    const alvoErguer = (ajustes.erguer === 'sim' && g.toqueDedo) ? ERGUER_PX / px : 0;
    g.ergue += (alvoErguer - g.ergue) * 0.35;
    p.est.x = pt[0] + g.desloc[0];
    p.est.y = pt[1] + g.desloc[1] - g.ergue;
  } else if (g.modo === 'girar') {
    const [a, b] = [...g.ponteiros.values()];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    let da = (ang - g.angIni) * 180 / Math.PI;
    p.est.rot = g.rotIni + da;
    const meio = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    p.est.x = g.posIni[0] + meio[0] - g.meioIni[0];
    p.est.y = g.posIni[1] + meio[1] - g.meioIni[1];
  }
  fixarVisual(p);
});

function fimPonteiro(e) {
  const g = gesto;
  if (!g || !g.ponteiros.has(e.pointerId)) return;
  g.ponteiros.delete(e.pointerId);
  const p = g.peca;
  if (g.modo === 'girar' && g.ponteiros.size === 1) {
    // volta a arrastar com o dedo que ficou
    const pt = [...g.ponteiros.values()][0];
    g.modo = 'arrastar';
    g.desloc = [p.est.x - pt[0], p.est.y - pt[1]];
    g.ergue = 0;
    return;
  }
  if (g.ponteiros.size > 0) return;
  gesto = null;
  arrastando = false;
  p.el.classList.remove('erguida'); p.el.removeAttribute('filter');
  const curto = performance.now() - g.t0 < 350;
  if (g.modo === 'espera' && curto && e.type === 'pointerup') {
    if (ajustes.toque === 'sim') girar(p, 1);
    else atualizarBotaoVirar();
    return;
  }
  if (g.moveu) {
    historico.push(g.antes); if (historico.length > 200) historico.shift(); btDesfazer.disabled = false;
    assentar(p, { girou: g.rotIni !== undefined });
  }
  atualizarBotaoVirar();
}
function encerrarGesto() {
  const g = gesto;
  if (!g) return;
  gesto = null; arrastando = false;
  const p = g.peca;
  p.el.classList.remove('erguida'); p.el.removeAttribute('filter');
  if (g.moveu) {
    historico.push(g.antes); if (historico.length > 200) historico.shift(); btDesfazer.disabled = false;
    assentar(p, { girou: g.rotIni !== undefined });
  }
  atualizarBotaoVirar();
}
mesa.addEventListener('pointerup', fimPonteiro);
mesa.addEventListener('pointercancel', fimPonteiro);
window.addEventListener('pointerup', fimPonteiro);
window.addEventListener('pointercancel', fimPonteiro);
mesa.addEventListener('lostpointercapture', e => { if (gesto && gesto.ponteiros.has(e.pointerId)) fimPonteiro(e); });
window.addEventListener('blur', encerrarGesto);
document.addEventListener('visibilitychange', () => { if (document.hidden) encerrarGesto(); });

mesa.addEventListener('wheel', e => {
  const p = pecaEm(pontoMundo(e));
  if (!p) return;
  e.preventDefault();
  selecionar(p);
  girar(p, e.deltaY > 0 ? 1 : -1);
}, { passive: false });

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); desfazer(); return; }
  if (!selecionada) return;
  if (e.key === 'r' || e.key === 'R') girar(selecionada, e.shiftKey ? -1 : 1);
  if (e.key === 'f' || e.key === 'F') virar(selecionada);
});
mesa.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

/* ---------- Barra e bancada ---------- */
document.getElementById('bt-desfazer').addEventListener('click', desfazer);
document.getElementById('bt-recomecar').addEventListener('click', () => {
  guardar();
  selecionar(null);
  espalhar(ativas());
  ativas().forEach(p => animar(p, 380));
  verificar();
});
function aplicarTema() {
  document.documentElement.setAttribute('data-theme', tema);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', tema === 'escuro' ? '#1B1C1E' : '#F5F2EC');
}
document.getElementById('bt-tema').addEventListener('click', () => {
  tema = tema === 'claro' ? 'escuro' : 'claro';
  try { localStorage.setItem('tangram-tema', tema); } catch (e) {}
  aplicarTema();
});
const bancada = document.getElementById('bancada');
document.getElementById('bt-bancada').addEventListener('click', () => { bancada.hidden = !bancada.hidden; });
document.getElementById('bt-fechar').addEventListener('click', () => { bancada.hidden = true; });
document.getElementById('versao').textContent = 'Protótipo ' + VERSAO;

function marcarBancada() {
  document.querySelectorAll('.seg').forEach(seg => {
    const k = seg.dataset.chave;
    seg.querySelectorAll('button').forEach(b => b.classList.toggle('ativo', b.dataset.v === String(ajustes[k])));
  });
}
document.querySelectorAll('.seg').forEach(seg => {
  seg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = seg.dataset.chave;
    ajustes[k] = b.dataset.v;
    // pelo menos uma forma de girar precisa ficar ligada
    if (k === 'toque' && b.dataset.v === 'nao' && ajustes.doisDedos === 'nao') ajustes.doisDedos = 'sim';
    if (k === 'doisDedos' && b.dataset.v === 'nao' && ajustes.toque === 'nao') ajustes.toque = 'sim';
    salvarAjustes(); marcarBancada();
    if (k === 'tamanho') reorganizar();
    if (k === 'linhas') desenharSilhueta();
    if (k === 'som' && b.dataset.v === 'sim') { garantirAudio(); somEncaixe(0.8); }
    if (k === 'timbre') { garantirAudio(); somEncaixe(0.9); }
  });
});

/* Atalhos de teste (só no protótipo) */
document.getElementById('bt-solucao').addEventListener('click', () => {
  garantirAudio();
  guardar(); selecionar(null);
  for (const p of ativas()) { const s = fig().solucao[p.id]; p.est = { x: sil.x + s.x, y: sil.y + s.y, rot: s.rot, esp: s.esp }; animar(p, 700); }
  bancada.hidden = true;
  setTimeout(verificar, 720);
});
document.getElementById('bt-ouvir').addEventListener('click', () => { garantirAudio(); somEncaixe(); });

/* ---------- Figuras: trocar, próxima, intervalo com pintura, seletor ---------- */
const intervalo = document.getElementById('intervalo');
function irParaFigura(i) {
  cancelarTransicao();
  indiceFig = (i + FIGURAS.length) % FIGURAS.length;
  try { localStorage.setItem('tangram-figura', indiceFig); } catch (e) {}
  completa = false; mesa.classList.remove('completa');
  selecionar(null);
  historico.length = 0; btDesfazer.disabled = true;
  calcularLayout(); desenharSilhueta(); aplicarConjunto();
  espalhar(ativas());
  ativas().forEach(p => { p.vis = { ...p.est, y: p.est.y + 0.6 }; animar(p, 420); });
  atualizarBotaoVirar();
}
/* Ao completar: a figura se consolida, fica um instante, se desfaz como fumaça
   e dá lugar à pintura. Só então um toque leva ao próximo desafio. */
let temporizadores = [], esfumando = false, intervaloDesde = 0;
function cancelarTransicao() {
  temporizadores.forEach(clearTimeout); temporizadores = [];
  esfumando = false; mesa.classList.remove('esfumando');
}
function iniciarTransicao() {
  cancelarTransicao();
  temporizadores.push(setTimeout(() => {           // depois de ver a forma consolidada
    esfumando = true; selecionar(null);
    mesa.classList.add('esfumando');
  }, 2200));
  temporizadores.push(setTimeout(() => {           // a fumaça se dissipa na pintura
    intervalo.innerHTML = pintarPaisagem(fig(), window.innerWidth, window.innerHeight, indiceFig + 1);
    intervalo.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => intervalo.classList.add('visivel')));
    intervaloDesde = performance.now();
  }, 3300));
}
intervalo.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (performance.now() - intervaloDesde < 1500) return;
  const mesma = FIGURAS.map((f, i) => i).filter(i => FIGURAS[i].gaveta === fig().gaveta);
  irParaFigura(mesma[(mesma.indexOf(indiceFig) + 1) % mesma.length]);
  intervalo.classList.remove('visivel');
  setTimeout(() => { intervalo.hidden = true; intervalo.innerHTML = ''; }, 1000);
});

const seletor = document.getElementById('seletor');
/* Gaveteiro: três gavetas; no puxador, as peças que cada uma usa; dentro, folhas com as figuras */
const PICTO = {
  1: [['pA', 0, 0, 1], ['pB', 1.6, 0, 1], ['q', 3.4, 0, 1]],
  2: [['pA', 0, 0, 1], ['m', 1.6, 0, 1], ['q', 3.6, 0, 1], ['par', 5.6, 0, 1], ['pB', 8.2, 0, 1]],
  3: null
};
function pictograma(g) {
  // gaveta 3: o quadrado completo; 1 e 2: peças soltas, lado a lado
  let corpo = '', vb;
  if (g === 3) {
    corpo = pecas.map(p => `<polygon points="${pts(DEF[p.indice].v)}" style="fill: var(--p${p.indice})"/>`).join('');
    vb = '-0.2 -0.2 4.4 4.4';
  } else {
    let x = 0;
    for (const [id] of PICTO[g]) {
      const p = pecas.find(q => q.id === id), v = DEF[p.indice].v;
      const mx = Math.min(...v.map(a => a[0])), my = Math.min(...v.map(a => a[1])), my2 = Math.max(...v.map(a => a[1]));
      const w = Math.max(...v.map(a => a[0])) - mx;
      corpo += `<polygon points="${pts(v.map(([a, b]) => [a - mx + x, b - my + (2 - (my2 - my))]))}" style="fill: var(--p${p.indice})"/>`;
      x += w + 0.6;
    }
    vb = `-0.3 -0.3 ${x - 0.6 + 0.6} 2.6`;
  }
  return `<svg class="picto" viewBox="${vb}">${corpo}</svg>`;
}
function montarSeletor() {
  const caixa = seletor.querySelector('.grade');
  caixa.innerHTML = '';
  for (const g of [1, 2, 3]) {
    const gav = document.createElement('div');
    gav.className = 'gaveta' + (fig().gaveta === g ? ' da-atual' : '');  // todas começam fechadas
    const frente = document.createElement('button');
    frente.className = 'frente';
    frente.setAttribute('aria-label', 'Gaveta ' + g);
    frente.innerHTML = pictograma(g) + '<span class="puxador"></span>';
    frente.addEventListener('click', () => {
      const abrir = !gav.classList.contains('aberta');
      caixa.querySelectorAll('.gaveta').forEach(x => x.classList.remove('aberta'));
      if (abrir) gav.classList.add('aberta');
    });
    const folhas = document.createElement('div');
    folhas.className = 'folhas';
    FIGURAS.forEach((f, i) => {
      if (f.gaveta !== g) return;
      const b = document.createElement('button');
      b.className = 'folha' + (i === indiceFig ? ' atual' : '') + (resolvidas.has(f.id) ? ' resolvida' : '');
      b.setAttribute('aria-label', 'Folha ' + (i + 1));
      const m = 0.5, vb = `${-m} ${-m} ${f.larg + 2 * m} ${f.alt + 2 * m}`;
      b.innerHTML = `<svg viewBox="${vb}">${f.contorno.map(l => `<polygon points="${pts(l)}"/>`).join('')}</svg>`;
      b.addEventListener('click', () => { seletor.hidden = true; if (i !== indiceFig) irParaFigura(i); });
      folhas.appendChild(b);
    });
    gav.appendChild(frente); gav.appendChild(folhas);
    caixa.appendChild(gav);
  }
}
document.getElementById('bt-figuras').addEventListener('click', () => { montarSeletor(); seletor.hidden = !seletor.hidden; bancada.hidden = true; });
seletor.addEventListener('click', e => { if (e.target === seletor) seletor.hidden = true; });

/* ---------- Mudança de tamanho/orientação ---------- */
function reorganizar() {
  const antes = { ...sil };
  calcularLayout();
  const dx = sil.x - antes.x, dy = sil.y - antes.y;
  const fora = [];
  for (const p of ativas()) {
    p.est.x += dx; p.est.y += dy;
    const c = caixa(vertices(p));
    if (c.x0 < -0.1 || c.y0 < ALTURA_BARRA / px * 0.5 || c.x1 > W + 0.1 || c.y1 > H + 0.1) fora.push(p);
  }
  if (fora.length) espalhar(fora, ativas().filter(p => !fora.includes(p)));
  desenharSilhueta();
  pecas.forEach(fixarVisual);
  atualizarBotaoVirar();
  verificar();
}
let tempoResize = null;
window.addEventListener('resize', () => { clearTimeout(tempoResize); tempoResize = setTimeout(reorganizar, 120); });

/* ---------- Início ---------- */
aplicarTema();
marcarBancada();
calcularLayout();
desenharSilhueta();
criarPecas();
aplicarConjunto();
espalhar(ativas());
pecas.forEach(fixarVisual);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').then(reg => {
    // procura versão nova sempre que o app volta a ficar visível
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
  // quando uma versão nova assume, recarrega uma vez
  let recarregou = false;
  const tinhaControle = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!tinhaControle || recarregou) return;
    recarregou = true; location.reload();
  });
}

// ganchos para testes automáticos
window.__tangram = { pecas, sil: () => sil, px: () => px, verificar, solucao() {
  ativas().forEach(p => { const s = fig().solucao[p.id]; p.est = { x: sil.x + s.x, y: sil.y + s.y, rot: s.rot, esp: s.esp }; fixarVisual(p); });
  return verificar();
} };
