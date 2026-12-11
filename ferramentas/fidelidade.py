"""Mede quanto a transcrição na grade coincide com a silhueta escaneada (interseção sobre união)."""
import json, sys, cv2, numpy as np, math
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from extrair import silhuetas

def iou(item, mascara):
    v = np.array(item['alvo'], float)
    if item['fam'] == 'B': v = np.array([((a + b) / 2, (b - a) / 2) for a, b in v])
    m = (mascara > 0).astype(np.uint8)
    am = m.sum()
    # área do polígono na grade
    x, y = v[:, 0], v[:, 1]
    ap = abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))) / 2
    s = math.sqrt(am / ap)
    M = cv2.moments(m, True); cx, cy = M['m10'] / M['m00'], M['m01'] / M['m00']
    melhor = 0
    pc = v.mean(0)
    # centroide do polígono (área)
    a = cx2 = cy2 = 0
    for i in range(len(v)):
        x0, y0 = v[i]; x1, y1 = v[(i + 1) % len(v)]; c = x0 * y1 - x1 * y0; a += c; cx2 += (x0 + x1) * c; cy2 += (y0 + y1) * c
    a /= 2; pc = np.array([cx2 / (6 * a), cy2 / (6 * a)])
    for esc in np.linspace(0.94, 1.06, 7):
        for dx in (-3, 0, 3):
            for dy in (-3, 0, 3):
                pts = ((v - pc) * s * esc + np.array([cx + dx, cy + dy])).astype(np.int32)
                r = np.zeros_like(m); cv2.fillPoly(r, [pts], 1)
                inter = (r & m).sum(); uni = (r | m).sum()
                melhor = max(melhor, inter / uni)
    return melhor

if __name__ == '__main__':
    itens = json.load(open(sys.argv[1]))
    cache = {}
    for it in itens:
        if it['pagina'] not in cache: cache[it['pagina']] = silhuetas(it['pagina'])[1]
        alvo = None
        for cheio, caixa in cache[it['pagina']]:
            if list(caixa) == it['caixa']: alvo = cheio
        it['iou'] = round(iou(it, alvo), 3) if alvo is not None else 0
    json.dump(itens, open(sys.argv[2], 'w'))
    for k, it in enumerate(itens): print(k, it['pagina'], it['iou'])
