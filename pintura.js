/* Pintura de paisagem (no espírito do shanshui) gerada por código, para o intervalo entre figuras.
   Montanhas a tinta em camadas, névoa, água e muito vazio. A figura recém-resolvida aparece
   desenhada a tinta dentro da cena e gravada num selo vermelho. Tudo original. */
'use strict';

const PINT_DEF = {
  gA: [[0,0],[4,0],[2,2]], gB: [[0,0],[2,2],[0,4]], m: [[4,2],[4,4],[2,4]],
  pA: [[4,0],[4,2],[3,1]], q: [[2,2],[3,1],[4,2],[3,3]], pB: [[2,2],[3,3],[1,3]], par: [[1,3],[3,3],[2,4],[0,4]]
};

function pintAleatorio(semente) {
  let a = (semente * 2654435761) >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* polígonos das peças da figura, em unidades da figura (0..larg, 0..alt) */
function pintPecas(f) {
  const out = [];
  for (const id in f.solucao) {
    const s = f.solucao[id], v = PINT_DEF[id];
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < v.length; i++) { const [x0, y0] = v[i], [x1, y1] = v[(i + 1) % v.length]; const c = x0 * y1 - x1 * y0; a += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c; }
    a /= 2; cx /= 6 * a; cy /= 6 * a;
    const r = s.rot * Math.PI / 180, co = Math.cos(r), si = Math.sin(r);
    out.push(v.map(([x, y]) => { x = (x - cx) * s.esp; y = y - cy; return [s.x + x * co - y * si, s.y + x * si + y * co]; }));
  }
  return out;
}

