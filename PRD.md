# PRD — DactiloKids Admin Panel

**Status geral:** ⏳ Em desenvolvimento (features marcadas conforme concluídas)

## 1. Contexto

O **DactiloKids** é um app desktop (Electron) onde crianças aprendem a digitar de forma
gamificada. Atualmente os resultados ficam isolados no `localStorage` de cada máquina.

O **Admin Panel** é um novo frontend **web** (Angular) que centralizará a gestão da
escola: turmas, alunos, relatórios de desempenho, missões e monitoramento.

### Evolução em fases
1. **Fase 1 (atual):** Frontend Angular completo, consumindo uma API mock (`json-server`).
2. **Fase 2:** Backend real (NestJS + banco de dados) implementando o mesmo contrato REST.
3. **Fase 3:** App Electron passa a **enviar** os resultados para o backend (backup/dados
   centralizados), substituindo o fluxo atual de `localStorage`.

> O contrato REST definido no `json-server` (`db.json`) é a **fonte da verdade** para a
> Fase 2. Os serviços Angular mudam apenas o `baseUrl`.

## 2. Stack

| Camada       | Tecnologia                                        |
| ------------ | ------------------------------------------------- |
| Framework    | Angular 19+ (standalone components, Signals)      |
| UI Kit       | Angular Material                                  |
| Dados (mock) | `json-server` com `db.json` (porta 3000)          |
| Estado       | Services + Signals Angulares                       |
| Idioma UI    | pt-BR                                             |
| Rotas        | Angular Router com `AuthGuard`                    |

## 3. Papel de usuário

**Único papel:** Professor(a). Acessa login, turmas, alunos, relatórios, missões,
monitoramento e configurações. (Sem hierarquia de permissões na Fase 1; o modelo de dados
já prevê `role` para expansão futura.)

## 4. Modelo de dados (contrato REST)

Recursos disponíveis no `json-server` (`db.json`):

| Recurso       | Descrição                                                        |
| ------------- | ---------------------------------------------------------------- |
| `/users`      | Credenciais de acesso (papel único: `professor`).                |
| `/classes`    | Turmas (nome, série, período, escola).                           |
| `/students`   | Alunos (nome, turma, cor de avatar).                             |
| `/assessments`| Avaliações/treinos: aluno, data, modo, PPM, precisão, nota, acertos. |
| `/missions`   | Missões/conteúdo dos 5 modos de jogo (itens, habilitado).       |
| `/sessions`   | Sessões ativas de monitoramento em tempo real (simulado).       |
| `/settings`   | Configurações do painel/instituição.                            |

## 5. Features (checklist de implementação)

Status ao fim de cada feature é atualizado aqui (`[x]` = concluída, `[~]` = em progresso).

---

### [x] F-0 · Fundação / Setup
- [x] Projeto Angular 19+ standalone (SCSS, routing) em `admin-panel/`
- [x] Angular Material integrado com tema claro/escuro
- [x] `json-server` configurado com `db.json` de seed (script `npm run mock`, porta 3000)
- [x] Services `HttpClient` com base URL via `environment.ts` (mock acessado com CORS)
- [x] Tipos (`interfaces`/`models`) para todos os recursos do contrato
- [x] Rotas de navegação esqueleto
- **Critérios de aceite:** `npm start` levanta o painel; `npm run mock` levanta API com
  dados de exemplo; navegação entre telas funciona.

---

### [x] F-1 · Shell e Navegação
- [x] Layout com `mat-sidenav` (sidebar) + `mat-toolbar` (topbar)
- [x] Itens de navegação: Dashboard, Turmas, Alunos, Relatórios, Missões, Monitoramento, Configurações
- [x] Componente de página vazia (placeholder) para cada rota
- [x] Sidebar responsivo (collapse no mobile)
- **Critérios de aceite:** todas as rotas acessíveis pela sidebar; título da página no toolbar.

---

### [x] F-2 · Autenticação (Login do Professor)
- [x] Tela de login (email + senha) estilizada, pt-BR
- [x] Service `AuthService` autentica em `/users`, mantém sessão em `localStorage`
- [x] `AuthGuard` protege as rotas internas; redireciona para `/login` se não autenticado
- [x] Logout (botão na topbar)
- [x] Exibe nome do professor no topo
- **Critérios de aceite:** sem sessão → acesso bloqueado; senha errada → mensagem de erro;
  login correto → sessão persistida ao recarregar.

---

### [x] F-3 · Dashboard
- [x] Cards de KPIs: alunos ativos agora, total de alunos, média de PPM, precisão média
- [x] Gráfico de barras de atividade semanal (avaliações por dia)
- [x] Lista de "atividades recentes" (últimas avaliações)
- [x] Destaque para nota/medalha mais recente
- **Critérios de aceite:** KPIs calculados a partir dos dados reais do mock; gráfico
  renderiza com dados agrupados por dia.

---

