---
trigger: always_on
description: "Fluxo de implementação e verificação no workspace Protagoniza."
---

# Orientações para o Antigravity

- Use `AGENTS.md`, na raiz do workspace, como referência para arquitetura, testes e sequência de implementação.
- Siga a seção de escopo e uso da IA no `AGENTS.md` em cada incremento do Sisters Build.
- Antes de editar, identifique o incremento solicitado e confira as alterações locais com `git status --short`. Preserve o trabalho existente.
- Execute os comandos Maven em `backend/` com o Wrapper do projeto e confira a versão do Java com `./mvnw.cmd -version` no PowerShell ou `sh ./mvnw -version` em shells POSIX.
- Ao concluir o incremento, explique de forma didática o código, as decisões técnicas e o resultado dos testes. Informe qualquer impedimento que afete a verificação.
