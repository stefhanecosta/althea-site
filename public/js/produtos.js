/* =========================================================
   ALTHÉA — CONFIGURAÇÕES E CATÁLOGO
   ========================================================= */

const CONFIG = {
  storeName: "ALTHÉA",

  // WhatsApp: apenas números, com 55 (Brasil) + DDD + número.
  whatsapp: "5598985331272",
  whatsappDisplay: "(98) 9 8533-1272",

  instagram: "https://www.instagram.com/altheaderm",
  instagramUsername: "@altheaderm",

  city: "São Luís – MA",


  topBarText: "Frete grátis em compras acima de R$ 100",


  heroVideo: "video/hero.mp4",
  heroImage: "img/produtos/kit-facial.webp",
  heroImageAlt: "Protetor Solar e Melasma Control Sérum da Althéa",
  installments: { active: true, count: 3 },

  // Mensagem enviada no WhatsApp ao finalizar o pedido.
  openingMessage: "Olá! Gostaria de fazer um pedido na ALTHÉA.",
  closingMessage:
    "Gostaria de confirmar a disponibilidade dos produtos, as condições de entrega e as formas de pagamento.",

  // Mensagem do botão "Fale conosco pelo WhatsApp".
  contactMessage: "Olá! Vim pelo site da ALTHÉA e gostaria de tirar uma dúvida.",
};

/* ---------------------------------------------------------
   CATEGORIES
   --------------------------------------------------------- */
const CATEGORIES = [
  { id: "facial-care", name: "Cuidados faciais", image: "img/categorias/cuidados-faciais.webp" },
  { id: "weight-management", name: "Controle de peso", image: "img/categorias/controle-de-peso.webp" },
  { id: "immunity", name: "Imunidade", image: "img/categorias/imunidade.webp" },
  { id: "hair-care", name: "Cuidados capilares", image: "img/categorias/cuidados-capilares.webp" },
  { id: "sleep", name: "Sono e relaxamento", image: "img/categorias/sono-e-relaxamento.png" },
];

/* ---------------------------------------------------------
   PRODUCTS
   --------------------------------------------------------- */
const PRODUCTS = [
  {
    id: "melasma-control-serum",
    name: "Melasma Control Sérum",
    category: "facial-care",
    price: 91.00,
    badge: "Novo",
    contents: "30 ml",
    image: "img/produtos/melasma-control-serum.webp",
    shortDescription: "Sérum facial que auxilia na uniformização do tom da pele e na redução da aparência de manchas.",
    description:
      "Sérum facial manipulado com Niacinamida, Ácido Mandélico, Alfa-Arbutin, Ácido Tranexâmico e Alfa-Bisabolol. Fórmula de uso tópico para integrar a rotina de cuidados com a pele e com a aparência de manchas.",
  },

  {
    id: "protetor-solar",
    name: "Protetor Solar",
    category: "facial-care",
    price: 70.00,
    badge: "Novo",
    contents: "70 g",
    image: "img/produtos/protetor-solar.webp",
    shortDescription: "Proteção solar para o cuidado diário da pele, ajudando a prevenir os danos causados pelos raios UV.",
    description:
      "Protetor solar de uso tópico para complementar os cuidados diários com a pele e a proteção contra a exposição solar.",
  },

  {
    id: "imuno-plus",
    name: "Imuno Plus",
    category: "immunity",
    price: 75.00,
    badge: "Novo",
    contents: "30 cápsulas",
    image: "img/produtos/imuno-plus.webp",
    shortDescription: "Combinação de vitaminas e minerais para complementar sua rotina de cuidados.",
    description:
      "Fórmula manipulada com combinação de vitaminas e minerais, incluindo vitaminas A, C, D3, E, complexo B, ferro, zinco, magnésio e outros micronutrientes. Uma opção para complementar a ingestão de nutrientes no dia a dia.",
  },
  {
    id: "mix-cabelos-fortes",
    name: "Mix Cabelos Fortes",
    category: "hair-care",
    price: 49.90,
    badge: "Novo",
    contents: "30 cápsulas",
    image: "img/produtos/mix-cabelos-fortes.webp",
    shortDescription: "Suplemento com vitaminas, minerais e ativos que auxiliam na manutenção da saúde capilar.",
    description:
      "Fórmula manipulada composta por Saw Palmetto, Biotina, Metionina, Pantotenato de Cálcio, Piridoxina, Siliciumax, Zinco e Selênio. Desenvolvida para suplementação de nutrientes relacionados à manutenção dos cabelos.",
  },

  {
    id: "sono-tranquilo",
    name: "Sono Tranquilo",
    category: "sleep",
    price: 49.90,
    badge: "Novo",
    contents: "30 cápsulas",
    image: "img/produtos/sono-tranquilo.webp",
    shortDescription: "Fórmula com ativos que auxiliam no relaxamento e na qualidade do sono.",
    description:
      "Fórmula manipulada desenvolvida para complementar a rotina noturna. Contém Mulungu, Passiflora, Melissa, Rhodiola rosea e Melatonina.",
  },

  {
    id: "composto-emagrecedor",
    name: "Composto Emagrecedor",
    category: "weight-management",
    price: 95.00,
    badge: "Novo",
    contents: "30 cápsulas",
    image: "img/produtos/composto-emagrecedor.webp",
    shortDescription: "Fórmula com extratos vegetais para complementar sua rotina de controle de peso.",
    description:
      "Fórmula manipulada composta por Garcinia Cambogia, Citrus Aurantium, Gengibre, Gymnema Silvestre, Cavalinha e Centella Asiática. Desenvolvida para complementar uma rotina de controle de peso, associada a hábitos alimentares equilibrados e estilo de vida saudável.",
  },

  {
    id: "kit-facial",
    name: "Kit Facial",
    category: "facial-care",
    price: 160.00,
    badge: "Novo",
    contents: "Protetor Solar 70 g + Melasma Control Sérum 30 ml",
    image: "img/produtos/kit-facial.webp",
    shortDescription: "Kit facial com sérum para o cuidado com manchas e protetor solar para a proteção diária da pele.",
    description:
      "Melasma Control - Sérum 30 ml\n" +
      "Sérum facial manipulado com Niacinamida, Ácido Mandélico, Alfa-Arbutin, Ácido Tranexâmico e Alfa-Bisabolol. Fórmula de uso tópico para integrar a rotina de cuidados com a pele e com a aparência de manchas.\n\n" +
      "Protetor Solar - 70 g\n" +
      "Protetor solar de uso tópico para complementar os cuidados diários com a pele e a proteção contra a exposição solar.",
  },

  {
    id: "mousse-control",
    name: "Mousse Oil Control",
    category: "facial-care",
    price: 94.90,
    badge: "Novo",
    contents: "Mousse Oil Control 150 ml",
    image: "img/produtos/mousse-control.png",
    shortDescription: "Mousse de limpeza facial que auxilia no controle da oleosidade e no cuidado da pele.",
    description:
      "O Mousse Oil Control ALTHÉA é um produto de limpeza facial desenvolvido para complementar a rotina de cuidados com a pele. Sua fórmula combina extratos vegetais e ativos que ajudam a proporcionar uma sensação de limpeza, conforto e suavidade, auxiliando no equilíbrio da oleosidade sem deixar de lado a hidratação.\n\n" +
      "Composição: Extrato de Hamamélis 2%, Extrato de Calêndula 3%, Extrato de Aloe Vera 2%, Alantoína 1%, Niacinamida 2% e Base Espumil.",
  },
];
