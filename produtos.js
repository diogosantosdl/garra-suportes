// ===== CATÁLOGO DA GARRA =====
// Para incluir um suporte novo: copie o MODELO do fim deste arquivo para dentro da lista,
// preencha e coloque as fotos junto das outras. Vitrine, detalhes, pedido e rodapé se atualizam sozinhos.
const PRODUTOS = [
  {
    id: 'dobravel-bike',                    // sem espaço nem acento; não mude depois
    nome: 'Suporte dobrável para bike',
    resumo: 'Dois braços de madeira com faixa de couro e base de aço. Abre, trava, segura a bike e recolhe rente à parede.',
    fotos: [['par.jpg', 'Os dois braços do suporte dobrável recolhidos, paralelos à parede']],
    preco: 'R$ 100,00',                     // vazio: o site não mostra preço
    aviso: 'Aguenta até 15 kg. Frete por região, informado antes do pagamento.',
    destaque: true,                         // cartão maior na vitrine
    historia: '#como',                      // tem apresentação própria na página
    usa: 'bike',                            // o pedido pergunta o tipo de bike
    conta: ['bike', 'bikes']                // como contar a quantidade
  }
];

// Cartão "vem mais por aí" no fim da vitrine. Troque para false quando não quiser mais.
const MOSTRAR_EM_BREVE = true;

/* MODELO (copie de { até }, com a vírgula)
  {
    id: 'nome-curto',
    nome: 'Nome do suporte',
    resumo: 'Uma ou duas frases: o que é e para que serve.',
    fotos: [['foto1.jpg', 'O que aparece na foto'], ['foto2.jpg', 'O que aparece na foto']],
    preco: '',
    aviso: 'Peso máximo e frete, em uma linha.',
    pontos: [['Título curto', 'Explicação em uma frase.'], ['Outro ponto', 'Explicação.']],
    medidas: [['Material', 'Aço'], ['Largura', '00 cm'], ['Peso máximo', '00 kg']],
    conta: ['unidade', 'unidades']
  },
*/