### [x] F-4 · Gestão de Turmas
- [x] Listagem em cards com série, período, nº de alunos
- [x] Criar/editar/excluir turma (dialog/form)
- [x] Contador de alunos por turma (via `/students`)
- [x] Confirmação de exclusão com bloqueio se houver alunos vinculados
- **Critérios de aceite:** CRUD completo funciona contra o `json-server`; exclusão de turma
  com alunos é bloqueada com aviso.

---

### [x] F-5 · Gestão de Alunos
- [x] Tabela com avatar (cor), nome, turma, última atividade
- [x] Busca por nome e filtro por turma/série
- [x] Criar/editar/excluir aluno (dialog/form) — vínculo com turma opcional
- [x] Detalhe do aluno com gráfico de evolução (PPM/precisão) e histórico
- **Critérios de aceite:** busca/filtros funcionam; gráfico de evolução por aluno renderiza.

---

### [x] F-6 · Relatórios & Boletim
- [x] Tabela consolidada de avaliações/treinos
- [x] Filtros: aluno, turma, período (data), modo, avaliação/treino
- [x] Métricas calculadas por filtro (média PPM, precisão, nota média)
- [x] Gráfico de evolução (linhas SVG) por aluno ou turma
- [x] Exportação CSV (compatível Excel pt-BR, BOM + separador `;`)
- [x] Limpeza do histórico com confirmação
- **Critérios de aceite:** filtros combináveis; CSV baixa com conteúdo correto; métricas
  recalculadas ao mudar filtros.

---

### [x] F-7 · Missões / Conteúdo
- [x] Listagem dos 5 modos de jogo (Letras, Super Shift, Espaço, Acentos, Fluida)
- [x] Habilitar/desabilitar cada missão (`enabled`)
- [x] Editar o conteúdo de cada missão (vocabulário/frases por nível)
- [x] Validação: `letters` exige letras minúsculas; `shift` exige nomes próprios; etc.
- **Critérios de aceite:** alterações persistem no `db.json`; validação de conteúdo funciona.

---

### [x] F-8 · Monitoramento em Tempo Real
- [x] Grid de "alunos digitando agora" (sessões ativas)
- [x] Polling periódico (5s) em `/sessions` (origin: futuro backend SSE)
- [x] Card da sessão: aluno, turma, tempo ativo, PPM atual, combo, tecla atual
- [x] Estado visual: teclando / pausado
- **Critérios de aceite:** lista atualiza sozinha; sessões ficam "pausadas" ao sumir do mock.

---

### [x] F-9 · Configurações
- [x] Alterar senha do professor (atualiza `/users`)
- [x] Tema do painel (claro/escuro) persistido
- [x] Dados da instituição (nome/exibido no shell) via `/settings`
- **Critérios de aceite:** troca de senha exige a senha atual; tema persiste entre sessões.

---

### [x] F-10 · Tema da marca DactiloKids
- [x] Paleta extraída do jogo Electron aplicada sobre o Material (M3):
  índigo primário `#4f46e5`/`#6366f1`, roxo secundário `#7c3aed`/`#8b5cf6`,
  rosa terciário `#db2777`/`#ec4899` (claro + escuro)
- [x] Fontes do jogo: `Fredoka` (títulos) + `Lexend` (corpo)
- [x] Gradiente de assinatura `índigo → roxo → rosa` no nome do painel e no login
- [x] Cores por modo/missão aplicadas nos badges (Relatórios, Monitoramento,
  Missões) e na lista de recentes do Dashboard: Letras=âmbar, Super Shift=rosa,
  Espaço=sky, Acentos=esmeralda, Fluida=índigo, Avaliação=roxo
- **Critérios de aceite:** painel mantém tema claro por padrão (toggle escuro
  preservado); cores e fontes refletem a identidade do jogo.

---

## 6. Navegação

| Rota            | Feature | Componente                    |
| --------------- | ------- | ----------------------------- |
| `/login`        | F-2     | `LoginComponent`              |
| `/dashboard`    | F-3     | `DashboardComponent`          |
| `/turmas`       | F-4     | `ClassesComponent`            |
| `/alunos`       | F-5     | `StudentsComponent`           |
| `/relatorios`   | F-6     | `ReportsComponent`            |
| `/missoes`      | F-7     | `MissionsComponent`           |
| `/monitoramento`| F-8     | `MonitoringComponent`         |
| `/configuracoes`| F-9     | `SettingsComponent`           |

## 7. Fora do escopo (Fase 1)

- Cadastro/gestão de múltiplos papéis (admin/coordenador) — previsto no modelo (`role`)
- Envio real de dados pelo app Electron
- Autenticação com token real/JWT (mock usa `localStorage` de sessão)
- Realtime real via WebSocket/SSE (simulado por polling no mock)

## 8. Regras de commit

- Uma **feature por commit**, adicionando a feature concluída por vez.
- Ao finalizar cada feature, marcar `[x]` no PRD e commitar PRD + código juntos.
- Não commitar alterações de outras partes do repositório (app Electron).