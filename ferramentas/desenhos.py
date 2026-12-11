# Silhuetas desenhadas na grade (y para baixo). Todas originais ou puramente geométricas.
# 'B' = desenhada na grade em que o triângulo pequeno tem catetos 1 (convertida e girada 45° na exibição).
def B(v): return [(x - y, x + y) for x, y in v]

# Figuras tradicionais: transcritas do Qi qiao xin pu (七巧新譜, prefácio de 1813, reimpressão de 1823),
# extraídas com ferramentas/extrair.py, medidas com ferramentas/fidelidade.py (coincidência com o
# escaneamento, 'fidelidade') e conferidas uma a uma com a transcrição sobreposta à página.
TRADICIONAIS = [
 {'id':'qing','tipo':'fig','cena':'selo','alvo':[(2, 0), (0, 2), (0, 6), (2, 4), (4, 6), (4, 2)],'girar':0,
  'nome':'磬','traducao':'pedra sonora (litofone ritual)','fidelidade':0.891,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 18 do PDF'},
 {'id':'dian','tipo':'fig','cena':'selo','alvo':[(5, 0), (4, 1), (5, 2), (2, 5), (0, 5), (3, 8), (3, 6), (6, 3), (7, 4), (8, 3)],'girar':-1,
  'nome':'坫','traducao':'suporte para taças rituais','fidelidade':0.911,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 10 do PDF'},
 {'id':'tongzhong','tipo':'fig','cena':'selo','alvo':[(6, 0), (4, 0), (2, 2), (0, 2), (4, 6), (4, 4), (6, 2)],'girar':-1,
  'nome':'銅鐘','traducao':'sino de bronze','fidelidade':0.923,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 17 do PDF'},
 {'id':'bixi','tipo':'fig','cena':'selo','alvo':[(6, 4), (4, 4), (2, 2), (2, 0), (0, 2), (0, 4), (2, 6), (4, 6)],'girar':-1,
  'nome':'筆洗','traducao':'lavador de pincéis','fidelidade':0.905,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 19 do PDF'},
 {'id':'huaping','tipo':'fig','cena':'selo','alvo':[(4, 0), (0, 0), (1, 1), (1, 3), (0, 4), (1, 5), (0, 6), (4, 6), (3, 5), (4, 4), (3, 3), (3, 1)],'girar':0,
  'nome':'花瓶','traducao':'vaso de flores','fidelidade':0.882,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 20 do PDF'},
 {'id':'dajiping','tipo':'fig','cena':'selo','alvo':[(1, 0), (1, 2), (0, 3), (1, 4), (0, 5), (1, 6), (3, 6), (4, 5), (3, 4), (4, 3), (3, 2), (3, 0)],'girar':0,
  'nome':'大吉瓶','traducao':'vaso da grande fortuna','fidelidade':0.902,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 27 do PDF'},
 {'id':'ding','tipo':'fig','cena':'selo','alvo':[(2, 0), (1, 1), (1, 3), (0, 2), (0, 6), (1, 5), (2, 6), (3, 5), (4, 6), (4, 2), (3, 3), (3, 1)],'girar':0,
  'nome':'鼎','traducao':'caldeirão ritual de bronze','fidelidade':0.876,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 14 do PDF'},
 {'id':'qinnang','tipo':'fig','cena':'selo','alvo':[(2, 0), (0, 2), (0, 8), (1, 9), (2, 8), (2, 2), (3, 1)],'girar':0,
  'nome':'琴囊','traducao':'estojo da cítara qin','fidelidade':0.938,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 15 do PDF'},
 {'id':'boyu','tipo':'fig','cena':'selo','alvo':[(0, 1), (2, 3), (1, 4), (5, 4), (4, 3), (6, 1), (5, 0), (1, 0)],'girar':0,
  'nome':'鉢盂','traducao':'tigela de esmolas dos monges','fidelidade':0.868,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 42 do PDF'},
 {'id':'pantao','tipo':'fig','cena':'selo','alvo':[(3, 0), (0, 3), (0, 5), (1, 6), (3, 6), (4, 5), (4, 3), (3, 2)],'girar':0,
  'nome':'蟠桃','traducao':'pêssego da imortalidade','fidelidade':0.913,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 86 do PDF'},
 {'id':'bijiashan','tipo':'fig','cena':'montanha','alvo':[(6, 4), (4, 4), (5, 3), (5, 1), (3, 1), (2, 2), (2, 0), (0, 2), (4, 6)],'girar':-1,
  'nome':'筆架山','traducao':'suporte de pincéis em forma de montanha','fidelidade':0.927,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 55 do PDF'},
 {'id':'yeduzhou','tipo':'fig','cena':'agua','alvo':[(10, 0), (8, 0), (6, 2), (0, 2), (2, 4), (6, 4)],'girar':0,
  'nome':'野渡舟','traducao':'barco no vau deserto','fidelidade':0.907,'fonte':'Qi qiao xin pu (七巧新譜), reimpr. 1823, archive.org/details/qiqiaoxinpu008800, p. 73 do PDF'},
]

# Formas geométricas com as sete peças (matemática pura)
GEOMETRICAS = [
 {'id':'quadrado','tipo':'geo','alvo':[(0,0),(4,0),(4,4),(0,4)]},
 {'id':'triangulo','tipo':'geo','alvo':[(4,0),(8,4),(0,4)]},
 {'id':'retangulo','tipo':'geo','alvo':[(2,0),(6,4),(4,6),(0,2)],'girar':-1},
 {'id':'paralelogramo','tipo':'geo','alvo':[(0,0),(4,0),(8,4),(4,4)]},
 {'id':'trapezio','tipo':'geo','alvo':[(0,0),(2,0),(6,4),(0,4)]},
 {'id':'hexagono','tipo':'geo','alvo':[(0,2),(2,0),(4,0),(6,2),(4,4),(2,4)]},
]

FIGURAS = GEOMETRICAS + TRADICIONAIS
