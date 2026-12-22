const portais = [
  { nome: 'Indeed', endereco: 'https://br.indeed.com/jobs', termo: 'q', local: 'l' },
  {
    nome: 'LinkedIn',
    endereco: 'https://www.linkedin.com/jobs/search/',
    termo: 'keywords',
    local: 'location',
  },
  {
    nome: 'Jooble',
    endereco: 'https://br.jooble.org/SearchResult',
    termo: 'ukw',
    local: 'rgns',
  },
];

export function montarBuscasExternas(termo: string, localizacao: string) {
  const palavraChave = termo.trim();
  if (!palavraChave) return [];

  const local = localizacao.trim();
  return portais.map((portal) => {
    const url = new URL(portal.endereco);
    url.searchParams.set(portal.termo, palavraChave);
    if (local) url.searchParams.set(portal.local, local);
    return { nome: portal.nome, url: url.href };
  });
}
