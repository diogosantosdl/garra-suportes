// ===== CATÁLOGO DA GARRA =====
// Cada suporte desta lista ganha sozinho: cartão na vitrine, página própria com a apresentação completa,
// lugar no menu, no pedido e no rodapé. As páginas são criadas pelo gera.mjs toda vez que o site é publicado.
// Para incluir um modelo novo, copie um bloco { } inteiro, troque os textos e coloque as fotos junto das outras.
//
// Quando um suporte fica à venda: precisa ter "valor" E "caixa". Faltando um deles, o site mostra "em breve"
// e recolhe o e-mail de quem quer ser avisado.
// Dúvidas que se repetem em alguns modelos. Use só nos que combinam: o próximo pode ter outra base ou outro material.
const MADEIRA = ['A madeira tem proteção?', 'Tem. Ela recebe um selante, que fecha os poros da madeira e ajuda a evitar que ela se degrade com o tempo.'];
const FURAR = ['Precisa furar a parede?', 'Precisa. A base é parafusada, e os parafusos e as buchas vão na caixa. Antes de furar, confira se eles servem para o seu tipo de parede e se não passa cano ou fio no local.'];
const DRYWALL = ['Posso instalar em drywall?', 'Não. O drywall não dá a firmeza que o suporte precisa. Instale só em parede firme, de tijolo, bloco ou concreto.'];
const MAO = ['O suporte é feito à mão?', 'O acabamento é artesanal, feito à mão. As peças de aço que sustentam o peso são feitas em fábrica. Por causa do trabalho manual, o veio e o tom da madeira podem mudar um pouco de um suporte para outro.'];

