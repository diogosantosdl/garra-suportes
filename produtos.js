// ===== CATÁLOGO DA GARRA =====
// Para incluir um suporte novo: copie o MODELO do fim deste arquivo para dentro da lista,
// preencha e coloque as fotos junto das outras. Vitrine, detalhes, pedido e rodapé se atualizam sozinhos.
const PRODUTOS = [
  {
    id: 'dobravel-bike',                    // sem espaço nem acento; não mude depois
    nome: 'Suporte dobrável para bike',
    resumo: 'Dois braços de madeira com selante, faixa de couro e base de aço. Abre, trava, segura a bike e recolhe rente à parede.',
    fotos: [['par.jpg', 'Os dois braços do suporte dobrável recolhidos, paralelos à parede']],
    preco: 'R$ 99,90',                      // o que aparece no site. Vazio: não mostra preço
    valor: 99.90,                           // o que é cobrado. Mude junto com o preco
    caixa: { altura: 20, largura: 15, comprimento: 45, peso: 1 }, // em cm e kg, embalado, para o frete
    aviso: 'O par aguenta até 15 kg. Frete por região, informado antes do pagamento.',
    destaque: true,                         // cartão maior na vitrine
    historia: '#como',                      // tem apresentação própria na página
    usa: 'bike',                            // o pedido pergunta o tipo de bike
    conta: ['bike', 'bikes']                // como contar a quantidade
  }
];

// Cartão "vem mais por aí" no fim da vitrine. Troque para false quando não quiser mais.
const MOSTRAR_EM_BREVE = true;

// De onde os pedidos saem, para calcular o frete
const CEP_ORIGEM = '03257180';
const EMAIL_LOJA = 'suportesgarra@gmail.com';

/* MODELO (copie de { até }, com a vírgula)
  {
    id: 'nome-curto',
    nome: 'Nome do suporte',
    resumo: 'Uma ou duas frases: o que é e para que serve.',
    fotos: [['foto1.jpg', 'O que aparece na foto'], ['foto2.jpg', 'O que aparece na foto']],
    preco: 'R$ 00,00',
    valor: 0,
    caixa: { altura: 0, largura: 0, comprimento: 0, peso: 0 },
    aviso: 'Peso máximo e frete, em uma linha.',
    pontos: [['Título curto', 'Explicação em uma frase.'], ['Outro ponto', 'Explicação.']],
    medidas: [['Material', 'Aço'], ['Largura', '00 cm'], ['Peso máximo', '00 kg']],
    conta: ['unidade', 'unidades']
  },
*/

// usado pelo servidor da loja
if (typeof module !== 'undefined') module.exports = { PRODUTOS, CEP_ORIGEM, EMAIL_LOJA };
