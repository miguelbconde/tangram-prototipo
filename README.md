# Tangram · protótipo de manipulação

Protótipo da coleção **TangramApps**: uma única tela com as sete peças do tangram e a silhueta do quadrado tradicional. Serve para testar no celular e no tablet o gesto de pegar, girar, virar e encaixar. Os gestos que funcionarem aqui serão a base de todos os apps 2D da coleção.

## Gestos
- **Arrastar** com um dedo (a peça sobe um pouco acima do dedo).
- **Girar 45°** com um toque curto, ou **torcer com dois dedos** (a peça assenta no múltiplo de 45° mais próximo).
- **Virar o paralelogramo** pelo pequeno botão que aparece quando ele está selecionado.
- **Desfazer** e **recomeçar** na barra de cima.
- **Bancada de testes** (ícone de controles): liga e desliga cada gesto, muda a força do ímã, o tamanho das peças, o som e as linhas da solução.

## Como publicar
O site é estático e não tem etapa de compilação. O Cloudflare Pages publica automaticamente a partir da ramificação `main` deste repositório, com diretório de saída `/`. Ao mudar qualquer arquivo, aumente a versão em `sw.js` para que os aparelhos recebam a versão nova.

## Recursos
- Todo o código, os desenhos e os ícones são originais.
- Os sons são sintetizados por código (Web Audio): não há arquivos de som de terceiros. Há dois timbres: "madeira" e "qin" (encaixe inspirado no muyu, o peixe de madeira; figura completa inspirada no harmônico do guqin).
- A fonte é a do sistema: nenhuma fonte externa.
- O tangram tradicional (as sete peças e o quadrado) é de domínio público.

## Direitos
© 2026 miguelbconde. Todos os direitos reservados. O código está visível durante o desenvolvimento, mas não é de uso livre.
