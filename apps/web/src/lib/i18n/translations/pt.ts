import type { Translations } from './en';
import { entry } from '../slices/entry';
import { slides } from '../slices/slides';
import { share } from '../slices/share';

/** Brazilian Portuguese texts. Keep the keys in step with en.ts. */
export const pt: Translations = {
  common: {
    brand: 'Recap',
    vatsim: 'VATSIM',
    cid: 'CID {cid}',
    site: 'vatrecap.ferrlab.com',
    back: 'Voltar',
    close: 'Fechar replay',
    mute: 'Desativar som',
    unmute: 'Ativar som',
    share: 'Compartilhar',
    previousSlide: 'Slide anterior',
    nextSlide: 'Próximo slide',
    slideOf: '{current} / {total}',
    next: 'A seguir: {slide}',
    lastSlide: 'Último slide',
    keyboardHint: 'Use as setas, espaço ou clique para avançar',
    slideNavigation: 'Navegação dos slides',
    language: 'Idioma',
    hours: 'horas',
    hoursShort: 'h',
    flights: 'voos',
    nm: 'nm',
    footer: {
      data: 'Dados de voos e de ATC fornecidos pela {vatsim}. Dados de aeroportos fornecidos pela {ourairports}.',
      designedBy: 'Projetado pela {ferrlab}.',
      legal: 'Informações legais',
      privacy: 'Política de Privacidade',
      terms: 'Termos de Uso',
      home: 'Voltar ao Recap',
      effective: 'Em vigor desde {date}',
    },
    slideTitles: {
      numbers: 'Visão geral',
      tower: 'Na frequência',
      fleet: 'Sua frota',
      airports: 'Seus aeroportos',
      routes: 'Suas rotas',
      rhythm: 'Seu ritmo',
      persona: 'Seu arquétipo',
      summary: 'Sua caderneta',
    },
    slideNext: {
      numbers: 'visão geral',
      tower: 'na frequência',
      fleet: 'sua frota',
      airports: 'seus aeroportos',
      routes: 'suas rotas',
      rhythm: 'seu ritmo',
      persona: 'quem você é lá em cima',
      summary: 'sua caderneta',
    },
    continents: {
      AF: 'África',
      AN: 'Antártida',
      AS: 'Ásia',
      EU: 'Europa',
      NA: 'Am. do Norte',
      OC: 'Oceania',
      SA: 'América do Sul',
    },
    aircraftCategories: {
      narrow: 'Corredor único',
      wide: 'Widebody',
      regional: 'Regional',
      ga: 'Geral e executiva',
      other: 'Outros',
    },
    errors: {
      invalidCid: 'O CID é um número com até 7 dígitos.',
      createFailed: 'Não conseguimos iniciar seu recap. Tente de novo em instantes.',
      fetchFailed: 'Não conseguimos falar com o servidor. Verifique sua conexão e tente de novo.',
      timeout: 'Está demorando mais que o normal. Digite seu CID mais tarde e você continua de onde parou.',
    },
  },

  archetypes: {
    tower_voice: {
      name: 'A Voz da Torre',
      short: 'Voz da Torre',
      blurb: 'Mais tempo dando autorizações do que recebendo. Metade dos pilotos da rede já cotejou com você.',
    },
    double_agent: {
      name: 'O Agente Duplo',
      short: 'Agente Duplo',
      blurb: 'Headset nos dois lados da frequência. Você sabe o que o controlador vai dizer, porque alguns dias é você.',
    },
    globetrotter: {
      name: 'O Volta ao Mundo',
      short: 'Volta ao Mundo',
      blurb: 'Sua caderneta parece um painel de embarque. A imigração de quatro continentes conhece seu indicativo.',
    },
    long_haul_night_owl: {
      name: 'A Coruja de Longo Curso',
      short: 'Coruja de Longo Curso',
      blurb: 'Pushback depois do pôr do sol, cruzeiro enquanto todos dormem, e ainda pousa às 0600Z.',
    },
    heavy_hauler: {
      name: 'O Comandante de Heavy',
      short: 'Comandante de Heavy',
      blurb: 'Com menos de dois corredores, é táxi. Você diz "heavy" em toda chamada, e com razão.',
    },
    air_bridge_regular: {
      name: 'O Cativo da Ponte Aérea',
      short: 'Cativo da Ponte Aérea',
      blurb: 'Uma rota, voada até decorar as cartas. O pessoal de solo das duas pontas acena quando você chega.',
    },
    pattern_rat: {
      name: 'O Rato de Aeroclube',
      short: 'Rato de Aeroclube',
      blurb: 'Baixo, devagar e feliz. Para que o FL380 se a vista é melhor a 3.000 pés?',
    },
    night_owl: {
      name: 'A Coruja',
      short: 'Coruja',
      blurb: 'Luzes de pista são seu habitat natural. Você viu mais nasceres do sol da cabine do que da cama.',
    },
    dawn_patrol: {
      name: 'A Patrulha da Madrugada',
      short: 'Patrulha da Madrugada',
      blurb: 'Primeira onda de decolagens, café na mão, antes de a frequência encher. O primeiro slot é sempre seu.',
    },
    weekend_warrior: {
      name: 'O Guerreiro de Fim de Semana',
      short: 'Guerreiro de Fim de Semana',
      blurb: 'De segunda a sexta é a vida real. Sábado e domingo são da rede.',
    },
    type_collector: {
      name: 'O Colecionador de Tipos',
      short: 'Colecionador de Tipos',
      blurb: 'Uma cabine nova por semana. Suas habilitações não caberiam em uma licença só.',
    },
    daily_driver: {
      name: 'O Piloto de Todo Dia',
      short: 'Piloto de Todo Dia',
      blurb: 'Com chuva ou sol, com evento ou céu vazio, você estava lá. A rede faz parte da sua rotina.',
    },
    puddle_jumper: {
      name: 'O Rei do Bate e Volta',
      short: 'Rei do Bate e Volta',
      blurb: 'Pernas curtas, solo rápido, topo de subida já é topo de descida. Nem dá tempo do checklist de cruzeiro.',
    },
    line_captain: {
      name: 'O Comandante de Linha',
      short: 'Comandante de Linha',
      blurb: 'Pelo manual, no horário, calço a calço. As mãos firmes que toda companhia quer na escala.',
    },
    free_spirit: {
      name: 'O Espírito Livre',
      short: 'Espírito Livre',
      blurb: 'Sem plano de voo, sem problema. Você decola primeiro e decide para onde vai no caminho.',
    },
    sunday_flyer: {
      name: 'O Piloto de Domingo',
      short: 'Piloto de Domingo',
      blurb: 'Você voa quando dá vontade, e cada voo é um acontecimento. Qualidade acima de quantidade.',
    },
  },

  entry: entry.pt,
  slides: slides.pt,
  share: share.pt,
};
