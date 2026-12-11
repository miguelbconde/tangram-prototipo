import json, math
r=json.load(open('/tmp/gavetas_bruto.json'))
def B(v): return [(x - y, x + y) for x, y in v]
def eixo_vs_diag(v):
    ax=dg=0
    for i in range(len(v)):
        dx=v[(i+1)%len(v)][0]-v[i][0]; dy=v[(i+1)%len(v)][1]-v[i][1]
        if dx==0 or dy==0: ax+=abs(dx)+abs(dy)
        else: dg+=abs(dx)*math.sqrt(2)
    return ax,dg
def aspecto(v):
    xs=[a for a,b in v]; ys=[b for a,b in v]
    w=max(xs)-min(xs); h=max(ys)-min(ys); return max(w,h)/max(1e-9,min(w,h))
def nota(x):
    tipos=len(x['pecas']); return (aspecto(x['alvo'])-1)*1.8 + abs(math.log(x['nsol'])-0.7)*0.5 - tipos*0.2
PLANO={1:[(2,'quadrado'),(2,'triangulo'),(2,'paralelogramo'),(3,'quadrado'),(3,'triangulo'),(3,'retangulo'),(3,'trapezio'),(3,'paralelogramo'),(4,'quadrado'),(4,'retangulo'),(4,'triangulo'),(4,'hexagono'),(4,'pentagono')],
       2:[(5,'quadrado'),(5,'triangulo'),(5,'trapezio'),(5,'hexagono'),(5,'pentagono'),(6,'retangulo'),(6,'paralelogramo'),(6,'trapezio'),(6,'hexagono'),(6,'pentagono')]}
sel=[]
for gav,lista in PLANO.items():
    for n,nm in lista:
        c=[x for x in r if x['n']==n and x['nome']==nm]
        if not c: print('faltou',n,nm); continue
        x=min(c,key=nota)
        ax,dg=eixo_vs_diag(x['alvo'])
        dif=n + (1.2 if x['nsol']==1 else 0.6 if x['nsol']<=3 else 0) + 0.15*len(x['alvo'])
        sel.append({'id':f'g{gav}-{nm}-{n}','tipo':'geo','gaveta':gav,'alvo':x['alvo'],'pecas':x['pecas'],
                    'girar':(-1 if dg>ax else 0),'nsol':x['nsol'],'dif':round(dif,2)})
# figurativas pequenas, desenhadas à mão (grade B)
sel.append({'id':'g1-casinha-3','tipo':'fig','cena':'terra','gaveta':1,'alvo':B([(0,1),(1,0),(2,1),(2,3),(0,3)]),'pecas':{'G':2,'M':1},'girar':-1})
sel.append({'id':'g1-barquinho-4','tipo':'fig','cena':'agua','gaveta':1,'alvo':B([(1,0),(3,2),(2,3),(1,3),(0,2),(1,2)]),'pecas':{'G':1,'P':2,'Q':1},'girar':-1})
from figuras import resolver
for x in sel:
    if x.get('nsol') is None:
        x['nsol']=resolver(x['alvo'],x['pecas'],contar=40); n=sum(x['pecas'].values())
        x['dif']=round(n+(1.2 if x['nsol']==1 else 0.6 if x['nsol']<=3 else 0)+0.15*len(x['alvo']),2)
json.dump(sel,open('gavetas.json','w'),indent=0)
print(len(sel))