const PRODUTOS = [
  {
    id: 'dobravel-bike',                    // sem espaço nem acento; não mude depois
    pagina: 'bike',                         // endereço: garrasuportes.com.br/bike
    nome: 'Suporte dobrável para bike',
    curto: 'Para bike',                     // nome no menu
    resumo: 'Dois braços de madeira com selante, proteção de couro e base de aço. Abre, trava, segura a bike e recolhe rente à parede.',
    foto: ['bike-par.jpg', 'Os dois braços do suporte dobrável recolhidos em uma parede escura, com a proteção de couro e a garra gravada'],
    preco: 'R$ 149,90',                     // o que aparece no site
    valor: 149.90,                          // o que é cobrado. Mude junto com o preco
    caixa: { altura: 20, largura: 15, comprimento: 45, peso: 1 }, // em cm e kg, embalado, para o frete
    aviso: '36 cm da base até a ponta. O par aguenta até 15 kg e vai com 2 proteções de couro de reserva.',
    confirma: 'o par do suporte de bike aguenta até 15 kg, não pode ser instalado em drywall e o quadro precisa ter o tubo de cima', // a pessoa aceita antes de pagar
    usa: 'bike',                            // o pedido pergunta o tipo de bike
    conta: ['bike', 'bikes'],               // como contar a quantidade
    abertura: {
      titulo: 'Dia de descanso, a bike vira quadro.',
      texto: 'Dois braços dobráveis de madeira, aço e couro. Abrem, travam, seguram a bicicleta pelo quadro e voltam para rente da parede.',
      foto: 'bike.jpg', alta: 'bike-alta.jpg', // alta: a versão em pé, para celular. Deixe parede clara e vazia no alto, a frase vai ali
      alt: 'Bicicleta de estrada preta com detalhes amarelos pendurada na parede de uma sala pelos dois braços de madeira do suporte Garra'
    },
    cena: 'bike',                           // o modelo em 3D (suporte3d.js)
    passos: [
      ['Recolhido, ele some', 'Sem bike, os dois braços ficam deitados, paralelos à parede. Dá para passar do lado sem esbarrar em nada.'],
      ['Solte o manípulo', 'O parafuso recartilhado em cima da base gira na mão. Nada de caçar chave na gaveta.'],
      ['Abra os braços', 'Cada braço gira no próprio eixo e aponta para a frente. São 36 cm da base até a ponta.'],
      ['Aperte e trave', 'O manípulo desce e prende a ponta de metal do braço dentro da base. Pronto, ele não gira mais.'],
      ['Pendure a bike', 'O tubo de cima do quadro descansa sobre as proteções de couro, longe da madeira e do metal. O par aguenta até 15 kg.']
    ],
    botao3d: ['Tirar a bike', 'Pendurar a bike'],
    peca: {
      titulo: 'Madeira para a sala, aço para o peso, couro para o quadro',
      texto: 'A madeira recebe um selante que ajuda a protegê-la da umidade e do desgaste do tempo.',
        fotos: [
        ['bike-couro.jpg', 'Quadro preto de bicicleta apoiado na proteção de couro, na ponta do braço de madeira', 'Couro onde a bike encosta', 'A proteção de couro colado envolve a madeira. O quadro descansa nela, longe da madeira e do metal. Duas de reserva vão na caixa.', '50% 55%'],
        ['bike-base.jpg', 'Base de aço em U presa na parede, com o manípulo recartilhado e o parafuso do eixo em cima', 'Base de aço em U', 'Abraça a ponta do braço por cima e por baixo. Um parafuso é o eixo, o outro é a trava.'],
        ['bike-fechado.jpg', 'Bicicleta preta no chão, com os dois braços do suporte recolhidos na parede acima dela', 'Saiu para pedalar, ele se recolhe', 'Os braços giram para o lado e ficam rente à parede. Cada um é fixado na altura que você quiser: se o tubo de cima do seu quadro é inclinado, um sobe, o outro desce e a bike fica reta.', '50% 60%', 1.12]
      ]
    },
    video: {
      titulo: 'A peça de verdade, abrindo e travando na mão',
      texto: 'Abre, trava, segura a bike e recolhe. Toque em um momento para ir direto até ele.',
      arquivo: 'video-suporte.mp4', capa: 'video-suporte.jpg', segundos: 22.6,
      momentos: [[0, 'Recolhido, rente à parede'], [2.8, 'Abre e trava o primeiro braço'], [5.7, 'Abre e trava o segundo'], [8.5, 'Recebe a bike'], [12.4, 'A bike fica pendurada'], [17, 'Recolhe de novo']]
    },
    simulador: 'bike',                      // "quantas cabem": bike ou roupas
    duvidas: [
      ['O dobrável serve em qualquer bike?', 'Ele segura a bicicleta pelo tubo de cima do quadro. Se a sua tem quadro rebaixado, sem esse tubo, ou um tubo muito inclinado, mande uma foto junto com o pedido.'],
      ['O que vem na caixa?', 'O par de suportes já montado com as proteções de couro, 2 proteções de reserva e os parafusos e as buchas para fixar na parede.'],
      ['Qual é o tamanho?', 'Cada braço tem 36 cm, da base até a ponta da madeira.'],
      ['E se o couro gastar?', 'Duas proteções de reserva já vão na caixa. Se precisar de mais, o kit com 4 proteções é vendido aqui no site.'],
      ['Quanto peso ele aguenta?', 'O par aguenta até 15 kg. Pese a bike do jeito que vai pendurar, com bagageiro, cadeirinha e acessórios. Bikes elétricas costumam passar desse limite: não pendure a sua sem conferir o peso.'],
      ['Em que altura coloco?', 'Na altura em que você levanta a bike sem esforço. Marque primeiro um braço, apoie a bike, nivele e só então marque o segundo.'],
      DRYWALL, FURAR, MAO, MADEIRA
    ]
  },
  {
    id: 'dobravel-roupas',
    pagina: 'roupas',
    nome: 'Suporte dobrável para roupas',
    curto: 'Para roupas',
    resumo: 'Um braço de madeira com sulcos que deixam cada cabide no seu lugar. Usou, recolhe rente à parede.',
    foto: ['roupas-cabides.jpg', 'Suporte para roupas aberto em uma parede escura, com duas camisas de ciclismo pretas em cabides de arame', '50% 40%'], // o último é a parte da foto que não pode ser cortada
    preco: 'R$ 84,90',
    valor: 84.90,
    caixa: { altura: 5, largura: 15, comprimento: 30, peso: 0.5 }, // uma peça por caixa
    aviso: 'Vem com um braço, de 22 cm da base até a ponta. Serve para cabide de plástico e de arame.',
    confirma: 'o suporte de roupas vem com um braço, é só para roupas em cabides e não pode ser instalado em drywall', // inclua o peso máximo quando testar
    conta: ['suporte', 'suportes'],
    abertura: {
      titulo: 'Use os cabides que você já tem.',
      texto: 'De plástico ou de arame, o gancho encaixa no sulco. Cada um no seu lugar, sem escorregar nem embolar.',
      foto: 'roupas-capa.jpg', alta: 'roupas-capa-alta.jpg', escura: true, // escura: a frase sai em branco
      alt: 'Braço de madeira com sulcos e a garra gravada, com duas camisas de ciclismo pretas em cabides de arame'
    },
    cena: 'roupas',
    passos: [
      ['Recolhido, ele some', 'Sem roupa, o braço fica deitado, paralelo à parede. Dá para passar do lado sem esbarrar em nada.'],
      ['Solte o manípulo', 'O parafuso recartilhado em cima da base gira na mão. Nada de caçar chave na gaveta.'],
      ['Abra o braço', 'Ele gira no próprio eixo e aponta para a frente. São 22 cm da base até a ponta.'],
      ['Aperte e trave', 'O manípulo desce e prende a ponta de metal do braço dentro da base. Pronto, ele não gira mais.'],
      ['Cada cabide no seu lugar', 'O gancho encaixa no sulco e não corre para o lado do vizinho. Vale para o de plástico e para o de arame.'],
      ['Pendure a roupa', 'Um cabide por sulco, e o braço inteiro trabalha. Terminou, é só tirar e recolher.']
    ],
    botao3d: ['Tirar a roupa', 'Pendurar a roupa'],
    peca: {
      titulo: 'Um sulco para cada cabide',
      texto: 'A madeira recebe um selante que ajuda a protegê-la da umidade e do desgaste do tempo.',
      fotos: [
        ['roupas-cabides.jpg', 'Suporte aberto em uma parede escura, com duas camisas de ciclismo pretas em cabides de arame', 'Da lavanderia ao quarto', 'Para a camisa do pedal, a roupa de amanhã ou a que acabou de passar.', '50% 32%'],
        ['roupas-abre.jpg', 'Mão girando o braço de madeira do suporte, preso na base de aço', 'Gira na mão', 'Solte o manípulo, abra o braço e aperte de novo. A base de aço em U prende a ponta por cima e por baixo.'],
        ['roupas-fechado.jpg', 'Suporte para roupas recolhido, rente à parede', 'Terminou, ele se recolhe', 'Sem roupa, o braço volta para rente da parede e quase não ocupa espaço.']
      ]
    },
    video: {
      titulo: 'A mesma trava, abrindo na mão',
      texto: 'O vídeo mostra o suporte de bike. A base, o giro e a trava são iguais neste.',
      arquivo: 'video-suporte.mp4', capa: 'video-suporte.jpg', segundos: 22.6,
      momentos: [[0, 'Recolhido, rente à parede'], [2.8, 'Abre e trava o primeiro braço'], [5.7, 'Abre e trava o segundo'], [8.5, 'Recebe a bike'], [12.4, 'A bike fica pendurada'], [17, 'Recolhe de novo']]
    },
    simulador: 'roupas', sulcos: 7,
    duvidas: [
      ['Qual cabide serve?', 'Os de plástico e os de arame. O gancho encaixa no sulco, e dá para misturar os dois no mesmo braço.'],
      ['O que vem na caixa?', 'Um suporte já montado, mais os parafusos e as buchas para fixar na parede.'],
      ['Quantos cabides cabem?', 'São 7 sulcos em cada braço, um cabide em cada, com roupas finas. Casacos grossos ocupam mais de um lugar.'],
      ['Qual é o tamanho?', 'O braço tem 22 cm, da base até a ponta da madeira.'],
      ['Quanto peso ele aguenta?', 'Ele foi feito para roupas em cabides. Não use para pendurar bicicleta, mochila cheia ou outros objetos pesados, nem se apoie no braço. Se quiser pendurar muitas peças pesadas, como casacos, fale com a gente antes.'],
      ['Em que altura coloco?', 'Alto o bastante para a peça mais comprida não encostar no chão. Pendure a maior que você tem em um cabide, segure na parede e marque a altura do gancho.'],
      DRYWALL, FURAR, MAO, MADEIRA
    ]
  },
  {
    id: 'couro-bike',
    pagina: 'couro',
    acessorio: true,                        // não é suporte: página sem 3D
    nome: 'Kit com 4 proteções de couro',
    curto: 'Proteções de couro',
    resumo: 'Quatro proteções de couro para o suporte dobrável de bike da Garra. Troque quando gastarem.',
    foto: ['couros.jpg', 'Quatro proteções de couro marrom sobre uma base redonda de madeira com a garra gravada', '50% 45%'],
    preco: 'R$ 49,90',
    valor: 49.90,
    caixa: { altura: 5, largura: 12, comprimento: 17, peso: 0.2 }, // estimado: confirme pesando o pacote pronto
    aviso: 'Vem com 4 proteções. Servem só no suporte dobrável para bike da Garra.',
    confirma: 'as proteções de couro servem só no suporte dobrável para bike da Garra',
    vai: 'Vão 4 proteções na embalagem.',
    abertura: {
      titulo: 'Couro novo, quadro sempre protegido.',
      texto: 'Quatro proteções de couro para os braços do suporte de bike. É nelas que o quadro descansa.',
      foto: 'couros-capa.jpg', alta: 'couros-capa-alta.jpg', escura: true,
      alt: 'Quatro proteções de couro marrom sobre uma base redonda de madeira com a garra gravada'
    },
    peca: {
      titulo: 'O couro fica entre o quadro e a madeira',
      texto: 'O suporte de bike já vai com as dele e mais 2 de reserva. Este kit é para quem quer ter outras 4 guardadas.',
      fotos: [
        ['bike-couro.jpg', 'Quadro preto de bicicleta apoiado na proteção de couro, na ponta do braço de madeira', 'Protege onde encosta', 'O tubo de cima da bike descansa no couro, longe da madeira e do metal.', '50% 55%'],
        ['couros.jpg', 'Quatro proteções de couro marrom', 'Colado, sem costura', 'Nenhuma linha para desfiar.', '50% 60%'],
        ['bike-par.jpg', 'Par de braços do suporte de bike recolhidos, cada um com uma proteção de couro', 'Uma em cada braço', 'O par usa duas por vez. Com quatro, dá para trocar o par inteiro duas vezes.']
      ]
    },
    duvidas: [
      ['Serve em outro suporte?', 'Não. Elas são feitas para o suporte dobrável de bike da Garra.'],
      ['Quem compra o suporte precisa deste kit?', 'Não. O suporte já vai com as proteções montadas e mais 2 de reserva na caixa.'],
      ['O couro é costurado?', 'Não, é colado. Não tem linha para desfiar.'],
      ['Quantas vêm?', 'Quatro. Cada braço usa uma, então dá para trocar as duas do par duas vezes.']
    ]
  }
];

