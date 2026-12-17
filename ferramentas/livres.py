"""Figuras montadas fora da grade: cada peça é dada pela sua posição exata (ângulos múltiplos de 45°,
mas posições livres, como nos tangrams de cartão). O programa confere que cada peça é a peça certa,
que nenhuma se sobrepõe a outra e que juntas cobrem exatamente a área do tangram; depois calcula o
contorno da silhueta e a posição de cada peça no formato de figuras.js.

Unidade: cateto do triângulo pequeno = 1 (na exibição, multiplicada por √2, a escala de figuras.py).
y para baixo, como no SVG."""
import math
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely import set_precision

r = math.sqrt(2); h = r / 2
def P(*pts): return [(float(x), float(y)) for x, y in pts]
def soma(p, d): return (p[0] + d[0], p[1] + d[1])

# ---------------- As figuras de Miguel (dez. 2026) ----------------
def cisne():
    M = (0, 0); A = (h, -h); Ap = (h, h); Mp = (0, r); Rq = (r, r); Sb = (h, r + h)
    Ps = (r, 2 * r); V2 = soma(Ps, (-1, -1)); V3 = soma(Ps, (-1, 1))
    return [P(M, A, Ap, Mp),                                   # pescoço: paralelogramo
            P(A, (h, 1 - h), (h + 1, 1 - h)),                  # cabeça: triângulo pequeno
            P(Mp, Ap, Rq, Sb),                                 # quadrado
            P(Rq, Ps, Sb),                                     # triângulo pequeno
            P(Ps, V2, V3),                                     # triângulo médio
            P(V3, V2, soma(V3, (-2, 0))),                      # grande (embaixo)
            P(V2, soma(V2, (-2 * r, 0)), soma(V2, (-r, r)))]   # grande (cauda)

def casa():
    return [P((0, 0), (1, 0), (1, 1), (0, 1)), P((0, 1), (1, 1), (0, 2)), P((0, 2), (2, 2), (1, 1)),
            P((1, 0), (2, 1), (2, 2), (1, 1)), P((1, 0), (2, 0), (2, 1)),
            P((-1, 0), (1, -2), (1, 0)), P((1, -2), (3, 0), (1, 0))]

def gato():
    U = (-h / 2, (h + r) / 2)                 # meio do lado inferior esquerdo da cabeça
    B = soma(U, (2, 4))
    return [P((0, 0), (h, h), (0, r), (-h, h)),                       # cabeça
            P((0, 0), (-h, h), (-h, -h)), P((0, 0), (h, h), (h, -h)),  # orelhas
            P(U, soma(U, (0, 2)), soma(U, (2, 2))),
            P(soma(U, (0, 2)), soma(U, (2, 2)), B),
            P(soma(B, (-2, 0)), B, soma(B, (-1, -1))),
            P(B, soma(B, (1, 0)), soma(B, (2, -1)), soma(B, (1, -1)))]  # rabo

def coelho():
    g, y1 = 0.5, 1          # topo do triângulo grande (no meio do lado da cabeça) e dos pequenos
    return [P((0, 0), (1, 0), (1, 1), (0, 1)),                        # cabeça
            P((1, -1.5), (1, 0.5), (2, -0.5)),                        # orelha: triângulo médio
            P((0, 0), (0, -1), (-1, -2), (-1, -1)),                   # orelha: paralelogramo (a 45°)
            P((1, g), (1, g + 2 * r), (1 + r, g + r)),
            P((1 + r, g + r), (1 + r, g + 2 + r), (r - 1, g + 2 + r)),
            P((1, y1), (1, y1 + r), (1 - h, y1 + h)),
            P((1, y1 + r), (1 - h, y1 + h), (1 - h, y1 + h + r))]

def bule():
    a = 1 - h                                  # a ponta de baixo da alça fica na linha da base
    return [P((0, 0), (2, 0), (2, 2)), P((0, 0), (0, 2), (2, 2)),    # corpo
            P((0, 0), (2, 0), (1, -1)),                               # tampa
            P((0, 0.5), (0, 1.5), (-1, 0.5), (-1, -0.5)),             # bico
            P((1 + r, a), (2 + r, a), (2 + r, a + 1), (1 + r, a + 1)),  # alça
            P((2, a), (2 + r, a), (2 + h, a - h)),
            P((2, a + 1), (2 + r, a + 1), (2 + h, a + 1 + h))]

def homem():
    return [P((0, 0), (0, 2 * r), (-r, r)), P((-r, r), (-r, 3 * r), (0, 2 * r)),
            P((0, 3 * r), (0, 2 * r), (-r, 3 * r)),
            P((-1, 0), (0, 0), (-1, 1), (-2, 1)),                     # braço
            P((-1 - r, 1), (-1, 1), (-1 - h, 1 + h)),
            P((-3, 0), (-3, 1), (-2, 1)),                             # mão
            P((-1, 0), (-1 + h, -h), (-1, -r), (-1 - h, -h))]         # cabeça

