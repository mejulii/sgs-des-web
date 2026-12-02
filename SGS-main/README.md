# SGS - Sistema de Gerenciamento de Solicitações

Projeto da disciplina Projeto e Prática II, evoluído para a avaliação de Programação Web.
Componentes da equipe: Juliana Menezes e Nicolas Arthur.

Tecnologias: HTML, CSS (Bootstrap 5), JavaScript, Node.js, Express, Sequelize, Handlebars e banco PostgreSQL remoto (Supabase).

## Como rodar

1. Crie um projeto no Supabase (supabase.com) e copie a URI do **Session pooler** em *Connect*.
2. Copie `.env.example` para `.env` e preencha `DATABASE_URL` (troque `[YOUR-PASSWORD]` pela senha do banco) e `SESSION_SECRET`.
3. Instale e popule o banco:

```
npm install
npm run seed
npm start
```

4. Acesse http://localhost:3000

Usuários criados pelo seed:

| Tipo | E-mail | Senha |
|---|---|---|
| Administrador | admin@sgs.com | admin123 |
| Solicitante | solicitante@sgs.com | 123456 |

## Models e associações

| Model | Relação |
|---|---|
| Usuario | 1-1 com Perfil; N-1 com Setor; 1-N com Solicitacao |
| Perfil | 1-1 com Usuario |
| Setor | 1-N com Usuario |
| Categoria | 1-N com Solicitacao |
| Solicitacao | N-N com Fornecedor (tabela SolicitacaoFornecedor); 1-N com Movimentacao |
| Fornecedor | N-N com Solicitacao |
| Movimentacao | N-1 com Solicitacao e com Usuario (responsável) |

## Organização do código

- `config/` conexão com o banco, permissões (autorização) e descrição dos CRUDs
- `model/` models do Sequelize e associações (`index.js`)
- `controllers/` regras de cada tela
- `routes/` rotas, cada uma protegida por `autorizar(recurso, acao)`
- `middlewares/` login e autorização
- `views/` telas Handlebars com Bootstrap

## Autorização

O arquivo `config/permissoes.js` define o que cada tipo de usuário pode fazer em cada recurso.
O middleware `autorizar` bloqueia a rota (erro 403) e o menu só mostra o que o usuário pode acessar.
O administrador acessa tudo; o solicitante só cria, edita e acompanha as próprias solicitações.
