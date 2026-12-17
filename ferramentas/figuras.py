"""Gera figuras.js: para cada silhueta (polígono na grade), encontra por busca exata
uma montagem com as sete peças. Só entram figuras com solução encontrada."""
import json, math, sys
from fractions import Fraction

DEF = {'gA':[(0,0),(4,0),(2,2)],'gB':[(0,0),(2,2),(0,4)],'m':[(4,2),(4,4),(2,4)],
       'pA':[(4,0),(4,2),(3,1)],'q':[(2,2),(3,1),(4,2),(3,3)],'pB':[(2,2),(3,3),(1,3)],
       'par':[(1,3),(3,3),(2,4),(0,4)]}
TIPOS = {'G':['gA','gB'],'M':['m'],'P':['pA','pB'],'Q':['q'],'R':['par']}
CANON = {'G':DEF['gA'],'M':DEF['m'],'P':DEF['pA'],'Q':DEF['q'],'R':DEF['par']}

def area(v):
    return abs(sum(v[i][0]*v[(i+1)%len(v)][1]-v[(i+1)%len(v)][0]*v[i][1] for i in range(len(v))))/2
def centroide(v):
    a=cx=cy=0
    for i in range(len(v)):
        x0,y0=v[i]; x1,y1=v[(i+1)%len(v)]; c=x0*y1-x1*y0; a+=c; cx+=(x0+x1)*c; cy+=(y0+y1)*c
    a/=2; return (cx/(6*a), cy/(6*a))
def dentro(p,v):
    x,y=p; d=False; j=len(v)-1
    for i in range(len(v)):
        xi,yi=v[i]; xj,yj=v[j]
        if (yi>y)!=(yj>y) and x < (xj-xi)*(y-yi)/(yj-yi)+xi: d=not d
        j=i
    return d
def qts(poli):
    xs=[p[0] for p in poli]; ys=[p[1] for p in poli]
    s=set()
    for i in range(math.floor(min(xs)),math.ceil(max(xs))):
        for j in range(math.floor(min(ys)),math.ceil(max(ys))):
            for k,(dx,dy) in enumerate([(0.5,0.2),(0.8,0.5),(0.5,0.8),(0.2,0.5)]):
                if dentro((i+dx,j+dy),poli): s.add((i,j,k))
    return s

ROT = [lambda x,y:(x,y), lambda x,y:(-y,x), lambda x,y:(-x,-y), lambda x,y:(y,-x)]  # 0,90,180,270 (y para baixo, sentido do SVG)
def orientacoes(t):
    out=[]; vistos=set()
    for flip in ([1,-1] if t=='R' else [1]):
        for k in range(4):
            v=[ROT[k](x*flip,y) for x,y in CANON[t]]
            mx=min(p[0] for p in v); my=min(p[1] for p in v)
            vn=tuple(sorted((x-mx,y-my) for x,y in v))
            if vn in vistos: continue
            vistos.add(vn); out.append((k,flip,[(x-mx,y-my) for x,y in v],(-mx,-my)))
    return out

TODAS={'G':2,'M':1,'P':2,'Q':1,'R':1}
AREA_Q={'G':16,'M':8,'P':4,'Q':8,'R':8}
def resolver(alvo, conjunto=None, contar=0):
    """conjunto: quantas peças de cada tipo (padrão: as 7). contar>0: devolve o número de soluções (até esse limite)."""
    conjunto=dict(conjunto or TODAS)
    regiao=qts(alvo)
    total=sum(AREA_Q[t]*n for t,n in conjunto.items())
    assert len(regiao)==total, f'área {len(regiao)/4} (precisa {total/4})'
    xs=[p[0] for p in alvo]; ys=[p[1] for p in alvo]
    coloc={t:[] for t in TIPOS}
    for t in TIPOS:
        for k,flip,v,off in orientacoes(t):
            w=max(p[0] for p in v); h=max(p[1] for p in v)
            for dx in range(math.floor(min(xs)),math.ceil(max(xs))-w+1):
                for dy in range(math.floor(min(ys)),math.ceil(max(ys))-h+1):
                    vv=[(x+dx,y+dy) for x,y in v]
                    s=qts(vv)
                    if s<=regiao: coloc[t].append((frozenset(s),k,flip,(off[0]+dx,off[1]+dy)))
    resta={t:conjunto.get(t,0) for t in TIPOS}
    ordem=sorted(regiao)
    sol=[]; achadas=[0]
    def bt(cob):
        if len(cob)==total:
            if contar:
                achadas[0]+=1
                return achadas[0]>=contar
            return True
        alvoq=next(q for q in ordem if q not in cob)
        for t in TIPOS:
            if not resta[t]: continue
            for c in coloc[t]:
                if alvoq in c[0] and not (c[0]&cob):
                    resta[t]-=1; sol.append((t,c))
                    if bt(cob|c[0]): return True
                    resta[t]+=1; sol.pop()
        return False
    r=bt(frozenset())
    if contar: return achadas[0]
    return sol if r else None