def vela():
    return [P((0, 0), (2, 0), (1, 1)),
            P((1 - h, 1 - h), (1, 1), (1 - h, 1 + h)),
            P((1 + h, 1 - h), (1 + h, 1 - h + 2 * r), (1 - h, 1 + h)),
            P((1 - h, 1 + h), (1, 1 + r), (1 - h, 1 + r + h)),
            P((1 - r, 1 + 2 * r), (1 + r, 1 + 2 * r), (1, 1 + r)),
            P((0.5, -1), (1.5, -1), (1.5, 0), (0.5, 0)),
            P((1, -1), (1 + h, -1 - h), (1 + h, -1 - h - r), (1, -1 - r))]   # chama (a 45°)

def escada():
    return [P((0, 0), (2, 0), (0, 2)), P((1, 1), (3, 1), (2, 0)), P((2, 0), (3, 0), (3, 1)),
            P((1, 1), (0, 2), (0, 3), (1, 2)), P((1, 2), (-1, 4), (1, 4)),
            P((-1, 3), (0, 3), (-1, 4)), P((-2, 3), (-1, 3), (-1, 4), (-2, 4))]

def coelho_deitado():
    A = (r - 1 - h, r - 1 - h)        # alto da cabeça
    z = (A[1]) / 2; Z = (z, z)        # meio do caminho entre o alto da cabeça e o dorso
    return [P((0, 0), (2 * r, 0), (r, r)), P((2 * r, 0), (r, r), (3 * r, r)),
            P((r - 2, r), (r, r), (r - 1, r - 1)),
            P((r - 1, r - 1), (r - 1 - h, r - 1 + h), (-1, r - 1), A),               # cabeça
            P(Z, soma(Z, (r, 0)), soma(Z, (h, -h))),                                    # orelha deitada:
            P(soma(Z, (r, 0)), soma(Z, (r + h, -h)), soma(Z, (h, -h))),                 # dois pequenos
            P(A, soma(A, (1, -1)), soma(A, (1, -2)), soma(A, (0, -1)))]            # orelha em pé

FIGURAS = [
 dict(id='cisne', construir=cisne, cena='agua', traducao='cisne'),
 dict(id='casa', construir=casa, cena='terra', traducao='casa'),
 dict(id='gato', construir=gato, cena='terra', traducao='gato'),
 dict(id='coelho', construir=coelho, cena='terra', traducao='coelho', adaptada='orelha (paralelogramo) girada para 45°'),
 dict(id='bule', construir=bule, cena='selo', traducao='bule'),
 dict(id='homem', construir=homem, cena='selo', traducao='homem com a mão estendida'),
 dict(id='vela', construir=vela, cena='selo', traducao='vela', adaptada='chama (paralelogramo) girada para 45°'),
 dict(id='escada', construir=escada, cena='selo', traducao='degrau'),
 dict(id='coelho-deitado', construir=coelho_deitado, cena='terra', traducao='coelho deitado', adaptada='orelhas assentadas a 45°'),
]
FONTE = 'Desenho de Miguel Conde (dez. 2026)'

# ---------------- Conferência e exportação ----------------
TIPO_AREA = {'G': 2, 'M': 1, 'P': 0.5}
LADOS = {'G': [2, 2, 2 * r], 'M': [r, r, 2], 'P': [1, 1, r], 'Q': [1, 1, 1, 1], 'R': [1, r, 1, r]}
DEF = {'gA': [(0, 0), (4, 0), (2, 2)], 'gB': [(0, 0), (2, 2), (0, 4)], 'm': [(4, 2), (4, 4), (2, 4)],
       'pA': [(4, 0), (4, 2), (3, 1)], 'q': [(2, 2), (3, 1), (4, 2), (3, 3)], 'pB': [(2, 2), (3, 3), (1, 3)],
       'par': [(1, 3), (3, 3), (2, 4), (0, 4)]}
IDS = {'G': ['gA', 'gB'], 'M': ['m'], 'P': ['pA', 'pB'], 'Q': ['q'], 'R': ['par']}

def tipo(v):
    L = [math.dist(v[i], v[(i + 1) % len(v)]) for i in range(len(v))]
    for t, ref in LADOS.items():
        if len(ref) != len(L): continue
        if len(L) == 3 and all(abs(a - b) < 1e-9 for a, b in zip(sorted(L), sorted(ref))): return t
        if len(L) == 4 and all(abs(a - b) < 1e-9 for a, b in zip(L, ref)) or all(abs(a - b) < 1e-9 for a, b in zip(L[1:] + L[:1], ref)):
            ang = abs((v[1][0]-v[0][0])*(v[2][0]-v[1][0]) + (v[1][1]-v[0][1])*(v[2][1]-v[1][1]))
            if t == 'Q' and ang < 1e-9: return 'Q'
            if t == 'R' and ang > 1e-6: return 'R'
    raise AssertionError(f'peça irreconhecível: {v}')

def angulo_ok(v):
    for i in range(len(v)):
        a = math.degrees(math.atan2(v[(i+1) % len(v)][1] - v[i][1], v[(i+1) % len(v)][0] - v[i][0]))
        if abs(a / 45 - round(a / 45)) > 1e-6: return False
    return True

