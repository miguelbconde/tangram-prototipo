"""Gera as folhas das gavetas 1 (2–4 peças) e 2 (5–6 peças): formas convexas na grade,
resolvidas com subconjuntos de peças. Conta as soluções e mede a dificuldade."""
import itertools, json, sys, time
from figuras import resolver, qts, area

D=[(1,0),(1,1),(0,1),(-1,1),(-1,0),(-1,-1),(0,-1),(1,-1)]
def octogonos(K):
    vistos=set(); out=[]
    for ns in itertools.product(range(K+1),repeat=8):
        if sum(ns)==0: continue
        x=sum(n*d[0] for n,d in zip(ns,D)); y=sum(n*d[1] for n,d in zip(ns,D))
        if x or y: continue
        p=(0,0); v=[]
        for n,d in zip(ns,D):
            if n: v.append(p); p=(p[0]+n*d[0],p[1]+n*d[1])
        if len(v)<3: continue
        xs=[a for a,b in v]; ys=[b for a,b in v]
        if max(xs)-min(xs)>7 or max(ys)-min(ys)>7: continue
        v=[(a-min(xs),b-min(ys)) for a,b in v]
        # forma canônica sob as 8 simetrias da grade
        formas=[]
        for k in range(4):
            for f in (1,-1):
                w=[(a*f,b) for a,b in v]
                for _ in range(k): w=[(-b,a) for a,b in w]
                mx=min(a for a,b in w); my=min(b for a,b in w)
                formas.append(tuple(sorted((a-mx,b-my) for a,b in w)))
        c=min(formas)
        if c in vistos: continue
        vistos.add(c); out.append(v)
    return out

def nome(v):
    n=len(v)
    if n==3: return 'triangulo'
    if n==4:
        lados=[(v[(i+1)%4][0]-v[i][0],v[(i+1)%4][1]-v[i][1]) for i in range(4)]
        par1=lados[0][0]*lados[2][1]-lados[0][1]*lados[2][0]==0
        par2=lados[1][0]*lados[3][1]-lados[1][1]*lados[3][0]==0
        reto=all(lados[i][0]*lados[(i+1)%4][0]+lados[i][1]*lados[(i+1)%4][1]==0 for i in range(4))
        comp=[a*a+b*b for a,b in lados]
        if reto and len(set(comp))==1: return 'quadrado'
        if reto: return 'retangulo'
        if par1 and par2: return 'paralelogramo'
        return 'trapezio'
    return {5:'pentagono',6:'hexagono'}.get(n,'poligono')

subconjuntos=[]
for g,m,p,q,r in itertools.product(range(3),range(2),range(3),range(2),range(2)):
    n=g+m+p+q+r
    if 2<=n<=6: subconjuntos.append(({'G':g,'M':m,'P':p,'Q':q,'R':r},n,4*g+2*m+p+2*q+2*r))

t0=time.time()
formas=octogonos(4)
print('formas convexas', len(formas), round(time.time()-t0,1),'s')
res=[]
for v in formas:
    a=area(v)
    for conj,n,ar in subconjuntos:
        if ar!=a: continue
        try: k=resolver(v,conj,contar=40)
        except AssertionError: continue
        if k: res.append({'alvo':v,'pecas':{t:c for t,c in conj.items() if c},'n':n,'nsol':k,'nome':nome(v),'area':a})
print('pares forma/peças com solução', len(res), round(time.time()-t0,1),'s')
json.dump(res,open('/tmp/gavetas_bruto.json','w'))
