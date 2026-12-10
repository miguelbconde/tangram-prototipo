# Silhuetas desenhadas na grade (y para baixo). Todas originais ou puramente geométricas.
# 'B' = desenhada na grade em que o triângulo pequeno tem catetos 1 (convertida e girada 45° na exibição).
def B(v): return [(x - y, x + y) for x, y in v]

FIGURAS = [
 {'id':'quadrado','tipo':'geo','alvo':[(0,0),(4,0),(4,4),(0,4)]},
 {'id':'casa','tipo':'fig','cena':'terra','alvo':B([(2,0),(4,2),(3,2),(3,4),(1,4),(1,2),(0,2)]),'girar':-1},
 {'id':'barco','tipo':'fig','cena':'agua','alvo':B([(2,0),(4,2),(4,3),(5,3),(4,4),(1,4),(0,3),(2,3)]),'girar':-1},
 {'id':'triangulo','tipo':'geo','alvo':[(4,0),(8,4),(0,4)]},
 {'id':'peixe','tipo':'fig','cena':'agua','alvo':B([(0,1),(1,0),(3,0),(4,-1),(4,3),(3,2),(1,2)]),'girar':-1},
 {'id':'retangulo','tipo':'geo','alvo':[(2,0),(6,4),(4,6),(0,2)],'girar':-1},
 {'id':'tigela','tipo':'fig','cena':'selo','alvo':B([(0,0),(3,0),(3,2),(2,3),(1,3),(0,2)]),'girar':-1},
 {'id':'montanha','tipo':'fig','cena':'montanha','alvo':B([(0,3),(2,1),(3,2),(4,1),(5,2),(6,2),(7,3)]),'girar':-1},
 {'id':'paralelogramo','tipo':'geo','alvo':[(0,0),(4,0),(8,4),(4,4)]},
 {'id':'trapezio','tipo':'geo','alvo':[(0,0),(2,0),(6,4),(0,4)]},
 {'id':'hexagono','tipo':'geo','alvo':[(0,2),(2,0),(4,0),(6,2),(4,4),(2,4)]},
]