// Como é feito: aparece na página inicial e na de cada suporte
const FEITO = {
  titulo: 'De fábrica onde segura, à mão no acabamento',
  partes: [['Sustentação de fábrica', 'As peças de aço que sustentam o peso são feitas em fábrica.'], ['Acabamento artesanal', 'O acabamento é feito à mão. Por isso o veio e o tom da madeira mudam um pouco de um suporte para outro.']]
};

// Dúvidas que valem para qualquer suporte, seja qual for a base ou o material. Aparecem em todas as páginas.
const DUVIDAS = [
  ['Como funciona o frete?', 'O valor depende da sua região. Você fica sabendo do frete e do prazo antes de pagar.'],
  ['E se eu me arrepender da compra?', 'Você pode desistir em até 7 dias depois de receber, sem explicar o motivo, e recebe de volta o que pagou, frete incluído. Basta escrever para suportesgarra@gmail.com.'],
  ['Tem desconto para levar mais de um modelo?', 'Tem o kit bike + roupas, por R$ 224,90. É só colocar um de cada no pedido que o desconto entra sozinho.'],
  ['Posso levar modelos diferentes no mesmo pedido?', 'Pode. Escolha a quantidade de cada um no pedido e o frete é calculado para o pacote todo.']
];

// ===== KITS =====
// O desconto entra sozinho quando o pedido tem todos os modelos do kit, e o servidor cobra o mesmo valor.
// Se mudar o preço aqui, mude também na dúvida sobre desconto, logo acima.
const KITS = [
  {
    id: 'kit-bike-roupas',
    nome: 'Kit bike + roupas',
    texto: 'O par para pendurar a bike e o braço para as roupas do pedal. Um pedido só, um frete só.',
    itens: ['dobravel-bike', 'dobravel-roupas'],
    preco: 'R$ 224,90', valor: 224.90,
    fotos: [['bike.jpg', 'Bicicleta preta pendurada nos dois braços do suporte Garra', '45% 50%'], ['roupas-cabides.jpg', 'Suporte para roupas com duas camisas de ciclismo', '62% 40%']]
  }
];

