"""Extrai silhuetas de páginas escaneadas de álbuns antigos de tangram e as traduz para a grade.
Método por arestas: cada lado é reduzido a uma das 8 direções (múltiplos de 45°) e a um
comprimento inteiro na grade; o polígono precisa fechar, ter a área das sete peças e solução.
Uso: python3 extrair.py pagina.png [...]  -> JSON com as figuras aceitas."""
import cv2, numpy as np, math, sys, json, itertools
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from figuras import resolver, qts

DIRS = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]


def silhuetas(caminho):
    """Devolve as figuras da página como máscaras preenchidas na linha média do traço."""
    img = cv2.imread(caminho, cv2.IMREAD_GRAYSCALE)
    h, w = img.shape
    th = cv2.adaptiveThreshold(img, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 41, 12)
    th = cv2.morphologyEx(th, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(th)
    out = []
    for i in range(1, n):
        x, y, bw, bh, px = stats[i]
        if bw > w * 0.8 or bh > h * 0.6: continue        # moldura da página
        if bw * bh < w * h * 0.01: continue              # letras soltas, manchas
        comp = (lab == i).astype(np.uint8) * 255
        ext, _ = cv2.findContours(comp, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        c = max(ext, key=cv2.contourArea)
        cheio = np.zeros_like(comp); cv2.drawContours(cheio, [c], -1, 255, -1)
        # espessura do traço: pixels do traço junto à borda / perímetro
        borda = cv2.subtract(cheio, cv2.erode(cheio, np.ones((15, 15), np.uint8)))
        esp = cv2.countNonZero(cv2.bitwise_and(comp, borda)) / max(1, cv2.arcLength(c, True))
        meio = max(1, int(round(esp / 2)))
        cheio = cv2.erode(cheio, np.ones((2 * meio + 1, 2 * meio + 1), np.uint8))
        out.append((cheio, (x, y, bw, bh)))
    return img, out


def poligono_bruto(c):
    peri = cv2.arcLength(c, True)
    ap = cv2.approxPolyDP(c, 0.012 * peri, True).reshape(-1, 2).astype(float)
    return ap


def para_grade(ap, area_px):
    n = len(ap)
    lados = [ap[(i + 1) % n] - ap[i] for i in range(n)]
    comp = [np.hypot(*l) for l in lados]
    ang = [math.atan2(l[1], l[0]) for l in lados]
    # rotação global: alinha os lados aos múltiplos de 45°
    cands = []
    for rot in np.linspace(-0.2, 0.2, 41):
        e = sum(L * abs(((a - rot) / (math.pi / 4) + 0.5) % 1 - 0.5) for a, L in zip(ang, comp))
        cands.append((e, rot))
    rot = min(cands)[1]
    dirs = [int(round((a - rot) / (math.pi / 4))) % 8 for a in ang]
    melhores = []
    for fam in ('A', 'B'):
        u = math.sqrt(area_px / (16 if fam == 'A' else 8))
        for esc in np.linspace(0.9, 1.12, 12):
            uu = u * esc
            # comprimentos em passos da grade: lados retos andam 1, diagonais andam (1,1)
            frac = [L / (uu * (math.sqrt(2) if d % 2 else 1)) for L, d in zip(comp, dirs)]
            base = [int(round(f)) for f in frac]
            # ajustes pequenos para o polígono fechar
            ordem = sorted(range(n), key=lambda i: -abs(frac[i] - base[i]))[:6]
            for ajuste in itertools.product((-1, 0, 1), repeat=len(ordem)):
                ns = base[:]
                custo = 0
                for i, d in zip(ordem, ajuste):
                    ns[i] += d
                    custo += abs(frac[i] - ns[i]) - abs(frac[i] - base[i])
                if min(ns) < 0: continue
                x = sum(k * DIRS[d][0] for k, d in zip(ns, dirs))
                y = sum(k * DIRS[d][1] for k, d in zip(ns, dirs))
                if x or y: continue
                erro = sum(abs(f - k) for f, k in zip(frac, ns)) / n
                melhores.append((erro, fam, ns))
    if not melhores: return None
    melhores.sort(key=lambda t: t[0])
    for erro, fam, ns in melhores[:8]:
        p = (0, 0); v = []
        for k, d in zip(ns, dirs):
            if k == 0: continue
            v.append(p); p = (p[0] + k * DIRS[d][0], p[1] + k * DIRS[d][1])
        # tira vértices colineares
        mudou = True
        while mudou and len(v) > 3:
            mudou = False
            for i in range(len(v)):
                p0, p1, p2 = v[i - 1], v[i], v[(i + 1) % len(v)]
                if (p1[0] - p0[0]) * (p2[1] - p1[1]) - (p1[1] - p0[1]) * (p2[0] - p1[0]) == 0:
                    v.pop(i); mudou = True; break
        if fam == 'B': v = [(x - y, x + y) for x, y in v]
        mx = min(q[0] for q in v); my = min(q[1] for q in v)
        v = [(x - mx, y - my) for x, y in v]
        try:
            if len(qts(v)) != 64: continue
        except Exception:
            continue
        return {'fam': fam, 'erro': round(erro, 3), 'alvo': v}
    return None


def processar(caminho):
    img, figs = silhuetas(caminho)
    res = []
    for cheio, caixa in figs:
        cc, _ = cv2.findContours(cheio, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        if not cc: continue
        cm = max(cc, key=cv2.contourArea)
        ap = poligono_bruto(cm)
        g = para_grade(ap, cv2.contourArea(cm))
        item = {'pagina': caminho, 'caixa': [int(v) for v in caixa], 'bruto': ap.tolist()}
        if g:
            item.update(g)
            item['ok'] = bool(resolver(g['alvo']))
        else:
            item['ok'] = False
        res.append(item)
    return res


if __name__ == '__main__':
    tudo = []
    for p in sys.argv[1:]:
        r = processar(p)
        tudo += r
        print(p, len(r), 'silhuetas,', sum(x['ok'] for x in r), 'com solução', file=sys.stderr)
    json.dump(tudo, sys.stdout)
