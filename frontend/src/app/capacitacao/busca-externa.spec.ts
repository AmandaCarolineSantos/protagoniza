import { montarBuscasExternas } from './busca-externa';

describe('Busca externa de oportunidades', () => {
  it('mantém os domínios oficiais e codifica os dados como parâmetros de busca', () => {
    const termo = 'UX/UI, C# + ação? & location=https://outro.example';
    const local = 'São João d’El-Rei, MG';
    const buscas = montarBuscasExternas(` ${termo} `, ` ${local} `);

    expect(buscas.map(({ nome }) => nome)).toEqual(['Indeed', 'LinkedIn', 'Jooble']);
    expect(buscas.map(({ url }) => {
      const destino = new URL(url);
      return [destino.origin + destino.pathname, [...destino.searchParams], destino.hash];
    })).toEqual([
      ['https://br.indeed.com/jobs', [['q', termo], ['l', local]], ''],
      ['https://www.linkedin.com/jobs/search/', [['keywords', termo], ['location', local]], ''],
      ['https://br.jooble.org/SearchResult', [['ukw', termo], ['rgns', local]], ''],
    ]);
  });

  it('ignora a localização em branco e exige um termo para criar links', () => {
    expect(montarBuscasExternas('  ', 'Curitiba')).toEqual([]);
    expect(montarBuscasExternas('Analista', '  ').map(({ url }) => new URL(url).search)).toEqual([
      '?q=Analista',
      '?keywords=Analista',
      '?ukw=Analista',
    ]);
  });
});