function pintarPaisagem(f, w, h, semente) {
  const R = pintAleatorio(semente), ri = (a, b) => a + (b - a) * R();
  const m = Math.min(w, h), retrato = h > w;
  const TINTA = '#22221f', PAPEL = '#EEE7D8', SELO = '#B03A2E';
  const n = v => v.toFixed(1);
  const defs = [], camadas = [];

  // filtros: borda de pincel, pincel seco, névoa, grão do papel
  defs.push(`
    <filter id="pi-borda" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="${semente}"/><feDisplacementMap in="SourceGraphic" scale="${n(m * 0.014)}" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="pi-leve" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="${semente + 3}"/><feDisplacementMap in="SourceGraphic" scale="${n(m * 0.004)}" xChannelSelector="R" yChannelSelector="G"/></filter>
    <filter id="pi-seco" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="${semente + 7}" result="r"/><feColorMatrix in="r" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.05" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
    <filter id="pi-selo" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="${semente + 5}" result="r"/><feColorMatrix in="r" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -4 3.3" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
    <filter id="pi-nevoa"><feGaussianBlur stdDeviation="${n(m * 0.035)}"/></filter>
    <filter id="pi-macio"><feGaussianBlur stdDeviation="${n(m * 0.003)}"/></filter>
    <filter id="pi-grao" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="${semente + 11}"/><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.09 0"/></filter>
    <radialGradient id="pi-vinheta" cx="50%" cy="45%" r="75%"><stop offset="60%" stop-color="#8a7a5c" stop-opacity="0"/><stop offset="100%" stop-color="#8a7a5c" stop-opacity="0.16"/></radialGradient>`);

  const yAgua = h * (retrato ? 0.66 : 0.7);
  const ladoMontanha = R() < 0.5 ? 'esq' : 'dir';

  // gera uma linha de cumes: picos arredondados com pequenas irregularidades
  function cume(x0, x1, base, alt, picos, larg = [0.1, 0.22]) {
    const pk = Array.from({ length: picos }, (_, i) => ({ c: x0 + (x1 - x0) * ((i + ri(0.25, 0.75)) / picos), s: ri(larg[0], larg[1]) * (x1 - x0), a: i === 0 ? 1 : ri(0.5, 0.85) }));
    const fases = [R() * 6.3, R() * 6.3, R() * 6.3];
    const pontos = [], N = 90;
    for (let i = 0; i <= N; i++) {
      const x = x0 + (x1 - x0) * i / N;
      let e = 0;
      for (const p of pk) e = Math.max(e, p.a * Math.exp(-Math.pow((x - p.c) / p.s, 2)));
      const ruido = 0.82 + 0.1 * Math.sin(x / w * 23 + fases[0]) + 0.06 * Math.sin(x / w * 61 + fases[1]) + 0.03 * Math.sin(x / w * 137 + fases[2]);
      const t = i / N, janela = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), 0.6);
      pontos.push([x, base - alt * Math.pow(e, 0.85) * ruido * janela]);
    }
    return pontos;
  }
  const caminho = (pts, fundo) => 'M' + pts.map(p => n(p[0]) + ' ' + n(p[1])).join(' L') + ` L${n(pts[pts.length - 1][0])} ${n(fundo)} L${n(pts[0][0])} ${n(fundo)} Z`;
  const linha = pts => 'M' + pts.map(p => n(p[0]) + ' ' + n(p[1])).join(' L');
  /* pincelada: contorno preenchido cuja largura engrossa e afina como um pincel carregado */
  function pincelada(pts, larg, op, ataque = 0.12) {
    const L = [], Rr = [], N = pts.length, f1 = R() * 6, f2 = R() * 6;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1), a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
      let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const ponta = Math.min(1, t / ataque, (1 - t) / 0.3);         // entrada rápida, saída longa
      const pressao = 0.55 + 0.3 * Math.sin(t * 9 + f1) + 0.15 * Math.sin(t * 23 + f2);
      const wv = larg * Math.max(0.08, ponta) * pressao / 2;
      L.push([pts[i][0] + nx * wv, pts[i][1] + ny * wv]); Rr.push([pts[i][0] - nx * wv, pts[i][1] - ny * wv]);
    }
    const contorno = L.concat(Rr.reverse());
    return `<path d="M${contorno.map(p => n(p[0]) + ' ' + n(p[1])).join(' L')} Z" fill="${TINTA}" fill-opacity="${op}"/>`;
  }
  function trecho(pts, i0, i1) { return pts.slice(Math.max(0, i0), Math.min(pts.length, i1)); }
  let gid = 0;
  function aguada(op, meio = 0.5) {
    const id = 'pi-g' + (gid++);
    defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TINTA}" stop-opacity="${op}"/><stop offset="${meio}" stop-color="${TINTA}" stop-opacity="${op * 0.5}"/><stop offset="1" stop-color="${TINTA}" stop-opacity="0"/></linearGradient>`);
    return `url(#${id})`;
  }

  // 1. montanhas distantes (pálidas, quase névoa)
  const longe = cume(-0.3 * w, 1.3 * w, yAgua + h * 0.01, h * ri(0.26, 0.36), 4);
  camadas.push(`<path d="${caminho(longe, yAgua + h * 0.02)}" fill="${aguada(0.2, 0.45)}" filter="url(#pi-borda)"/>`);
  // névoa entre as camadas
  camadas.push(`<ellipse cx="${n(w * 0.5)}" cy="${n(yAgua - h * 0.05)}" rx="${n(w * 0.7)}" ry="${n(h * 0.06)}" fill="${PAPEL}" opacity="0.85" filter="url(#pi-nevoa)"/>`);

  // 2. montanhas do meio
  const mx0 = ladoMontanha === 'esq' ? w * 0.2 : -0.3 * w, mx1 = ladoMontanha === 'esq' ? 1.3 * w : w * 0.8;
  const meio = cume(mx0, mx1, yAgua + h * 0.015, h * ri(0.16, 0.24), 2);
  camadas.push(`<path d="${caminho(meio, yAgua + h * 0.03)}" fill="${aguada(0.38, 0.4)}" filter="url(#pi-borda)"/>`);
  { let g = '', i = 5; while (i < meio.length - 8) { const c = Math.floor(ri(12, 26)); g += pincelada(trecho(meio, i, i + c), m * 0.006, 0.42); i += c + Math.floor(ri(2, 7)); } camadas.push(`<g filter="url(#pi-borda)">${g}</g>`); }
  camadas.push(`<rect x="0" y="${n(yAgua - h * 0.02)}" width="${w}" height="${n(h * 0.06)}" fill="${PAPEL}" opacity="0.7" filter="url(#pi-nevoa)"/>`);

  // 3. água: poucos traços horizontais, muito vazio
  for (let i = 0; i < 9; i++) {
    const y = yAgua + h * ri(0.04, 0.28), l = w * ri(0.04, 0.16), ond = h * 0.003;
    const x = ladoMontanha === 'esq' ? w * ri(0.45, 0.95) - l : w * ri(0.05, 0.5);
    const pts = Array.from({ length: 14 }, (_, j) => [x + l * j / 13, y + Math.sin(j / 13 * Math.PI * 2 + i) * ond]);
    camadas.push(pincelada(pts, m * ri(0.003, 0.006), ri(0.12, 0.28).toFixed(2), 0.05));
  }

  // 4. montanha próxima (a não ser que a própria figura seja a montanha)
  const ehMontanha = f.cena === 'montanha';
  let perto = null;
  if (!ehMontanha) {
    const px0 = ladoMontanha === 'esq' ? -0.35 * w : w * 0.5, px1 = ladoMontanha === 'esq' ? w * 0.5 : 1.35 * w;
    perto = cume(px0, px1, h * 1.02, h * ri(0.46, 0.56), 3, [0.12, 0.2]);
    const corpo = caminho(perto, h * 1.05);
    defs.push(`<clipPath id="pi-perto"><path d="${corpo}"/></clipPath>`);
    camadas.push(`<path d="${corpo}" fill="${aguada(0.62, 0.45)}" filter="url(#pi-borda)"/>`);
    camadas.push(`<path d="${corpo}" fill="${TINTA}" opacity="0.08" filter="url(#pi-seco)"/>`);
    // pinceladas de textura (cun) descendo pelas encostas
    let cun = '';
    for (let i = 0; i < 38; i++) {
      const p = perto[Math.floor(ri(6, perto.length - 6))];
      const comp = h * ri(0.05, 0.16), dx = ri(-0.4, 0.4) * comp, x0 = p[0] + ri(-8, 8), y0 = p[1] + h * ri(0.005, 0.1);
      const pts = Array.from({ length: 10 }, (_, j) => { const t = j / 9; return [x0 + dx * t * t + Math.sin(t * 3) * 2, y0 + comp * t]; });
      cun += pincelada(pts, m * ri(0.006, 0.014), ri(0.25, 0.55).toFixed(2), 0.08);
    }
    camadas.push(`<g clip-path="url(#pi-perto)" filter="url(#pi-borda)"><g filter="url(#pi-seco)">${cun}</g></g>`);
    { let g = '', i = 3; while (i < perto.length - 6) { const c = Math.floor(ri(14, 30)); g += pincelada(trecho(perto, i, i + c), m * 0.013, 0.82); i += c + Math.floor(ri(1, 5)); } camadas.push(`<g filter="url(#pi-borda)">${g}</g>`); }
    // pontos de musgo (dian) ao longo do cume
    for (let i = 0; i < 26; i++) {
      const p = perto[Math.floor(ri(4, perto.length - 4))];
      camadas.push(`<ellipse cx="${n(p[0] + ri(-6, 6))}" cy="${n(p[1] + ri(-2, 5))}" rx="${n(ri(1.2, 3))}" ry="${n(ri(0.8, 1.8))}" fill="${TINTA}" opacity="${ri(0.45, 0.85).toFixed(2)}"/>`);
    }
    // pinheiros
    const nArv = 2 + Math.floor(R() * 2);
    for (let t = 0; t < nArv; t++) {
      const idx = Math.floor(ri(0.2, 0.8) * perto.length), p = perto[idx];
      const alt = h * ri(0.07, 0.12), curva = ri(-0.25, 0.25) * alt;
      let arv = `<path d="M${n(p[0])} ${n(p[1] + 4)} q ${n(curva)} ${n(-alt * 0.5)} ${n(curva * 0.4)} ${n(-alt)}" fill="none" stroke="${TINTA}" stroke-opacity="0.85" stroke-width="${n(m * 0.004)}" stroke-linecap="round"/>`;
      const lado = R() < 0.5 ? -1 : 1;
      for (let j = 0; j < 4; j++) {
        const k = 0.45 + j * 0.17, bx = p[0] + curva * 0.4 * k, cy = p[1] - alt * k;
        const lg = alt * ri(0.22, 0.38) * (1.15 - k * 0.55), desloc = lado * lg * ri(0.15, 0.45) * (j % 2 ? -0.6 : 1);
        // um tufo de agulhas: várias pinceladas curtas e quase horizontais
        for (let q = 0; q < 7; q++) {
          const x0 = bx + desloc - lg / 2 + ri(0, lg * 0.3), x1 = bx + desloc + lg / 2 - ri(0, lg * 0.3), yy = cy + ri(-alt * 0.035, alt * 0.035);
          arv += `<path d="M${n(x0)} ${n(yy + ri(-1, 1))} Q ${n((x0 + x1) / 2)} ${n(yy - alt * ri(0.01, 0.04))} ${n(x1)} ${n(yy + ri(-1, 2))}" fill="none" stroke="${TINTA}" stroke-opacity="${ri(0.45, 0.8).toFixed(2)}" stroke-width="${n(ri(1.5, 3.2))}" stroke-linecap="round"/>`;
        }
      }
      camadas.push(`<g filter="url(#pi-borda)">${arv}</g>`);
    }
  }

  // 5. a figura resolvida, desenhada a tinta
  const pecas = pintPecas(f);
  function desenharFigura(k, ox, oy, opBase, comCostura = true) {
    let s = '';
    for (const pc of pecas) {
      s += `<polygon points="${pc.map(([x, y]) => n(ox + x * k) + ',' + n(oy + y * k)).join(' ')}" fill="${TINTA}" fill-opacity="${(opBase + ri(-0.08, 0.06)).toFixed(2)}"${comCostura ? ` stroke="${PAPEL}" stroke-width="${n(Math.max(0.8, k * 0.035))}" stroke-linejoin="round"` : ''}/>`;
    }
    return s;
  }
  const cx = ladoMontanha === 'esq' ? w * 0.64 : w * 0.36;
  if (f.cena === 'agua') {
    const peixe = f.id === 'peixe';
    const k = Math.min(w * (retrato ? (peixe ? 0.16 : 0.26) : (peixe ? 0.1 : 0.17)) / f.larg, h * (peixe ? 0.09 : 0.15) / f.alt);
    const salto = peixe ? h * 0.025 : 0;
    const ox = cx - f.larg * k / 2, oy = yAgua + h * 0.05 - f.alt * k - salto;
    camadas.push(`<g filter="url(#pi-leve)">${desenharFigura(k, ox, oy, peixe ? 0.74 : 0.86)}</g>`);
    // reflexo partido na água
    const base = oy + f.alt * k;
    let faixas = '';
    for (let y = 0; y < f.alt * k * 0.8; y += ri(3.5, 7)) faixas += `<rect x="${n(ox - 10 + ri(-8, 8))}" y="${n(base + salto + y)}" width="${n(f.larg * k * ri(0.75, 1.1))}" height="${n(ri(1.2, 3))}"/>`;
    defs.push(`<mask id="pi-reflexo"><g fill="#fff">${faixas}</g></mask>`);
    camadas.push(`<g mask="url(#pi-reflexo)" opacity="0.11"><g transform="translate(0 ${n(2 * base + salto)}) scale(1 -1)">${desenharFigura(k, ox, oy, 0.9, false)}</g></g>`);
    if (salto) for (let i = 0; i < 2; i++) camadas.push(`<ellipse cx="${n(cx)}" cy="${n(base + salto + 3)}" rx="${n(f.larg * k * (0.35 + i * 0.25))}" ry="${n(2 + i * 2)}" fill="none" stroke="${TINTA}" stroke-opacity="${0.3 - i * 0.12}" stroke-width="1"/>`);
  } else if (f.cena === 'terra' && perto) {
    const k = Math.min(w * (retrato ? 0.11 : 0.07) / f.larg, h * 0.1 / f.alt);
    // assenta a figura numa encosta da montanha próxima
    let melhor = null, nota = Infinity;
    for (let i = 2; i < perto.length - 2; i++) {
      const p = perto[i];
      if (p[0] < w * 0.08 || p[0] > w * 0.92 || p[1] < h * 0.5 || p[1] > h * 0.8) continue;
      const incl = Math.abs(perto[i + 2][1] - perto[i - 2][1]) / Math.abs(perto[i + 2][0] - perto[i - 2][0]);
      const v = incl + Math.abs(p[1] - h * 0.62) / h;
      if (v < nota) { nota = v; melhor = p; }
    }
    if (!melhor) melhor = perto.reduce((a, b) => (Math.abs(b[1] - h * 0.62) < Math.abs(a[1] - h * 0.62) ? b : a));
    const ox = melhor[0] - f.larg * k / 2, oy = melhor[1] - f.alt * k + h * 0.012;
    camadas.push(`<g filter="url(#pi-leve)">${desenharFigura(k, ox, oy, 0.9)}</g>`);
  } else if (ehMontanha) {
    const k = Math.min(w * 0.8 / f.larg, h * 0.36 / f.alt);
    const ox = w / 2 - f.larg * k / 2, oy = yAgua + h * 0.01 - f.alt * k;
    let s = '';
    for (const pc of pecas) {
      const id = 'pi-g' + (gid++), op = ri(0.55, 0.9);
      defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${TINTA}" stop-opacity="${op.toFixed(2)}"/><stop offset="1" stop-color="${TINTA}" stop-opacity="${(op * 0.35).toFixed(2)}"/></linearGradient>`);
      s += `<polygon points="${pc.map(([x, y]) => n(ox + x * k) + ',' + n(oy + y * k)).join(' ')}" fill="url(#${id})" stroke="${PAPEL}" stroke-width="${n(Math.max(1, k * 0.03))}" stroke-linejoin="round"/>`;
    }
    const base = pecas.map(pc => `<polygon points="${pc.map(([x, y]) => n(ox + x * k) + ',' + n(oy + y * k)).join(' ')}" fill="${PAPEL}"/>`).join('');
    camadas.push(`<g>${base}</g><g>${s}</g>`);
    camadas.push(`<rect x="0" y="${n(yAgua - h * 0.035)}" width="${w}" height="${n(h * 0.07)}" fill="${PAPEL}" opacity="0.75" filter="url(#pi-nevoa)"/>`);
  }

  // 6. aves distantes
  for (let i = 0; i < 3; i++) {
    const x = w * ri(0.15, 0.85), y = h * ri(0.12, 0.3), s = m * ri(0.008, 0.014);
    camadas.push(`<path d="M${n(x - s)} ${n(y - s * 0.3)} q ${n(s * 0.5)} ${n(s * 0.1)} ${n(s)} ${n(s * 0.35)} q ${n(s * 0.5)} ${n(-s * 0.25)} ${n(s)} ${n(-s * 0.4)}" fill="none" stroke="${TINTA}" stroke-opacity="0.55" stroke-width="1" stroke-linecap="round"/>`);
  }

  // 7. selo vermelho com a figura gravada
  const tam = Math.max(52, m * 0.11);
  const sx = ladoMontanha === 'esq' ? w - tam - w * 0.07 : w * 0.07, sy = h * (retrato ? 0.82 : 0.74);
  const pad = tam * 0.13, ks = Math.min((tam - 2 * pad) / f.larg, (tam - 2 * pad) / f.alt);
  const fx = sx + (tam - f.larg * ks) / 2, fy = sy + (tam - f.alt * ks) / 2;
  let selo = `<rect x="${n(sx)}" y="${n(sy)}" width="${n(tam)}" height="${n(tam)}" rx="${n(tam * 0.05)}" fill="${SELO}"/>`;
  selo += `<rect x="${n(sx + tam * 0.06)}" y="${n(sy + tam * 0.06)}" width="${n(tam * 0.88)}" height="${n(tam * 0.88)}" fill="none" stroke="${PAPEL}" stroke-width="${n(tam * 0.025)}"/>`;
  for (const pc of pecas) selo += `<polygon points="${pc.map(([x, y]) => n(fx + x * ks) + ',' + n(fy + y * ks)).join(' ')}" fill="${PAPEL}" stroke="${SELO}" stroke-width="${n(tam * 0.018)}" stroke-linejoin="round"/>`;
  camadas.push(`<g opacity="0.92" filter="url(#pi-selo)">${selo}</g>`);

  // 8. papel: grão e leve vinheta
  camadas.push(`<rect width="${w}" height="${h}" filter="url(#pi-grao)"/>`);
  camadas.push(`<rect width="${w}" height="${h}" fill="url(#pi-vinheta)"/>`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="Pintura de paisagem">
    <defs>${defs.join('')}</defs><rect width="${w}" height="${h}" fill="${PAPEL}"/>${camadas.join('')}</svg>`;
}
