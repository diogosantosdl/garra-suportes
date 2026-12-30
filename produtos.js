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
const DRYWALL = ['Posso instalar em drywall?', 'Só com a fixação certa: direto no montante metálico, em um reforço de madeira por dentro ou com bucha própria para drywall com carga. Na dúvida, chame um instalador.'];

const PRODUTOS = [
  {
    id: 'dobravel-bike',                    // sem espaço nem acento; não mude depois
    pagina: 'bike',                         // endereço: garrasuportes.com.br/bike
    nome: 'Suporte dobrável para bike',
    curto: 'Para bike',                     // nome no menu
    resumo: 'Dois braços de madeira com selante, faixa de couro e base de aço. Abre, trava, segura a bike e recolhe rente à parede.',
    foto: ['par.jpg', 'Os dois braços do suporte dobrável recolhidos, paralelos à parede'],
    preco: 'R$ 99,90',                      // o que aparece no site
    valor: 99.90,                           // o que é cobrado. Mude junto com o preco
    caixa: { altura: 20, largura: 15, comprimento: 45, peso: 1 }, // em cm e kg, embalado, para o frete
    aviso: 'O par aguenta até 15 kg.',
    confirma: 'o par do suporte de bike aguenta até 15 kg e o quadro precisa ter o tubo de cima', // a pessoa aceita antes de pagar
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
      ['Abra os braços', 'Cada braço gira no próprio eixo e aponta para a frente, até ficar reto em relação à parede.'],
      ['Aperte e trave', 'O manípulo desce e prende a ponta de metal do braço dentro da base. Pronto, ele não gira mais.'],
      ['Pendure a bike', 'O tubo de cima do quadro descansa sobre as faixas de couro, longe da madeira e do metal. O par aguenta até 15 kg.']
    ],
    botao3d: ['Tirar a bike', 'Pendurar a bike'],
    peca: {
      titulo: 'Madeira para a sala, aço para o peso, couro para o quadro',
      texto: 'A madeira recebe um selante que ajuda a protegê-la da umidade e do desgaste do tempo.',
      fotos: [
        ['trava.jpg', 'Base de aço em U presa na parede, com o manípulo recartilhado e o parafuso do eixo em cima', 'Base de aço em U', 'Abraça a ponta do braço por cima e por baixo. Um parafuso é o eixo, o outro é a trava.'],
        ['ponta.jpg', 'Ponta do braço de madeira com a faixa de couro marrom', 'Couro onde a bike encosta', 'A faixa marrom é de couro, embutida na madeira. O quadro descansa nela, e o ressalto da ponta ajuda a bike a não escorregar para fora.'],
        ['par.jpg', 'Par de suportes recolhidos em uma parede clara, em alturas diferentes', 'Dois braços independentes', 'Cada um é fixado na altura que você quiser. Se o tubo de cima do seu quadro é inclinado, um braço sobe, o outro desce e a bike fica reta.']
      ]
    },
    video: {
      titulo: 'A peça de verdade, abrindo e travando na mão',
      texto: 'Toque em um momento para ir direto até ele.',
      arquivo: 'video.mp4', capa: 'video.jpg', segundos: 22.7,
      momentos: [[0, 'Solta o manípulo'], [2.4, 'O braço gira e encosta na parede'], [6, 'Aberto, o manípulo desce e trava'], [20.3, 'Solta de novo e recolhe']]
    },
    simulador: 'bike',                      // "quantas cabem": bike ou roupas
    duvidas: [
      ['O dobrável serve em qualquer bike?', 'Ele segura a bicicleta pelo tubo de cima do quadro. Se a sua tem quadro rebaixado, sem esse tubo, ou um tubo muito inclinado, mande uma foto junto com o pedido.'],
      ['O que vem na caixa?', 'O par de suportes já montado, mais os parafusos e as buchas para fixar na parede.'],
      ['Quanto peso ele aguenta?', 'O par aguenta até 15 kg. Pese a bike do jeito que vai pendurar, com bagageiro, cadeirinha e acessórios. Bikes elétricas costumam passar desse limite: não pendure a sua sem conferir o peso.'],
      ['Em que altura coloco?', 'Na altura em que você levanta a bike sem esforço. Marque primeiro um braço, apoie a bike, nivele e só então marque o segundo.'],
      MADEIRA, FURAR, DRYWALL
    ]
  },
  {
    id: 'dobravel-roupas',
    pagina: 'roupas',
    nome: 'Suporte dobrável para roupas',
    curto: 'Para roupas',
    resumo: 'Um braço de madeira com sulcos e furos que deixam cada cabide no seu lugar. Usou, recolhe rente à parede.',
    foto: ['roupas-sala.jpg', 'Suporte para roupas aberto na parede de uma lavanderia, com duas camisas de ciclismo, uma laranja e uma preta, em cabides pretos', '50% 14%'], // o último é a parte da foto que não pode ser cortada
    preco: 'R$ 84,90',
    valor: 84.90,
    caixa: { altura: 5, largura: 15, comprimento: 30, peso: 0.5 }, // uma peça por caixa
    aviso: 'Vem com um braço. Serve para cabide de plástico e de arame.',
    confirma: 'o suporte de roupas vem com um braço e é só para roupas em cabides', // inclua o peso máximo quando testar
    conta: ['suporte', 'suportes'],
    abertura: {
      titulo: 'Use os cabides que você já tem.',
      texto: 'Os de plástico ficam nos sulcos. Os de arame vão nos sulcos ou nos furos. Cada um no seu lugar, sem escorregar nem embolar.',
      foto: 'roupas.jpg', alta: 'roupas-alta.jpg',
      alt: 'Braço de madeira com sulcos, furos e a garra gravada, com duas camisas de ciclismo penduradas em cabides pretos'
    },
    cena: 'roupas',
    passos: [
      ['Recolhido, ele some', 'Sem roupa, o braço fica deitado, paralelo à parede. Dá para passar do lado sem esbarrar em nada.'],
      ['Solte o manípulo', 'O parafuso recartilhado em cima da base gira na mão. Nada de caçar chave na gaveta.'],
      ['Abra o braço', 'Ele gira no próprio eixo e aponta para a frente, até ficar reto em relação à parede.'],
      ['Aperte e trave', 'O manípulo desce e prende a ponta de metal do braço dentro da base. Pronto, ele não gira mais.'],
      ['Cada cabide no seu lugar', 'O de plástico encaixa no sulco. O de arame também, ou entra pela ponta no furo de cima.'],
      ['Pendure a roupa', 'Misture os dois tipos e aproveite o braço inteiro. Terminou, é só tirar e recolher.']
    ],
    botao3d: ['Tirar a roupa', 'Pendurar a roupa'],
    peca: {
      titulo: 'Sulco para o plástico, furo para o arame',
      texto: 'A madeira recebe um selante que ajuda a protegê-la da umidade e do desgaste do tempo.',
      fotos: [
        ['roupas-sulcos.jpg', 'Dois cabides pretos com camisas de ciclismo encaixados nos sulcos do braço de madeira, ao lado dos furos', 'Sulcos e furos', 'O gancho encaixa no sulco e não corre para o lado do vizinho. Entre um sulco e outro, o furo recebe a ponta do cabide de arame.'],
        ['roupas-base.jpg', 'Base de aço em U presa na parede, com o manípulo recartilhado em cima', 'Base de aço em U', 'Abraça a ponta do braço por cima e por baixo. Um parafuso é o eixo, o outro é a trava.'],
        ['roupas-sala.jpg', 'Suporte aberto na parede de uma lavanderia, com duas camisas de ciclismo penduradas', 'Da lavanderia ao quarto', 'Para a camisa do pedal, a roupa de amanhã ou a que acabou de passar. Fora de uso, o braço volta para a parede.', '50% 14%']
      ]
    },
    video: {
      titulo: 'A mesma trava, abrindo na mão',
      texto: 'O vídeo mostra o suporte de bike. A base, o giro e a trava são iguais neste.',
      arquivo: 'video.mp4', capa: 'video.jpg', segundos: 22.7,
      momentos: [[0, 'Solta o manípulo'], [2.4, 'O braço gira e encosta na parede'], [6, 'Aberto, o manípulo desce e trava'], [20.3, 'Solta de novo e recolhe']]
    },
    simulador: 'roupas', sulcos: 6, furos: 4,
    duvidas: [
      ['Qual cabide serve?', 'Os de plástico encaixam nos sulcos. Os de arame servem nos sulcos e nos furos. Dá para misturar os dois no mesmo braço.'],
      ['O que vem na caixa?', 'Um suporte já montado, mais os parafusos e as buchas para fixar na parede.'],
      ['Quantos cabides cabem?', 'São 6 sulcos e 4 furos em cada braço: até 6 cabides de plástico, ou até 10 se você usar os de arame também. Casacos grossos ocupam mais espaço.'],
      ['Quanto peso ele aguenta?', 'Ele foi feito para roupas em cabides. Não use para pendurar bicicleta, mochila cheia ou outros objetos pesados, nem se apoie no braço. Se quiser pendurar muitas peças pesadas, como casacos, fale com a gente antes.'],
      ['Em que altura coloco?', 'Alto o bastante para a peça mais comprida não encostar no chão. Pendure a maior que você tem em um cabide, segure na parede e marque a altura do gancho.'],
      MADEIRA, FURAR, DRYWALL
    ]
  }
];

// Dúvidas que valem para qualquer suporte, seja qual for a base ou o material. Aparecem em todas as páginas.
const DUVIDAS = [
  ['Como funciona o frete?', 'O valor depende da sua região. Você fica sabendo do frete e do prazo antes de pagar.'],
  ['E se eu me arrepender da compra?', 'Você pode desistir em até 7 dias depois de receber, sem explicar o motivo, e recebe de volta o que pagou, frete incluído. Basta escrever para suportesgarra@gmail.com.'],
  ['Tem desconto para levar mais de um modelo?', 'Tem o kit bike + roupas, por R$ 174,90. É só colocar um de cada no pedido que o desconto entra sozinho.'],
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
    preco: 'R$ 174,90', valor: 174.90,
    fotos: [['bike.jpg', 'Bicicleta preta pendurada nos dois braços do suporte Garra', '45% 50%'], ['roupas-sala.jpg', 'Suporte para roupas com duas camisas de ciclismo', '50% 14%']]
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
if (typeof module !== 'undefined') module.exports = { PRODUTOS, KITS, CLIENTES, INSTAGRAM, somaPedido, DUVIDAS, MOSTRAR_EM_BREVE, WHATSAPP, EMAIL_LOJA, CEP_ORIGEM, aVenda };
