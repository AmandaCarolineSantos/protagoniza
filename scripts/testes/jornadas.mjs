// Executar exclusivamente na composição isolada de testes, validando o catálogo definitivo V9.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { setTimeout as esperar } from 'node:timers/promises';

const base = new URL(process.env.PROTAGONIZA_TESTE_URL ?? 'http://127.0.0.1:18088');
const caixa = new URL(process.env.PROTAGONIZA_TESTE_MAILPIT ?? 'http://127.0.0.1:18025');
const portosDev = new Set(['4200', '8080', '8088']);
for (const url of [base, caixa]) {
  assert.equal(url.protocol, 'http:');
  assert.ok(['localhost', '127.0.0.1'].includes(url.hostname) && url.port && !portosDev.has(url.port),
    'Use portas locais exclusivas da composição de testes.');
}
const senha = 'senha de teste da jornada';
let chamadasAuth = 0;

async function api(rota, { metodo = 'GET', dados, token, status = 200 } = {}) {
  if (rota.startsWith('/auth/') && ++chamadasAuth > 4) {
    await esperar(6250); // Aguarda o limite de autenticação do Nginx.
  }
  const headers = token ? { Authorization: 'Bearer ' + token } : {};
  if (dados !== undefined && !(dados instanceof FormData)) headers['Content-Type'] = 'application/json';
  const resposta = await fetch(new URL('/api/v1' + rota, base), {
    method: metodo, headers, body: dados === undefined || dados instanceof FormData ? dados : JSON.stringify(dados),
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(resposta.status, status, `${metodo} ${rota}`);
  return resposta.status === 204 || !resposta.headers.get('content-type')?.includes('json') ? null : resposta.json();
}

async function entrar(email, password = senha) {
  return (await api('/auth/login', { metodo: 'POST', dados: { email, password } })).accessToken;
}

async function perfil(token, dados) {
  const atual = await api('/profile/me', { token });
  const { email, ...campos } = atual;
  return api('/profile/me', { token, metodo: 'PUT', dados: { ...campos, ...dados } });
}

function pdfComCompetencia(textoCompetencia) {
  const conteudo = `BT /F1 16 Tf 72 720 Td (${textoCompetencia}) Tj ET`;
  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(conteudo)} >>\nstream\n${conteudo}\nendstream`,
  ];
  let texto = '%PDF-1.4\n';
  const posicoes = ['0000000000 65535 f '];
  for (const [indice, objeto] of objetos.entries()) {
    posicoes.push(String(Buffer.byteLength(texto)).padStart(10, '0') + ' 00000 n ');
    texto += `${indice + 1} 0 obj\n${objeto}\nendobj\n`;
  }
  const xref = Buffer.byteLength(texto);
  return new Blob([texto + `xref\n0 ${posicoes.length}\n${posicoes.join('\n')}\ntrailer\n<< /Root 1 0 R /Size ${posicoes.length} >>\nstartxref\n${xref}\n%%EOF\n`], { type: 'application/pdf' });
}

async function profissao(areaId, nome, token) {
  const { items } = await api(`/catalog/areas/${areaId}/professions`, { token });
  const escolha = items.find((item) => item.name === nome);
  assert.ok(escolha, 'A profissão precisa existir no catálogo aprovado');
  return escolha.id;
}

async function jornada(cenario) {
  const email = `${randomUUID()}@example.test`;
  await api('/auth/register', { metodo: 'POST', status: 202, dados: { name: 'Pessoa de teste', email, password: senha } });
  const token = await entrar(email);
  const { items: areas } = await api('/catalog/areas', { token });
  assert.equal(areas.length, 8);
  const area = areas.find((item) => item.name === cenario.area);
  assert.ok(area);

  if (cenario.situacao === 'FIRST_JOB') {
    // Sem profissão definida inicialmente: executa o questionário definitivo (24 perguntas x 4 alternativas).
    const { perguntas } = await api('/orientacao/questionario', { token });
    assert.equal(perguntas.length, 24, 'O questionário definitivo deve ter 24 perguntas ativas');
    assert.ok(perguntas.every((item) => item.alternativas.length === 4), 'Cada pergunta ativa deve ter 4 alternativas');
    const respostas = perguntas.map((item) => ({ perguntaId: item.id, alternativaId: item.alternativas[0].id }));
    await api('/orientacao/afinidades', { token, metodo: 'POST', dados: { respostas: respostas.slice(0, 1) }, status: 400 });
    const resultado = (await api('/orientacao/afinidades', { token, metodo: 'POST', dados: { respostas } })).areas;
    assert.equal(resultado.length, 8);
    assert.ok(resultado.every((item) => item.indice >= 0 && item.indice <= 100 && item.pontos >= 0));
    for (let i = 1; i < resultado.length; i++) {
      assert.ok(resultado[i - 1].indice >= resultado[i].indice, 'As áreas devem estar ordenadas por índice decrescente');
    }
  }

  const id = await profissao(area.id, cenario.profissao, token);
  const salvo = await perfil(token, {
    employmentSituation: cenario.situacao, desiredCareerAreaId: area.id, desiredProfessionId: id,
    weeklyLearningHours: cenario.horas,
    ...(cenario.situacao === 'RETURNING_TO_WORK' ? { previousCareerAreaId: area.id } : {}),
    ...(cenario.situacao === 'CAREER_TRANSITION' ? { previousCareerAreaId: areas.find((item) => item.name === 'Educação').id } : {}),
  });
  assert.equal(salvo.desiredProfessionId, id);
  assert.equal(salvo.employmentSituation, cenario.situacao);
  assert.equal(salvo.monthsAway, null);
  assert.ok(!('age' in salvo));

  if (cenario.situacao === 'RETURNING_TO_WORK') {
    await api('/profile/me/experiences', { token, status: 201, metodo: 'POST', dados: { role: 'Experiência anterior de teste' } });
    assert.equal((await api('/profile/me/experiences', { token })).items.length, 1);
  }
  if (cenario.situacao === 'CAREER_TRANSITION') {
    const excesso = new FormData();
    excesso.append('file', new Blob([new Uint8Array(2 * 1024 * 1024 + 1)], { type: 'application/pdf' }), 'grande.pdf');
    await api('/resumes/analyze', { token, metodo: 'POST', dados: excesso, status: 413 });
    const arquivo = new FormData();
    arquivo.append('file', pdfComCompetencia('Excel'), 'curriculo-teste.pdf');
    const { skills } = await api('/resumes/analyze', { token, metodo: 'POST', dados: arquivo });
    const excel = skills.find((s) => s.name === 'Excel');
    assert.ok(excel, 'A análise de currículo deve identificar Excel no catálogo V9');
    await api('/profile/me/skills', { token, metodo: 'PUT', dados: { skillIds: [excel.id] } });
  }

  const previa = await api('/plans/preview', { token });
  assert.equal(previa.target.name, cenario.profissao);
  assert.equal(previa.existingSkills.length, cenario.situacao === 'CAREER_TRANSITION' ? 1 : 0);
  assert.equal(previa.existingSkills.length + previa.missingSkills.length, 5);
  assert.ok(previa.courses.every((opcao) => opcao.enrollmentOpen && opcao.durationMinutes > 0
    && ['GRATUITO', 'PAGO', 'NAO_OFERECE', 'NAO_INFORMADO'].includes(opcao.certificateType)));

  if (cenario.situacao === 'FIRST_JOB') {
    const semCurso = previa.missingSkills.find((item) => item.name === 'Gestão de Sala de Aula');
    assert.ok(semCurso && !previa.courses.some((opcao) => opcao.skillId === semCurso.id),
      'Gestão de Sala de Aula não possui curso no V9 e deve permanecer no plano');
  }

  const primeiroCurso = previa.courses[0];
  if (primeiroCurso) {
    const estimativa = await api('/plans/preview/estimate', { token, metodo: 'POST', dados: { courseIds: [primeiroCurso.id, primeiroCurso.id] } });
    assert.deepEqual(estimativa, {
      totalMinutes: primeiroCurso.durationMinutes,
      estimatedWeeks: cenario.horas ? Math.ceil(primeiroCurso.durationMinutes / (cenario.horas * 60)) : null,
    });
  }

  const planoGerado = await api('/plans', { token, metodo: 'POST' });
  const planoRepetido = await api('/plans', { token, metodo: 'POST' });
  assert.equal(planoGerado.goals.length, previa.missingSkills.length);
  assert.equal(planoRepetido.goals.length, planoGerado.goals.length, 'Não deve duplicar metas ao gerar novamente');
  if (cenario.situacao === 'FIRST_JOB') {
    assert.ok(planoGerado.goals.some((item) => item.title.includes('Gestão de Sala de Aula')),
      'Competência sem curso deve gerar meta normalmente');
  }

  const meta = await api('/goals', { token, metodo: 'POST', status: 201, dados: { title: 'Meta personalizada de teste' } });
  assert.equal((await api('/goals/progress', { token })).completed, 0);
  await api(`/goals/${meta.id}/completion`, { token, metodo: 'POST' });
  const progresso = await api('/goals/progress', { token });
  assert.equal(progresso.completed, 1);
  assert.equal(progresso.total, planoGerado.goals.length + 1);
  console.log(`Jornada ${cenario.situacao} concluída.`);
  return { email, token, meta, perfil: salvo };
}

async function validarPlanosDoCatalogo(jornada) {
  const { token } = jornada;
  const { items: areas } = await api('/catalog/areas', { token });
  assert.equal(areas.length, 8);
  let total = 0;
  for (const area of areas) {
    const { items, hasNext } = await api(`/catalog/areas/${area.id}/professions`, { token });
    assert.equal(hasNext, false);
    for (const item of items) {
      await perfil(token, { desiredCareerAreaId: area.id, desiredProfessionId: item.id });
      const previa = await api('/plans/preview', { token });
      assert.equal(previa.target.id, item.id);
      assert.equal(new Set(previa.missingSkills.map((habilidade) => habilidade.id)).size, 5);
      total++;
    }
  }
  const { desiredCareerAreaId, desiredProfessionId } = jornada.perfil;
  await perfil(token, { desiredCareerAreaId, desiredProfessionId });
  assert.equal(total, 80);
  console.log('O mesmo mecanismo gerou a prévia das 80 profissões com cinco competências cada.');
}

async function validarRecuperacao({ email, token }) {
  await api('/auth/password-reset/request', { metodo: 'POST', dados: { email }, status: 202 });
  let mensagem;
  for (let tentativa = 0; tentativa < 20 && !mensagem; tentativa++) {
    const resposta = await fetch(new URL('/api/v1/messages', caixa));
    assert.ok(resposta.ok);
    const { messages } = await resposta.json();
    mensagem = messages.find((item) => item.To.some((pessoa) => pessoa.Address === email)
      && item.Subject === 'Redefina sua senha do Protagoniza');
    if (!mensagem) await esperar(350);
  }
  assert.ok(mensagem, 'A mensagem deve chegar à caixa local');
  const resposta = await fetch(new URL('/api/v1/message/' + mensagem.ID, caixa));
  const { Text } = await resposta.json();
  const link = Text.match(/https?:\/\/[^\s]+\/redefinir-senha#token=[-\w]{43}/)?.[0];
  assert.ok(link);
  assert.equal(new URL(link).origin, base.origin);
  const codigo = new URLSearchParams(new URL(link).hash.slice(1)).get('token');
  const password = 'senha nova da jornada isolada';
  await api('/auth/password-reset/confirm', { metodo: 'POST', dados: { token: codigo, password }, status: 204 });
  await api('/profile/me', { token, status: 401 });
  await api('/profile/me', { token: await entrar(email, password) });
  console.log('Recuperação de senha pelo Mailpit concluída.');
}

assert.equal((await api('/status')).status, 'UP');
for (const recurso of ['/entrar', '/protagoniza-apresentacao.webp', '/protagoniza.svg']) {
  const resposta = await fetch(new URL(recurso, base));
  assert.ok(resposta.ok);
  const recebido = resposta.headers.get('content-type');
  assert.ok(recebido?.includes(recurso === '/entrar' ? 'text/html' : 'image/'), recurso);
}
await api('/profile/me', { status: 401 });
const primeiro = await jornada({ situacao: 'FIRST_JOB', area: 'Educação', profissao: 'Professora', horas: 0 });
const retorno = await jornada({ situacao: 'RETURNING_TO_WORK', area: 'Recursos Humanos', profissao: 'Analista de RH', horas: 2 });
const transicao = await jornada({ situacao: 'CAREER_TRANSITION', area: 'Tecnologia da Informação', profissao: 'Analista de Dados', horas: 1 });
await api(`/goals/${primeiro.meta.id}`, { token: retorno.token, status: 404 });
await api('/opportunities?location=Cidade%20de%20teste&page=2', { token: transicao.token, status: 503 });
async function validarRecuperacaoProgressoESessao() {
  const email = `recuperacao-${randomUUID()}@example.test`;
  await api('/auth/register', { metodo: 'POST', status: 202, dados: { name: 'Usuária Retomada', email, password: senha } });
  const respLogin = await fetch(new URL('/api/v1/auth/login', base), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: senha }),
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(respLogin.status, 200);
  const cookieInicial = (respLogin.headers.get('set-cookie') ?? '').split(';')[0];
  assert.ok(cookieInicial.startsWith('protagoniza_refresh='), 'Login deve emitir cookie HttpOnly de refresh');
  let token = (await respLogin.json()).accessToken;

  const { perguntas } = await api('/orientacao/questionario', { token });
  assert.equal(perguntas.length, 24);
  for (let i = 0; i < 12; i++) {
    const salva = await api(`/orientacao/respostas/${perguntas[i].id}`, {
      token, metodo: 'PUT', dados: { alternativaId: perguntas[i].alternativas[0].id, etapaAtual: i },
    });
    assert.equal(salva.totalRespondidas, i + 1);
  }

  // Renova a sessão via cookie HttpOnly + cabeçalho CSRF (rotação de refresh token).
  const respRefresh = await fetch(new URL('/api/v1/auth/refresh', base), {
    method: 'POST',
    headers: { Cookie: cookieInicial, 'X-Protagoniza-Sessao': '1', 'Sec-Fetch-Site': 'same-origin' },
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(respRefresh.status, 200);
  const cookieRotacionado = (respRefresh.headers.get('set-cookie') ?? '').split(';')[0];
  assert.notEqual(cookieRotacionado, cookieInicial);
  token = (await respRefresh.json()).accessToken;

  // Conclui as 24 respostas e calcula/persiste afinidades.
  for (let i = 12; i < 24; i++) {
    await api(`/orientacao/respostas/${perguntas[i].id}`, {
      token, metodo: 'PUT', dados: { alternativaId: perguntas[i].alternativas[0].id, etapaAtual: i },
    });
  }
  const afinidades = (await api('/orientacao/afinidades', { token, metodo: 'POST', dados: {} })).areas;
  assert.equal(afinidades.length, 8);

  // Revisão: altera 1 resposta, encerra sessão, faz novo login e confirma recuperação + recálculo.
  const revisada = await api(`/orientacao/respostas/${perguntas[0].id}`, {
    token, metodo: 'PUT', dados: { alternativaId: perguntas[0].alternativas[1].id, etapaAtual: 0 },
  });
  assert.equal(revisada.revisaoPendente, true);
  await api('/account/logout', { token, metodo: 'POST', status: 204 });

  // Refresh antigo/revogado falha (401); após novo login, o progresso é recuperado.
  const refreshInvalido = await fetch(new URL('/api/v1/auth/refresh', base), {
    method: 'POST',
    headers: { Cookie: cookieInicial, 'X-Protagoniza-Sessao': '1' },
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(refreshInvalido.status, 401);

  const novoToken = await entrar(email);
  const progresso = await api('/orientacao/progresso', { token: novoToken });
  assert.equal(progresso.estado, 'COMPLETED');
  assert.equal(progresso.revisaoPendente, true);
  assert.equal(progresso.respostas.length, 24);
  assert.equal(progresso.resultado.length, 8);

  await api('/orientacao/afinidades', { token: novoToken, metodo: 'POST', dados: {} });
  const aposRecalculo = await api('/orientacao/progresso', { token: novoToken });
  assert.equal(aposRecalculo.revisaoPendente, false);
  await api('/account/deletion', { token: novoToken, metodo: 'POST', status: 204, dados: { confirmed: true, password: senha } });
  console.log('Jornada de recuperação de progresso e renovação de sessão concluída.');
}

await validarPlanosDoCatalogo(primeiro);
await validarRecuperacao(primeiro);
await validarRecuperacaoProgressoESessao();

for (const rota of ['/actuator', '/actuator/health', '/actuator/env']) {
  assert.equal((await fetch(new URL(rota, base))).status, 404, rota);
}
const respostas = await Promise.all(Array.from({ length: 8 }, () => fetch(new URL('/api/v1/auth/login', base), {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: '{}',
})));
assert.ok(respostas.some(({ status }) => status === 429), 'O Nginx deve limitar tentativas de autenticação.');
await Promise.all(respostas.map(resposta => resposta.arrayBuffer()));
console.log('Actuator interno, limite de upload e limitação de autenticação confirmados.');