// ===== GARRA NA SUA PAREDE =====
// Fotos de clientes de verdade, sempre com autorização de quem mandou. Enquanto estiver vazio, a página convida a mandar a primeira.
// Ex.: { foto: 'cliente-ana.jpg', alt: 'Bike pendurada na sala da Ana', nome: 'Ana, São Paulo' }
const CLIENTES = [];

// Cartão "vem mais por aí" no fim da vitrine. Troque para false quando não quiser mais.
const MOSTRAR_EM_BREVE = true;

// WhatsApp da Garra com 55 + DDD + número, só dígitos. Ex.: '5511999990000'
// Vazio: os botões mandam por e-mail. Com número: o WhatsApp vira o botão principal.
const WHATSAPP = '';
const EMAIL_LOJA = 'suportesgarra@gmail.com';
const INSTAGRAM = 'garra_suportes'; // sem o @. Vazio: o Instagram some do site

// De onde os pedidos saem, para calcular o frete
const CEP_ORIGEM = '03257180';

const aVenda = p => p.valor > 0 && !!p.caixa;

// Soma o pedido já com os kits. Recebe [{ id, qtd }] e devolve as linhas cobradas, o total e o desconto.
const somaPedido = lista => {
  const c = v => Math.round(v * 100) / 100, q = {}, linhas = []; let cheio = 0;
  for (const { id, qtd } of lista) q[id] = (q[id] || 0) + qtd;
  for (const p of PRODUTOS) cheio += (q[p.id] || 0) * (p.valor || 0);
  for (const k of KITS) { const n = Math.min(...k.itens.map(i => q[i] || 0)); if (n > 0) { linhas.push({ id: k.id, nome: k.nome, valor: k.valor, qtd: n, kit: true }); for (const i of k.itens) q[i] -= n; } }
  for (const p of PRODUTOS) if (q[p.id] > 0) linhas.push({ id: p.id, nome: p.nome, valor: p.valor, qtd: q[p.id] });
  const total = c(linhas.reduce((s, l) => s + l.valor * l.qtd, 0));
  return { linhas, total, desconto: c(cheio - total) };
};

// usado pelo servidor da loja e pelo gera.mjs
if (typeof module !== 'undefined') module.exports = { PRODUTOS, FEITO, KITS, CLIENTES, INSTAGRAM, somaPedido, DUVIDAS, MOSTRAR_EM_BREVE, WHATSAPP, EMAIL_LOJA, CEP_ORIGEM, aVenda };
