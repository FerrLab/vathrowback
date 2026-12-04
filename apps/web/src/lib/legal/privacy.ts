import type { Language } from '@/lib/i18n';
import type { LegalDocument } from './types';

/**
 * Privacy policy. It describes what the app does today: if the app starts storing or sending
 * anything else (accounts, analytics, cookies), update this text in both languages.
 */
export const privacy: Record<Language, LegalDocument> = {
  en: {
    title: 'Privacy Policy',
    summary:
      'Recap turns public activity on the VATSIM network into a summary of your year. It has no accounts, no advertising and no tracking. This page explains what data it handles and why.',
    sections: [
      {
        heading: 'Who runs Recap',
        body: [
          'Recap ({site}) is run by {operator}, the trading name of {legalName}, a company registered in Brazil under CNPJ {registration}. It decides how the data described here is used.',
          'For any question or request about your data, write to {email}.',
        ],
      },
      {
        heading: 'The laws we follow',
        body: [
          'We handle personal data under the Brazilian General Data Protection Law (LGPD, Law 13.709/2018). For people in the European Economic Area, we also follow the General Data Protection Regulation (GDPR).',
        ],
      },
      {
        heading: 'What data we handle',
        body: [
          [
            'The VATSIM CID typed into the site, by you or by someone else. A CID is a public identifier on the VATSIM network.',
            'The flights linked to that CID during the year, and during the year before so the two can be compared: callsign, departure and destination airports, aircraft type, cruise altitude, route and times.',
            'The ATC sessions linked to that CID during the same two years: position and times.',
            'The recap calculated from them: totals, rankings, the activity calendar and the pilot archetype.',
          ],
          'This data comes from StatSim, which records public activity on the VATSIM network. We do not receive your name, e-mail address, rating or anything else from your VATSIM account.',
          'To build recaps quickly, we also keep a copy of StatSim\'s flight records for the whole network. It includes flights by members who never asked for a recap.',
        ],
      },
      {
        heading: 'What stays in your browser',
        body: [
          'The site stores one thing in your browser: the language you chose. It sets no cookies for visitors, uses no analytics or advertising, and serves its fonts from our own servers instead of a third party.',
          'Share images are created in your browser. They leave your device only when you save or share them.',
        ],
      },
      {
        heading: 'Technical data',
        body: [
          'Like any website, the servers that host Recap log each request: IP address, browser, the address requested and the time. We use these logs to keep the service running and to investigate abuse.',
          'When something breaks, an error report with the same technical details may be sent to the error-monitoring service we use.',
        ],
      },
      {
        heading: 'Why we handle it',
        body: [
          'We use this data for one purpose: to build and show recaps, including comparisons between members such as "top 6%".',
          'We do so on the basis of our legitimate interest in offering a statistics service to the community, using information that is already public (Article 6(1)(f) of the GDPR; Article 7, IX of the LGPD).',
        ],
      },
      {
        heading: 'Who can see a recap',
        body: [
          'Anyone who knows a CID can open its recap, in the same way that anyone can look a CID up on public statistics sites. Recap has no directory and no search of members.',
          'While a recap is waiting to be built, its CID appears in the site\'s public queue.',
        ],
      },
      {
        heading: 'Who we share it with',
        body: [
          'We do not sell data and do not use it for advertising. It is processed by the companies that host the site and by our error-monitoring provider, only so that the service works.',
        ],
      },
      {
        heading: 'How long we keep it',
        body: ['Recaps, and the flight and ATC records behind them, are kept {retention}.'],
      },
      {
        heading: 'Your rights',
        body: [
          'You can ask for a copy of the data linked to your CID, ask us to correct it, object to its use or ask us to delete your recap. Write to {email}. We may ask you to show that the CID is yours.',
          'Deleting a recap does not change what StatSim or VATSIM hold. For that, contact them directly.',
          'You may also complain to a data protection authority: in Brazil, the ANPD; in Europe, the authority of the country where you live.',
        ],
      },
      {
        heading: 'Changes to this policy',
        body: ['When this policy changes, we update this page and the date at the top.'],
      },
    ],
  },

  pt: {
    title: 'Política de Privacidade',
    summary:
      'O Recap transforma a atividade pública na rede VATSIM em um resumo do seu ano. Não tem contas, publicidade nem rastreamento. Esta página explica quais dados ele trata e por quê.',
    sections: [
      {
        heading: 'Quem opera o Recap',
        body: [
          'O Recap ({site}) é operado pela {operator}, nome fantasia de {legalName}, empresa registrada no Brasil sob o CNPJ {registration}. É ela quem decide como os dados descritos aqui são usados.',
          'Para qualquer dúvida ou pedido sobre os seus dados, escreva para {email}.',
        ],
      },
      {
        heading: 'As leis que seguimos',
        body: [
          'Tratamos dados pessoais conforme a Lei Geral de Proteção de Dados do Brasil (LGPD, Lei 13.709/2018). Para pessoas no Espaço Econômico Europeu, seguimos também o Regulamento Geral sobre a Proteção de Dados (GDPR).',
        ],
      },
      {
        heading: 'Quais dados tratamos',
        body: [
          [
            'O CID da VATSIM digitado no site, por você ou por outra pessoa. O CID é um identificador público na rede VATSIM.',
            'Os voos ligados a esse CID durante o ano, e durante o ano anterior para que os dois possam ser comparados: indicativo, aeroportos de partida e de destino, tipo de aeronave, altitude de cruzeiro, rota e horários.',
            'As sessões de ATC ligadas a esse CID durante os mesmos dois anos: posição e horários.',
            'O recap calculado a partir deles: totais, rankings, o calendário de atividade e o arquétipo de piloto.',
          ],
          'Esses dados vêm da StatSim, que registra a atividade pública na rede VATSIM. Não recebemos seu nome, e-mail, rating nem qualquer outro dado da sua conta VATSIM.',
          'Para montar os recaps com rapidez, também mantemos uma cópia dos registros de voos da StatSim de toda a rede. Ela inclui voos de membros que nunca pediram um recap.',
        ],
      },
      {
        heading: 'O que fica no seu navegador',
        body: [
          'O site guarda uma única informação no seu navegador: o idioma escolhido. Ele não define cookies para visitantes, não usa analytics nem publicidade, e serve as fontes dos nossos próprios servidores, não de terceiros.',
          'As imagens de compartilhamento são criadas no seu navegador. Elas só saem do seu aparelho quando você salva ou compartilha.',
        ],
      },
      {
        heading: 'Dados técnicos',
        body: [
          'Como em qualquer site, os servidores que hospedam o Recap registram cada requisição: endereço IP, navegador, endereço acessado e horário. Usamos esses registros para manter o serviço no ar e investigar abusos.',
          'Quando algo falha, um relatório de erro com os mesmos dados técnicos pode ser enviado ao serviço de monitoramento de erros que usamos.',
        ],
      },
      {
        heading: 'Por que tratamos esses dados',
        body: [
          'Usamos esses dados para uma única finalidade: montar e exibir os recaps, incluindo comparações entre membros, como "top 6%".',
          'Fazemos isso com base no nosso legítimo interesse em oferecer um serviço de estatísticas à comunidade, com informações que já são públicas (art. 7º, IX, da LGPD; art. 6º, 1, f, do GDPR).',
        ],
      },
      {
        heading: 'Quem pode ver um recap',
        body: [
          'Qualquer pessoa que saiba um CID pode abrir o recap dele, assim como qualquer pessoa pode consultar um CID em sites públicos de estatísticas. O Recap não tem lista nem busca de membros.',
          'Enquanto um recap aguarda para ser montado, o CID dele aparece na fila pública do site.',
        ],
      },
      {
        heading: 'Com quem compartilhamos',
        body: [
          'Não vendemos dados nem os usamos para publicidade. Eles são tratados pelas empresas que hospedam o site e pelo nosso serviço de monitoramento de erros, apenas para que o serviço funcione.',
        ],
      },
      {
        heading: 'Por quanto tempo guardamos',
        body: ['Os recaps, e os registros de voos e de ATC por trás deles, são mantidos {retention}.'],
      },
      {
        heading: 'Seus direitos',
        body: [
          'Você pode pedir uma cópia dos dados ligados ao seu CID, pedir a correção deles, se opor ao uso ou pedir a exclusão do seu recap. Escreva para {email}. Podemos pedir que você comprove que o CID é seu.',
          'Excluir um recap não altera o que a StatSim ou a VATSIM guardam. Para isso, fale diretamente com elas.',
          'Você também pode reclamar a uma autoridade de proteção de dados: no Brasil, a ANPD; na Europa, a autoridade do país onde você mora.',
        ],
      },
      {
        heading: 'Mudanças nesta política',
        body: ['Quando esta política mudar, atualizamos esta página e a data no topo.'],
      },
    ],
  },
};
