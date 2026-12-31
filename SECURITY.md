# Política de Segurança — Protagoniza

## Versão suportada

| Versão / Branch | Suporte de segurança |
| --- | --- |
| `main` (versão em produção em `https://protagoniza.duckdns.org`) | Ativo |
| Branches anteriores / commits históricos | Não suportado |

## Comunicação responsável de vulnerabilidades

Caso identifique qualquer possível vulnerabilidade de segurança no **Protagoniza**, pedimos que **não** abra uma issue pública nem divulgue detalhes exploráveis antes da correção.

Envie um relato privado diretamente para o canal oficial do projeto:

- **Responsável pública:** Amanda Sá
- **E-mail oficial:** [protagoniza.carreiras@gmail.com](mailto:protagoniza.carreiras@gmail.com)
- **Assunto sugerido:** `[Segurança] Relato responsável — Protagoniza`

Inclua, sempre que possível:
1. Descrição clara do comportamento observado e do componente afetado.
2. Passos seguros para reprodução em ambiente local ou de teste (evitando testes destrutivos ou automatizados contra a produção).
3. Impacto estimado e eventual sugestão de correção.

## Escopo e diretrizes de boa-fé

- **Permitido:** análise estática do código-fonte público, testes em ambiente Docker local isolado e verificações passivas de cabeçalhos HTTP/TLS.
- **Não permitido:** ataques ativos, testes de carga/DoS, força bruta, fuzzing contra `https://protagoniza.duckdns.org`, acesso a dados de outras usuárias ou consumo abusivo de integrações externas (SMTP / Jooble).

## Transparência

O Protagoniza adota boas práticas técnicas inspiradas no OWASP ASVS e no OWASP Top 10, porém **não possui certificação formal OWASP**, não declara conformidade jurídica integral com a LGPD sem validação jurídica dedicada e não garante ausência absoluta de vulnerabilidades.
