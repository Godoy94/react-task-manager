# TaskFlow — Gerenciador de Tarefas

Gerenciador de tarefas organizado por **projetos**, com visão em **lista** e **Kanban com drag and drop**, filtros, destaque de tarefas atrasadas, painel de estatísticas, atalhos de teclado e tema claro/escuro. Feito com **React 18 + TypeScript + Vite** e estado global com **Zustand** persistido no `localStorage`. Não precisa de backend nem de chaves de API.

[![CI](https://github.com/Godoy94/react-task-manager/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/react-task-manager/actions/workflows/ci.yml)

![Visão Kanban do TaskFlow](docs/screenshot.png)

## Funcionalidades

- **Projetos com tarefas**: criar, editar e excluir projetos (com cor). Excluir um projeto remove as tarefas dele.
- **Tarefas completas**: título, descrição, prioridade (baixa, média, alta), prazo, tags e status (A fazer, Em andamento, Concluída).
- **Visão Kanban** com **drag and drop** entre colunas usando [@dnd-kit](https://dndkit.com/), inclusive pelo teclado.
- **Visão em lista** em formato de tabela, com checkbox para concluir e seletor de status.
- **Filtros e busca**: por prioridade, tag e status, e busca por texto (ignora acentos). Clique em uma tag para filtrar por ela.
- **Tarefas atrasadas** destacadas (borda vermelha e ícone de alerta) e contador de atrasadas na barra lateral.
- **Painel de estatísticas**: concluídas nesta semana, total, taxa de conclusão, atrasadas, distribuição por prioridade e por status e progresso por projeto.
- **Atalhos de teclado**:
  | Tecla | Ação |
  | --- | --- |
  | `N` | Nova tarefa |
  | `P` | Novo projeto |
  | `/` | Focar na busca |
  | `1` / `2` / `3` | Kanban / Lista / Estatísticas |
  | `D` | Alternar tema (claro → escuro → sistema) |
  | `?` | Mostrar atalhos |
  | `Esc` | Fechar janelas |
- **Tema claro/escuro** (ou seguindo o sistema), sem "flash" ao carregar.
- **Persistência** no `localStorage` via middleware `persist` do Zustand.
- **Responsivo e acessível**: menu lateral recolhível no celular, Kanban com rolagem horizontal, diálogos acessíveis e mensagens de status.

| Lista | Estatísticas | Tema escuro |
| --- | --- | --- |
| ![Lista](docs/lista.png) | ![Estatísticas](docs/estatisticas.png) | ![Tema escuro](docs/escuro.png) |

## Stack

- React 18, TypeScript, Vite
- Zustand 5 (com persistência em `localStorage`)
- @dnd-kit (core, sortable, utilities)
- Vitest + Testing Library
- ESLint (typescript-eslint, react-hooks)
- GitHub Actions (CI)

## Estrutura de pastas

```
src/
├── components/   # Kanban, lista, estatísticas, diálogos, sidebar, toolbar
├── hooks/        # atalhos de teclado, tema, media query, toasts
├── store/        # store Zustand (taskStore, themeStore) e dados de exemplo
├── types/        # tipos do domínio (Task, Project, Filters…)
├── utils/        # datas, filtros/ordenação, estatísticas, constantes
└── test/         # setup do Vitest
```

## Como rodar

Requer Node.js 20 ou superior.

```bash
npm install
npm run dev      # servidor de desenvolvimento em http://localhost:5173
npm test         # executa os testes
npm run lint     # verifica o código com ESLint
npm run build    # gera a build de produção em dist/
npm run preview  # serve a build localmente
```

> Os dados ficam salvos no `localStorage` do navegador. Para voltar aos dados de exemplo, limpe o armazenamento do site.

## Licença

Projeto de portfólio, uso livre para estudo.
