import type { Language } from '@/lib/i18n';
import type { LegalDocument } from './types';

/**
 * Terms of service. The section on where the numbers come from repeats the data
 * disclaimers shown in the site footer (SiteFooter): keep the two in step.
 */
export const terms: Record<Language, LegalDocument> = {
  en: {
    title: 'Terms of Service',
    summary: 'Recap is a free year-in-review for members of the VATSIM network, made by {operator}. By using it you agree to these terms.',
    sections: [
      {
        heading: 'The service',
        body: [
          'Recap ({site}) is run by {operator}, the trading name of {legalName}, a company registered in Brazil under CNPJ {registration}.',
          'Enter a VATSIM CID and Recap builds a summary of that member\'s year on the network from public data. It is free and needs no account.',
        ],
      },
      {
        heading: 'Where the numbers come from',
        body: [
          [
            'Flight and ATC data is provided by StatSim.',
            'Airport names, locations and countries are provided by OurAirports.',
            'StatSim only records flights that have a flight plan, so flights flown without one are not counted.',
            'Distances are measured in a straight line between the two airports of the flight plan, not along the route flown. Times are in UTC.',
          ],
          'We do our best, but the numbers can be incomplete or wrong. A recap is not an official record of anyone\'s activity: do not rely on it for anything that matters.',
        ],
      },
      {
        heading: 'Not affiliated with VATSIM',
        body: [
          'Recap is an independent project. It is not affiliated with, endorsed by or sponsored by VATSIM. The name "VATSIM" is used only to say which network the data is about, and belongs to its owner.',
        ],
      },
      {
        heading: 'Using Recap fairly',
        body: [
          [
            'Do not try to overload, disrupt or break into the service.',
            'Do not collect recaps in bulk or with automated tools.',
            'Do not use recaps to harass or single out other members.',
          ],
          'We may limit or block access that breaks these rules.',
        ],
      },
      {
        heading: 'Sharing your recap',
        body: [
          'You are welcome to share your recap and the images made in the share studio, on social media or anywhere else. Do not alter them to misrepresent what someone did.',
          'The Recap name and logo, and the design and code of the site, belong to {operator}.',
        ],
      },
      {
        heading: 'Availability',
        body: ['Recap is seasonal: each edition is online for a limited time. We may change, pause or close the service at any time.'],
      },
      {
        heading: 'No warranty',
        body: [
          'Recap is provided as it is, without warranties of any kind. As far as the law allows, {operator} is not liable for losses that come from using the service or from relying on its numbers.',
        ],
      },
      {
        heading: 'Privacy',
        body: ['The Privacy Policy explains what data Recap handles and what your rights are.'],
      },
      {
        heading: 'Governing law',
        body: ['These terms are governed by {law}. If you live in the European Union, the consumer protection rules of your country still apply to you.'],
      },
      {
        heading: 'Changes and contact',
        body: ['We may update these terms. The date at the top shows the current version. Questions go to {email}.'],
      },
    ],
  },

  pt: {
    title: 'Termos de Uso',
    summary: 'O Recap é uma retrospectiva gratuita do ano para membros da rede VATSIM, feita pela {operator}. Ao usar o site, você concorda com estes termos.',
    sections: [
      {
        heading: 'O serviço',
        body: [
          'O Recap ({site}) é operado pela {operator}, nome fantasia de {legalName}, empresa registrada no Brasil sob o CNPJ {registration}.',
          'Digite um CID da VATSIM e o Recap monta um resumo do ano daquele membro na rede, com dados públicos. É gratuito e não exige conta.',
        ],
      },
      {
        heading: 'De onde vêm os números',
        body: [
          [
            'Os dados de voos e de ATC são fornecidos pela StatSim.',
            'Os nomes, as localizações e os países dos aeroportos são fornecidos pela OurAirports.',
            'A StatSim só registra voos com plano de voo. Voos feitos sem plano não são contados.',
            'As distâncias são medidas em linha reta entre os dois aeroportos do plano de voo, não pela rota voada. Os horários estão em UTC.',
          ],
          'Fazemos o possível, mas os números podem estar incompletos ou errados. O recap não é um registro oficial da atividade de ninguém: não se baseie nele para nada importante.',
        ],
      },
      {
        heading: 'Sem vínculo com a VATSIM',
        body: [
          'O Recap é um projeto independente. Não é afiliado, endossado nem patrocinado pela VATSIM. O nome "VATSIM" é usado apenas para dizer de qual rede são os dados, e pertence ao seu titular.',
        ],
      },
      {
        heading: 'Uso correto do Recap',
        body: [
          [
            'Não tente sobrecarregar, interromper ou invadir o serviço.',
            'Não colete recaps em massa nem com ferramentas automatizadas.',
            'Não use recaps para assediar ou expor outros membros.',
          ],
          'Podemos limitar ou bloquear acessos que descumpram estas regras.',
        ],
      },
      {
        heading: 'Compartilhando seu recap',
        body: [
          'Fique à vontade para compartilhar seu recap e as imagens feitas no estúdio de compartilhamento, nas redes sociais ou onde quiser. Não as altere para distorcer o que alguém fez.',
          'O nome e o logo do Recap, e o design e o código do site, pertencem à {operator}.',
        ],
      },
      {
        heading: 'Disponibilidade',
        body: ['O Recap é sazonal: cada edição fica no ar por tempo limitado. Podemos alterar, pausar ou encerrar o serviço a qualquer momento.'],
      },
      {
        heading: 'Sem garantias',
        body: [
          'O Recap é oferecido como está, sem garantias de qualquer tipo. Na medida permitida pela lei, a {operator} não responde por perdas decorrentes do uso do serviço ou da confiança nos seus números.',
        ],
      },
      {
        heading: 'Privacidade',
        body: ['A Política de Privacidade explica quais dados o Recap trata e quais são os seus direitos.'],
      },
      {
        heading: 'Lei aplicável',
        body: ['Estes termos são regidos por {law}. Se você mora na União Europeia, as regras de defesa do consumidor do seu país continuam valendo para você.'],
      },
      {
        heading: 'Mudanças e contato',
        body: ['Podemos atualizar estes termos. A data no topo indica a versão atual. Dúvidas: {email}.'],
      },
    ],
  },
};
