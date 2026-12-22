# Protagoniza

Abra a raiz `protagoniza` como workspace. O backend fica em `backend/`, usa Java 21, Spring Boot, Spring MVC e Maven Wrapper. O pacote base é `br.com.protagoniza`.

## Escopo e uso da IA no Sisters Build

- Entregue alterações incrementais, restritas aos requisitos definidos pela participante. Aguarde autorização da participante antes de avançar para outra funcionalidade.
- Use IA exclusivamente para implementação técnica, correção, refatoração e testes, respeitando o regulamento do Sisters Build. A definição de requisitos cabe à participante.
- Acompanhe cada alteração com uma explicação didática do código, das decisões técnicas e dos testes executados, incluindo seus resultados.

## Comandos no PowerShell

Execute os comandos abaixo a partir de `backend/`. Confira se o Maven Wrapper está usando Java 21.

```powershell
java -version
.\mvnw.cmd -version
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```

## Arquitetura e desenvolvimento

- Organize o código por funcionalidade. Nomeie os pacotes Java abaixo de `br.com.protagoniza` e as pastas de funcionalidades do Angular em português do Brasil, com letras minúsculas e sem acentos. Use nomes como `perfil`, `curriculo` e `capacitacao`.
- Nomeie as classes e os métodos próprios em português do Brasil, sem acentos nos identificadores. Use `PascalCase` para classes e `camelCase` para métodos, como `ControladorPerfil` e `listarExperiencias`. Preserve nomes exigidos por padrões da linguagem, frameworks e contratos existentes, incluindo métodos derivados do Spring Data e propriedades serializadas.
- Use controllers para o contrato HTTP, com validação de entrada e códigos de status explícitos. Mantenha regras de negócio em serviços quando houver lógica suficiente para justificar a camada.
- Use injeção por construtor. Quando houver persistência, concentre o acesso ao banco em repositórios e mantenha entidades fora do contrato HTTP usando DTOs.
- Mantenha os padrões compartilhados em `application.yaml` e use perfis para diferenças reais entre ambientes. Obtenha credenciais de variáveis de ambiente e mantenha arquivos locais com segredos fora do Git.
- Preserve os contratos existentes ao fazer alterações compatíveis. Descreva mudanças de contrato e seus efeitos quando forem necessárias.

## Estratégia de testes

- Preserve o teste existente com `@SpringBootTest`, que verifica a inicialização do contexto.
- Cubra regras de negócio com JUnit sem subir o contexto quando o teste puder chamar as classes diretamente.
- Para endpoints, use `@WebMvcTest` e `MockMvc` para verificar rota, status, corpo da resposta e erros de validação aplicáveis.
- Ao introduzir o PostgreSQL, valide a aplicação das migrações e o comportamento dos repositórios contra uma instância PostgreSQL isolada para testes.
- Rode `.\mvnw.cmd test` antes de concluir cada incremento e registre o resultado ou o impedimento encontrado.

## Sequência de implementação

1. Preparar o Git e as orientações do projeto. Validar o build inicial com Java 21.
2. Definir o contrato do primeiro endpoint e implementar um controller com teste HTTP, mantendo o incremento independente de banco.
3. Introduzir PostgreSQL com conexão por variáveis de ambiente, migrações versionadas e teste de integração.
4. Entregar novas funcionalidades em incrementos pequenos, com comportamento verificável e testes proporcionais ao que mudou.