def contorno(regiao):
    """arestas de fronteira dos triângulos-quarto, encadeadas e sem pontos colineares"""
    def verts(i,j,k):
        c=(Fraction(2*i+1,2),Fraction(2*j+1,2))
        a=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]
        return [a[k],a[(k+1)%4],c]
    cont={}
    for q in regiao:
        v=verts(*q)
        for a in range(3):
            e=(v[a],v[(a+1)%3]); r=(e[1],e[0])
            if r in cont: del cont[r]
            else: cont[e]=1
    prox={}
    for a,b in cont: prox.setdefault(a,[]).append(b)
    laços=[]; usadas=set()
    for e in list(cont):
        if e in usadas: continue
        laço=[e[0]]; a,b=e; usadas.add(e)
        while b!=laço[0]:
            laço.append(b)
            n=[x for x in prox[b] if (b,x) not in usadas]
            usadas.add((b,n[0])); a,b=b,n[0]
        # remove colineares
        lim=[]
        for i in range(len(laço)):
            p0=laço[i-1]; p1=laço[i]; p2=laço[(i+1)%len(laço)]
            if (p1[0]-p0[0])*(p2[1]-p1[1])-(p1[1]-p0[1])*(p2[0]-p1[0])!=0: lim.append(p1)
        laços.append(lim)
    return laços

def girar45(p,m):
    a=math.radians(45*m); return (p[0]*math.cos(a)-p[1]*math.sin(a), p[0]*math.sin(a)+p[1]*math.cos(a))

def exportar(fig):
    sol=resolver(fig['alvo'], fig.get('pecas'))
    if not sol: return None
    usados={t:list(ids) for t,ids in TIPOS.items()}
    sl={}
    regiao=set()
    for t,(s,k,flip,(tx,ty)) in sol:
        pid=usados[t].pop(0)
        colocados=[ROT[k](x*flip,y) for x,y in CANON[t]]
        colocados=[(x+tx,y+ty) for x,y in colocados]
        cw=centroide(colocados)
        cp=centroide(DEF[pid]); local=[(x-cp[0],y-cp[1]) for x,y in DEF[pid]]
        alvo=sorted((round(x,6),round(y,6)) for x,y in colocados)
        achou=None
        for f2 in (1,-1):
            for k2 in range(4):
                w=sorted((round(ROT[k2](x*f2,y)[0]+cw[0],6),round(ROT[k2](x*f2,y)[1]+cw[1],6)) for x,y in local)
                if w==alvo: achou=(k2,f2); break
            if achou: break
        assert achou, pid
        sl[pid]={'x':cw[0],'y':cw[1],'rot':90*achou[0],'esp':achou[1]}
        regiao|=s
    m=fig.get('girar',0)
    laços=[[girar45((float(x),float(y)),m) for x,y in l] for l in contorno(regiao)]
    for p in sl.values():
        p['x'],p['y']=girar45((p['x'],p['y']),m); p['rot']+=45*m
    xs=[x for l in laços for x,y in l]; ys=[y for l in laços for x,y in l]
    mx,my=min(xs),min(ys)
    laços=[[[round(x-mx,6),round(y-my,6)] for x,y in l] for l in laços]
    for p in sl.values(): p['x']=round(p['x']-mx,6); p['y']=round(p['y']-my,6)
    return {'id':fig['id'],'tipo':fig['tipo'],'cena':fig.get('cena','selo'),'gaveta':fig.get('gaveta',3),
            'nsol':fig.get('nsol'),'dif':fig.get('dif'),'nome':fig.get('nome'),'traducao':fig.get('traducao'),'fonte':fig.get('fonte'),'contorno':laços,
            'solucao':sl,'larg':round(max(xs)-mx,6),'alt':round(max(ys)-my,6)}

if __name__=='__main__':
    from desenhos import FIGURAS
    # gavetas 1 e 2 (geradas por gerar_gavetas.py + curar_gavetas.py), depois a gaveta 3
    sel=json.load(open(__file__.replace('figuras.py','gavetas.json')))
    for x in sel: x['alvo']=[tuple(p) for p in x['alvo']]
    for f in FIGURAS:   # gaveta 3: conta soluções e mede a dificuldade
        f['nsol']=resolver(f['alvo'],contar=40) or 0
        f['dif']=round(7+(1.2 if f['nsol']==1 else 0.6 if f['nsol']<=3 else 0)+0.15*len(f['alvo']),2)
    todas=sorted(sel+list(FIGURAS),key=lambda x:(x.get('gaveta',3),x['dif']))
    saida=[]
    for f in todas:
        try: r=exportar(f)
        except AssertionError as e: print('ERRO', f['id'], e); continue
        print(f['id'], 'OK' if r else 'SEM SOLUÇÃO')
        if r: saida.append(r)
    # figuras montadas fora da grade (desenhos de Miguel): conferidas e exportadas por livres.py
    import livres
    for f in livres.FIGURAS:
        r=livres.exportar(f); print(r['id'],'OK (livre)'); saida.append(r)
    saida.sort(key=lambda x:(x['gaveta'],x['dif']))
    if len(sys.argv)>1:
        open(sys.argv[1],'w').write('// Gerado por ferramentas/figuras.py — não editar à mão.\nconst FIGURAS = '+json.dumps(saida,ensure_ascii=False)+';\n')