def centroide(v):
    a = cx = cy = 0
    for i in range(len(v)):
        x0, y0 = v[i]; x1, y1 = v[(i + 1) % len(v)]; c = x0 * y1 - x1 * y0; a += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c
    a /= 2; return (cx / (6 * a), cy / (6 * a))

def conferir(pecas):
    tipos = [tipo(v) for v in pecas]
    assert sorted(tipos) == sorted('GGMPPQR'), tipos
    for v in pecas: assert angulo_ok(v), f'ângulo fora de 45°: {v}'
    polis = [set_precision(Polygon(v), 1e-9) for v in pecas]
    for i in range(7):
        for j in range(i + 1, 7):
            assert polis[i].intersection(polis[j]).area < 1e-7, f'peças {i} e {j} se sobrepõem'
    uniao = set_precision(unary_union(polis), 1e-7)
    assert abs(uniao.area - 8) < 1e-6, uniao.area
    return tipos, uniao

def lacos(uniao):
    partes = list(uniao.geoms) if uniao.geom_type == 'MultiPolygon' else [uniao]
    out = []
    for p in partes:
        assert not p.interiors, 'a silhueta tem um buraco fechado'
        c = list(p.exterior.coords)[:-1]
        lim = []
        for i in range(len(c)):          # tira pontos colineares
            p0, p1, p2 = c[i - 1], c[i], c[(i + 1) % len(c)]
            if abs((p1[0]-p0[0])*(p2[1]-p1[1]) - (p1[1]-p0[1])*(p2[0]-p1[0])) > 1e-9: lim.append(p1)
        out.append(lim)
    return out

def posicao(pid, v):
    """rot (múltiplo de 45°) e esp para que a peça pid de DEF, girada em torno do centroide, caia em v"""
    cw = centroide(v); cp = centroide(DEF[pid]); local = [(x - cp[0], y - cp[1]) for x, y in DEF[pid]]
    alvo = sorted((round(x, 5), round(y, 5)) for x, y in v)
    for esp in (1, -1):
        for k in range(8):
            a = math.radians(45 * k); c, s = math.cos(a), math.sin(a)
            w = sorted((round(cw[0] + x * esp * c - y * s, 5), round(cw[1] + x * esp * s + y * c, 5)) for x, y in local)
            if all(abs(p[0] - q[0]) < 1e-4 and abs(p[1] - q[1]) < 1e-4 for p, q in zip(w, alvo)):
                return {'x': cw[0], 'y': cw[1], 'rot': 45 * k, 'esp': esp}
    raise AssertionError(pid)

def contar_na_grade(laços):
    """Se a figura cabe inteira numa das duas grades de figuras.py, conta as soluções (até 40)."""
    if len(laços) != 1: return None
    from figuras import resolver
    for transf in (lambda x, y: (x * r, y * r), lambda x, y: (x - y, x + y)):
        pts = [transf(x, y) for x, y in laços[0]]
        if all(abs(c - round(c)) < 1e-6 for p in pts for c in p):
            alvo = [(round(x), round(y)) for x, y in pts]
            mx = min(p[0] for p in alvo); my = min(p[1] for p in alvo)
            alvo = [(x - mx, y - my) for x, y in alvo]
            try: return resolver(alvo, contar=40)
            except AssertionError: pass
    return None

def exportar(f):
    pecas = f['construir']()
    tipos, uniao = conferir(pecas)
    L = lacos(uniao)
    nsol = contar_na_grade(L)
    # escala da exibição (cateto do triângulo pequeno = √2, como em figuras.py)
    G = lambda p: (p[0] * r, p[1] * r)
    L = [[G(p) for p in l] for l in L]
    xs = [x for l in L for x, y in l]; ys = [y for l in L for x, y in l]; mx, my = min(xs), min(ys)
    ids = {t: list(v) for t, v in IDS.items()}
    sol = {}
    for t, v in zip(tipos, pecas):
        pid = ids[t].pop(0)
        s = posicao(pid, [(G(p)[0] - mx, G(p)[1] - my) for p in v])
        sol[pid] = {k: (round(val, 6) if isinstance(val, float) else val) for k, val in s.items()}
    nv = sum(len(l) for l in L)
    bonus = 0 if (nsol and nsol > 3) else 0.6 if (nsol is None or nsol > 1) else 1.2
    return {'id': f['id'], 'tipo': 'fig', 'cena': f['cena'], 'gaveta': 3, 'nsol': nsol,
            'dif': round(7 + bonus + 0.15 * nv, 2), 'nome': None, 'traducao': f['traducao'], 'fonte': FONTE,
            'contorno': [[[round(x - mx, 6), round(y - my, 6)] for x, y in l] for l in L],
            'solucao': sol, 'larg': round(max(xs) - mx, 6), 'alt': round(max(ys) - my, 6)}

if __name__ == '__main__':
    for f in FIGURAS:
        e = exportar(f)
        print(f"{e['id']:16s} ok  laços={len(e['contorno'])} vértices={sum(map(len, e['contorno']))} soluções={e['nsol']} dif={e['dif']}")
