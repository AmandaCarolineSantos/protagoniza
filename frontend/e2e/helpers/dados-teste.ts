import { randomUUID } from 'node:crypto';

export const MAILPIT_URL = process.env['PROTAGONIZA_E2E_MAILPIT'] ?? 'http://127.0.0.1:18026';

export interface CredenciaisFicticias {
  nome: string;
  email: string;
  senha: string;
}

export function criarCredenciais(prefixo: string): CredenciaisFicticias {
  const id = randomUUID().slice(0, 8);
  return {
    nome: `Usuária E2E ${prefixo} ${id}`,
    email: `e2e-${prefixo}-${id}@example.test`,
    senha: `senha segura e2e ${id}`,
  };
}

export function criarPdfValido(texto: string): Buffer {
  return criarPdfMultilinha([texto]);
}

export function criarPdfMultilinha(linhas: string[]): Buffer {
  const comandos = linhas
    .map((linha) => {
      const seguro = linha.replace(/[()\\]/g, ' ');
      return `(${seguro}) Tj T*`;
    })
    .join('\n');
  const conteudo = `BT /F1 11 Tf 14 TL 50 750 Td\n${comandos}\nET`;
  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(conteudo)} >>\nstream\n${conteudo}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const posicoes = ['0000000000 65535 f '];
  for (const [indice, objeto] of objetos.entries()) {
    posicoes.push(String(Buffer.byteLength(pdf)).padStart(10, '0') + ' 00000 n ');
    pdf += `${indice + 1} 0 obj\n${objeto}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${posicoes.length}\n${posicoes.join('\n')}\ntrailer\n<< /Root 1 0 R /Size ${posicoes.length} >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf-8');
}

export function criarPdfSemTexto(): Buffer {
  const objetos = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>',
  ];
  let pdf = '%PDF-1.4\n';
  const posicoes = ['0000000000 65535 f '];
  for (const [indice, objeto] of objetos.entries()) {
    posicoes.push(String(Buffer.byteLength(pdf)).padStart(10, '0') + ' 00000 n ');
    pdf += `${indice + 1} 0 obj\n${objeto}\nendobj\n`;
  }
  const xref = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${posicoes.length}\n${posicoes.join('\n')}\ntrailer\n<< /Root 1 0 R /Size ${posicoes.length} >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'utf-8');
}

export function criarPdfCorrompido(): Buffer {
  return Buffer.from('%PDF-1.4\n1 0 obj\n<< /Corrompido', 'utf-8');
}

export function criarPdfCifradoSimulado(): Buffer {
  return Buffer.from(
    '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R /Encrypt 2 0 R >>\n%%EOF\n',
    'utf-8',
  );
}

export function criarArquivoFalsoPdf(): Buffer {
  return Buffer.from('Este arquivo não é um PDF válido.', 'utf-8');
}

export function criarPdfAcimaDeDoisMib(): Buffer {
  const cabecalho = Buffer.from('%PDF-1.4\n', 'utf-8');
  const preenchimento = Buffer.alloc(2 * 1024 * 1024 + 128, 0x20);
  return Buffer.concat([cabecalho, preenchimento]);
}

export async function aguardarEmailRecuperacao(
  emailDestino: string,
  timeoutMs = 15_000,
): Promise<{ link: string; token: string; assunto: string }> {
  const limite = Date.now() + timeoutMs;
  while (Date.now() < limite) {
    const resp = await fetch(`${MAILPIT_URL}/api/v1/messages`);
    if (resp.ok) {
      const dados = (await resp.json()) as {
        messages?: { ID: string; Subject: string; To: { Address: string }[] }[];
      };
      const encontrada = dados.messages?.find(
        (m) =>
          m.To?.some((t) => t.Address.toLowerCase() === emailDestino.toLowerCase()) &&
          m.Subject === 'Redefina sua senha do Protagoniza',
      );
      if (encontrada) {
        const detalheResp = await fetch(`${MAILPIT_URL}/api/v1/message/${encontrada.ID}`);
        const detalhe = (await detalheResp.json()) as { Text?: string };
        const texto = detalhe.Text ?? '';
        const match = texto.match(/https?:\/\/[^\s]+\/redefinir-senha#token=[-\w]{43}/);
        if (match) {
          const link = match[0];
          const token = new URLSearchParams(new URL(link).hash.slice(1)).get('token') ?? '';
          return { link, token, assunto: encontrada.Subject };
        }
      }
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`E-mail de recuperação não recebido no Mailpit para ${emailDestino}`);
}
