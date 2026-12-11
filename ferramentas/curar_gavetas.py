"""Escolhe as folhas das gavetas 1 (3 peças) e 2 (5 peças) a partir de /tmp/gavetas_bruto.json
(gerado por gerar_gavetas.py). Grava gavetas.json."""
import json, math
from figuras import resolver
r=json.load(open('/tmp/gavetas_bruto.json'))
def B(v): return [(x - y, x + y) for x, y in v]
def eixo_vs_diag(v):
    ax=dg=0
    for i in range(len(v)):
        dx=v[(i+1)%len(v)][0]-v[i][0]; dy=v[(i+1)%len(v)][1]-v[i][1]
        if dx==0 or dy==0: ax+=abs(dx)+abs(dy)
        else: dg+=abs(dx)*math.sqrt(2)
    return ax,dg
def girar(v):
    ax,dg=eixo_vs_diag(v); return -1 if dg>ax else 0
def aspecto(v,g):
    if g: v=[((x+y)/math.sqrt(2),(y-x)/math.sqrt(2)) for x,y in v]
    xs=[a for a,b in v]; ys=[b for a,b in v]
    w=max(xs)-min(xs); h=max(ys)-min(ys); return max(w,h)/max(1e-9,min(w,h))
def nota(x):
    return (aspecto(x['alvo'],girar(x['alvo']))-1)*1.5 + abs(math.log(x['nsol'])-0.7)*0.5 - len(x['pecas'])*0.2
PLANO={1:(3,{'quadrado':1,'triangulo':2,'retangulo':2,'paralelogramo':2,'trapezio':2,'pentagono':2}),
       2:(5,{'quadrado':1,'triangulo':1,'retangulo':2,'paralelogramo':1,'trapezio':2,'pentagono':2,'hexagono':2})}
sel=[]
for gav,(n,tipos) in PLANO.items():
    for nm,k in tipos.items():
        c=[x for x in r if x['n']==n and x['nome']==nm and aspecto(x['alvo'],girar(x['alvo']))<=3.01]
        c.sort(key=nota)
        for j,x in enumerate(c[:k]):
            sel.append({'id':f'g{gav}-{nm}-{j+1}','tipo':'geo','gaveta':gav,'alvo':x['alvo'],'pecas':x['pecas'],
                        'girar':girar(x['alvo']),'nsol':x['nsol']})
# figurativas desenhadas à mão (grade B)
sel.append({'id':'g1-casinha','tipo':'fig','cena':'terra','gaveta':1,'alvo':B([(0,1),(1,0),(2,1),(2,3),(0,3)]),'pecas':{'G':2,'M':1},'girar':-1})
sel.append({'id':'g2-barco','tipo':'fig','cena':'agua','gaveta':2,'alvo':B([(1,0),(3,2),(2,3),(1,3),(0,2),(1,2),(0,1)]),'pecas':{'G':1,'M':1,'P':2,'Q':1},'girar':-1})
for x in sel:
    if x.get('nsol') is None: x['nsol']=resolver(x['alvo'],x['pecas'],contar=40)
    n=sum(x['pecas'].values())
    x['dif']=round(n+(1.2 if x['nsol']==1 else 0.6 if x['nsol']<=3 else 0)+0.15*len(x['alvo']),2)
json.dump(sel,open('gavetas.json','w'),indent=0)
import collections; print(collections.Counter(x['gaveta'] for x in sel))
