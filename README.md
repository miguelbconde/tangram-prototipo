# Tangram · protótipo

Protótipo da coleção **TangramApps**: uma única tela com as sete peças do tangram e a silhueta do quadrado tradicional. Serve para testar no celular e no tablet o gesto de pegar, girar, virar e encaixar. Os gestos que funcionarem aqui serão a base de todos os apps 2D da coleção.

## Gestos
- **Arrastar** com um dedo (a peça sobe um pouco acima do dedo).
- **Girar 45°** com um toque curto, ou **torcer com dois dedos** (a peça assenta no múltiplo de 45° mais próximo).
- **Virar o paralelogramo** pelo pequeno botão que aparece quando ele está selecionado.
- **Desfazer** e **recomeçar** na barra de cima.
- **Bancada de testes** (ícone de controles): liga e desliga cada gesto, muda a força do ímã, o tamanho das peças, o som e as linhas da solução. As linhas da solução não ficam salvas: voltam desligadas a cada abertura (v13).

## Gavetas, folhas e pinturas
- As figuras ficam num gaveteiro (ícone no alto), em três gavetas sem texto. No puxador de cada uma aparecem as peças que ela usa:
  - gaveta 1: 3 peças (12 folhas);
  - gaveta 2: 5 peças (12 folhas);
  - gaveta 3: as 7 peças (27 folhas).
- Na mesa ficam só as peças da folha escolhida. A escolha é livre, e dentro de cada gaveta as folhas seguem uma medida de dificuldade: número de peças, número de soluções e complexidade do contorno.
- As folhas das gavetas 1 e 2 são formas convexas geradas por `ferramentas/gerar_gavetas.py` e escolhidas por `ferramentas/curar_gavetas.py` (resultado em `ferramentas/gavetas.json`). Há também duas figuras desenhadas à mão: casinha (3 peças) e barco (5 peças).
- A gaveta 3 traz 6 formas geométricas e 12 figuras tradicionais transcritas do álbum chinês *Qi qiao xin pu* (七巧新譜; prefácio de 1813, reimpressão de 1823; domínio público; escaneamento do Internet Archive, archive.org/details/qiqiaoxinpu008800). A extração usa `ferramentas/extrair.py`, a fidelidade ao original é medida por `ferramentas/fidelidade.py`, e cada figura foi conferida contra a página. Nome chinês, tradução e página de origem estão em `ferramentas/desenhos.py`. O programa `ferramentas/figuras.py` encontra por busca exata a montagem de cada folha, conta as soluções e gera `figuras.js`. Só entram folhas com solução encontrada.
- A gaveta 3 traz ainda nove figuras desenhadas por Miguel Conde (dez. 2026): cisne, casa, gato, coelho, coelho deitado, bule, homem com a mão estendida, vela e degrau. Nelas as peças ficam em ângulos de 45°, mas fora da grade única de `figuras.py` (como nos tangrams de cartão). Cada peça é dada pela posição exata em `ferramentas/livres.py`, que confere o tipo de cada peça, a ausência de sobreposição e a área total, calcula o contorno e, quando a figura cabe na grade, conta as soluções. No coelho, no coelho deitado e na vela, uma peça que no desenho original estava inclinada fora dos 45° foi assentada no ângulo mais próximo, porque as peças giram de 45° em 45°.
- Ao completar uma figura, ela se consolida, fica um instante e se desfaz como fumaça, dando lugar a uma paisagem a tinta gerada por código (`pintura.js`). A figura aparece desenhada na cena e gravada num selo vermelho. Um toque leva à próxima folha da mesma gaveta.

## Como publicar
O site é estático e não tem etapa de compilação. O Cloudflare Pages publica automaticamente a partir da ramificação `main` deste repositório, com diretório de saída `/`. Ao mudar qualquer arquivo, aumente a versão em `sw.js` para que os aparelhos recebam a versão nova.

## Recursos
- Todo o código, os desenhos e os ícones são originais.
- Os sons são sintetizados por código (Web Audio): não há arquivos de som de terceiros. Há dois timbres para o encaixe: "madeira" e "qin" (inspirado no muyu, o peixe de madeira). A figura completa não tem som.
- A fonte é a do sistema: nenhuma fonte externa.
- O tangram tradicional (as sete peças e o quadrado) é de domínio público. As silhuetas figurativas são originais (as nove figuras de Miguel, desenhos dele); as geométricas são formas matemáticas.
- As pinturas são geradas por código, no espírito da pintura de paisagem chinesa, sem reproduzir obras existentes.

## Direitos
© 2026 miguelbconde. Todos os direitos reservados. O código está visível durante o desenvolvimento, mas não é de uso livre.
