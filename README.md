# MiniProj2 — Animalec: Patrocinadores e Especialistas

Unidade curricular **Programação Web Avançada**\
Mestrado em Engenharia Informática e Tecnologia Web — Universidade Aberta

**Autor:** José Ernesto Constantino Bule

O Animalec é a aplicação pedagógica sobre animais desenvolvida no livro recomendado da unidade curricular (Queirós & Portela, 2020). Este repositório contém a aplicação completa, com back-end e front-end, alargada com duas entidades novas planeadas na Tarefa 3.1 b) ([wireframes, mockups e protótipo](https://github.com/ernestobule-rgb/Tarefa_3.1b)):

- **Patrocinadores** (*sponsors*): empresas, organizações ou particulares que apoiam um ou mais animais;
- **Especialistas** (*experts*): especialistas científicos que acompanham todo um grupo de animais (por exemplo, as aves) ou apenas animais escolhidos (por exemplo, o leão e o tigre).

| Parte | Tecnologia | Endereço local |
| --- | --- | --- |
| API REST | Node.js, Express, Mongoose, express-validator, JWT | `http://localhost:8080` |
| Aplicação web | Vue 2, Vue Router, Vuex, BootstrapVue | `http://localhost:8081` |
| Base de dados | MongoDB | `mongodb://127.0.0.1:27017/test` |

## Funcionalidades novas

### Back-office do administrador

- **Barra de navegação:** opção **SAIR**, que termina a sessão (com confirmação) a partir de qualquer página, tanto para o administrador como para os outros utilizadores.
- **Página de gestão:** dois cartões novos, **Patrocinadores** e **Especialistas**, ao lado dos de utilizadores, animais, quizzes e questões, cada um com o número de registos.
- **Listas:**
  - tabela ordenável por nome, com logótipo ou fotografia (ou as iniciais, quando não há imagem);
  - pesquisa por texto;
  - filtro por nível (patrocinadores) ou por grupo de animais (especialistas);
  - contador de resultados ("N de M") e mensagem própria quando a pesquisa não encontra registos;
  - ações **EDITAR**, **VER** (ficha numa janela modal) e **REMOVER** (com confirmação).
- **Formulários de adicionar e editar:**
  - campos agrupados por tema (Identificação, Patrocínio ou Âmbito, Contactos);
  - escolha de animais organizada por grupo;
  - validação no navegador, com um resumo dos erros no topo do formulário;
  - no especialista, a escolha do **âmbito** mostra a lista de grupos ou a lista de animais, e o formulário indica os animais que pertencem ao grupo escolhido.
- **Gestão de animais:** a ficha de cada animal (VER) apresenta os seus patrocinadores e os especialistas que o acompanham.

### Página do animal

A página pública de cada animal (`/animals/:animalId`) passa a ter duas secções:

- **Patrocinadores:** nome, ligação ao website, nível e mensagem;
- **Especialistas:** título académico, especialidade, instituição e a forma como acompanham o animal (pelo grupo ou como animal específico).

### API REST

- CRUD completo de patrocinadores e de especialistas;
- consulta dos patrocinadores e dos especialistas de um animal;
- validação de todos os dados no servidor, com mensagens de erro por campo;
- operações de escrita reservadas ao administrador.

## Modelo de dados

```mermaid
erDiagram
    SPONSOR }o--|{ ANIMAL : "apoia (animals)"
    EXPERT }o--o{ ANIMAL : "acompanha (scope = animals)"
    EXPERT }o..o{ ANIMAL : "acompanha todo o grupo (scope = group)"
```

Um patrocinador apoia um ou mais animais, e um animal pode ter vários patrocinadores (relação N:N). Um especialista liga-se aos animais de uma de duas formas, consoante o **âmbito** (`scope`):

- **`group`:** acompanha todos os animais de um grupo, incluindo os que venham a ser registados mais tarde;
- **`animals`:** acompanha apenas os animais escolhidos.

### Patrocinador (`sponsors`)

| Campo | Tipo | Regra |
| --- | --- | --- |
| `name` | Texto | Obrigatório, até 80 caracteres |
| `type` | Lista fechada | `company` (Empresa), `nonprofit` (Organização sem fins lucrativos), `individual` (Particular) |
| `level` | Lista fechada | `bronze`, `silver` (Prata), `gold` (Ouro) |
| `animals` | Lista de animais | Pelo menos um animal existente |
| `start_date` | Data | Obrigatório ("Patrocinador desde") |
| `email` | E-mail | Obrigatório e único |
| `website`, `logo` | URL | Opcionais |
| `message` | Texto | Opcional, até 300 caracteres |

### Especialista (`experts`)

| Campo | Tipo | Regra |
| --- | --- | --- |
| `name` | Texto | Obrigatório, até 80 caracteres |
| `title` | Lista fechada | `bachelor` (Licenciado/a), `master` (Mestre), `phd` (Doutor/a) |
| `specialty` | Texto | Obrigatório (por exemplo, Ornitologia) |
| `scope` | `group` ou `animals` | Obrigatório |
| `group` | Texto | Obrigatório só com `scope = group`; tem de ser um grupo existente nos animais |
| `animals` | Lista de animais | Obrigatório só com `scope = animals`: pelo menos um animal existente |
| `institution` | Texto | Obrigatório |
| `country` | Texto | Opcional |
| `email` | E-mail | Obrigatório e único |
| `profile`, `photo` | URL | Opcionais (perfil científico, como ORCID, e fotografia) |
| `biography` | Texto | Opcional, até 400 caracteres |

Um especialista nunca fica ligado ao grupo e aos animais ao mesmo tempo: com `scope = group`, a lista `animals` vem vazia; com `scope = animals`, o campo `group` vem vazio.

Na base de dados guardam-se códigos (`gold`, `phd`); a interface apresenta as etiquetas em português.

## API REST

Todas as rotas exigem o token obtido no login (`POST /auth`), enviado no cabeçalho `Authorization`, como nas restantes rotas do Animalec. Criar, alterar e remover exige um utilizador do tipo `admin`.

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/sponsors` | Lista ordenada por nome; filtros opcionais `type`, `level` e `animal` |
| POST | `/sponsors` | Cria um patrocinador |
| GET | `/sponsors/:id` | Obtém um patrocinador |
| PUT | `/sponsors/:id` | Atualiza um patrocinador (registo completo) |
| DELETE | `/sponsors/:id` | Remove um patrocinador |
| GET | `/experts` | Lista ordenada por nome; filtros opcionais `scope`, `group` e `title` |
| POST | `/experts` | Cria um especialista |
| GET | `/experts/:id` | Obtém um especialista |
| PUT | `/experts/:id` | Atualiza um especialista (registo completo) |
| DELETE | `/experts/:id` | Remove um especialista |
| GET | `/animals/:id/sponsors` | Patrocinadores de um animal |
| GET | `/animals/:id/experts` | Especialistas que acompanham um animal |

| Código | Significado |
| --- | --- |
| 200 | Sucesso; `body` contém o registo ou a lista |
| 201 | Registo criado; `body` contém o registo e o cabeçalho `Location` indica o seu endereço |
| 400 | Dados ou identificador inválidos; `body` contém a lista de erros por campo (`param`, `msg`) |
| 401 | Token em falta ou inválido |
| 403 | Operação reservada ao administrador |
| 404 | Patrocinador, especialista ou animal inexistente |
| 409 | Já existe um registo com o mesmo e-mail |

As respostas seguem o formato das mensagens do Animalec (`http`, `code`, `type`, `body`). Cada patrocinador ou especialista vem acompanhado dos dados principais dos seus animais (`name`, `group` e `links`).

**Exemplo — criar um especialista que acompanha todo o grupo dos mamíferos:**

```http
POST /experts
Authorization: <token>
Content-Type: application/json

{
  "name": "Helena Cossa",
  "title": "phd",
  "specialty": "Conservação",
  "scope": "group",
  "group": "mamifero",
  "animals": [],
  "institution": "Universidade de exemplo",
  "email": "helena.cossa@ue.example"
}
```

### Comportamento da API

| Tema | Comportamento |
| --- | --- |
| Validação | Regras do express-validator em cada rota, iguais no POST e no PUT. A validação do especialista é condicional: depende do âmbito (`scope`) |
| Atualização (PUT) | O cliente envia o registo completo. Os campos opcionais ausentes são removidos do registo, e a resposta devolve o registo atualizado |
| Especialistas de um animal | Uma só consulta reúne os especialistas do grupo do animal e os que o acompanham diretamente (`$or`) |
| Campos aceites | Só se gravam os campos do modelo; `_id`, `__v` ou outros campos enviados pelo cliente são ignorados |
| Filtros | Só se aceitam valores de texto na *query string*, o que impede operadores como `level[$ne]=x` |
| Remoção de um animal | O animal sai automaticamente das listas dos patrocinadores e especialistas |

## Organização do código

O repositório contém todos os ficheiros do projeto original do livro e os ficheiros desenvolvidos no MiniProj2. As pastas `node_modules`, criadas pelo `npm install`, não fazem parte do repositório.

Legenda: **[novo]** ficheiro ou pasta criados no MiniProj2; **[alterado]** ficheiro do livro modificado no MiniProj2; sem marca, ficheiro do livro sem alterações.

```text
MiniProj2/
├── back-end/
│   ├── assets/
│   │   └── images/
│   │       ├── logo.png
│   │       └── logo_email.png
│   ├── config/
│   │   └── config.js  [alterado]
│   ├── controllers/
│   │   ├── animal.controller.js  [alterado]
│   │   ├── auth.controller.js  [alterado]
│   │   ├── email.controller.js
│   │   ├── expert.controller.js  [novo]
│   │   ├── home.controller.js
│   │   ├── question.controller.js
│   │   ├── quiz.controller.js
│   │   ├── sponsor.controller.js  [novo]
│   │   ├── user.controller.js
│   │   └── userlevel.controller.js
│   ├── init/
│   │   ├── db.js
│   │   ├── middleware.js
│   │   └── router.js  [alterado]
│   ├── messages/
│   │   ├── animal.messages.js
│   │   ├── auth.messages.js  [alterado]
│   │   ├── email.messages.js
│   │   ├── expert.messages.js  [novo]
│   │   ├── question.messages.js
│   │   ├── quiz.messages.js
│   │   ├── sponsor.messages.js  [novo]
│   │   ├── user.messages.js
│   │   └── userlevel.messages.js
│   ├── models/
│   │   ├── animal.model.js
│   │   ├── expert.model.js  [novo]
│   │   ├── question.model.js
│   │   ├── quiz.model.js
│   │   ├── sponsor.model.js  [novo]
│   │   ├── user.model.js
│   │   └── userlevel.model.js
│   ├── routes/
│   │   ├── animal.routes.js  [alterado]
│   │   ├── auth.routes.js
│   │   ├── common.validators.js  [novo]
│   │   ├── email.routes.js
│   │   ├── expert.routes.js  [novo]
│   │   ├── home.routes.js
│   │   ├── question.routes.js
│   │   ├── quiz.routes.js
│   │   ├── sponsor.routes.js  [novo]
│   │   ├── user.routes.js
│   │   └── userlevel.routes.js
│   ├── scripts/  [novo]
│   │   ├── api-axios.js  [novo]
│   │   ├── api-test.js  [novo]
│   │   ├── reset-admin.js  [novo]
│   │   └── seed.js  [novo]
│   ├── views/
│   │   ├── email.hbs
│   │   └── home.hbs
│   ├── .gitignore
│   ├── app.js
│   ├── package-lock.json  [alterado]
│   ├── package.json  [alterado]
│   ├── Procfile
│   └── README.md
├── front-end/
│   ├── db/
│   │   ├── db copy.json
│   │   └── db.json
│   ├── public/
│   │   ├── css/
│   │   │   ├── all.css
│   │   │   └── animalec.css
│   │   ├── js/
│   │   │   ├── animalec.js
│   │   │   ├── bootstrap.bundle.js
│   │   │   ├── jquery.easing.js
│   │   │   └── jquery.js
│   │   ├── animalec.ico
│   │   └── index.html  [alterado]
│   ├── src/
│   │   ├── api/
│   │   │   ├── animal.service.js
│   │   │   ├── auth.service.js
│   │   │   ├── config.js  [alterado]
│   │   │   ├── email.service.js
│   │   │   ├── expert.service.js  [novo]
│   │   │   ├── question.service.js
│   │   │   ├── quiz.service.js
│   │   │   ├── request.js  [novo]
│   │   │   ├── sponsor.service.js  [novo]
│   │   │   └── user.service.js
│   │   ├── assets/
│   │   │   ├── avatars/
│   │   │   │   ├── cao.png
│   │   │   │   ├── leao.png
│   │   │   │   ├── macaco.png
│   │   │   │   ├── sapo.png
│   │   │   │   └── tigre.png
│   │   │   ├── animalec.png
│   │   │   ├── animalec2.png
│   │   │   └── animalec_line.png
│   │   ├── components/
│   │   │   ├── AdminOptionBox.vue  [alterado]
│   │   │   ├── Animal.vue
│   │   │   ├── AnimalPicker.vue  [novo]
│   │   │   ├── ExpertForm.vue  [novo]
│   │   │   ├── HeaderPage.vue
│   │   │   ├── NavBar.vue  [alterado]
│   │   │   ├── QuizBox.vue
│   │   │   ├── RecordAvatar.vue  [novo]
│   │   │   └── SponsorForm.vue  [novo]
│   │   ├── router/
│   │   │   └── index.js  [alterado]
│   │   ├── store/
│   │   │   ├── animals/
│   │   │   │   ├── animal.constants.js
│   │   │   │   └── animal.module.js
│   │   │   ├── auth/
│   │   │   │   ├── auth.constants.js
│   │   │   │   └── auth.module.js  [alterado]
│   │   │   ├── experts/  [novo]
│   │   │   │   ├── expert.constants.js  [novo]
│   │   │   │   └── expert.module.js  [novo]
│   │   │   ├── questions/
│   │   │   │   ├── question.constants.js
│   │   │   │   └── question.module.js
│   │   │   ├── quizzes/
│   │   │   │   ├── quiz.constants.js
│   │   │   │   └── quiz.module.js
│   │   │   ├── sponsors/  [novo]
│   │   │   │   ├── sponsor.constants.js  [novo]
│   │   │   │   └── sponsor.module.js  [novo]
│   │   │   ├── users/
│   │   │   │   ├── user.constants.js
│   │   │   │   └── user.module.js
│   │   │   ├── constants.js
│   │   │   ├── index.js  [alterado]
│   │   │   └── module.js
│   │   ├── views/
│   │   │   ├── animals/
│   │   │   │   ├── AddAnimal.vue
│   │   │   │   ├── EditAnimal.vue
│   │   │   │   └── ListAnimals.vue  [alterado]
│   │   │   ├── experts/  [novo]
│   │   │   │   ├── AddExpert.vue  [novo]
│   │   │   │   ├── EditExpert.vue  [novo]
│   │   │   │   └── ListExperts.vue  [novo]
│   │   │   ├── questions/
│   │   │   │   ├── AddQuestion.vue
│   │   │   │   ├── EditQuestion.vue
│   │   │   │   └── ListQuestions.vue
│   │   │   ├── quizzes/
│   │   │   │   ├── AddQuiz.vue
│   │   │   │   ├── EditQuiz.vue
│   │   │   │   └── ListQuizzes.vue
│   │   │   ├── sponsors/  [novo]
│   │   │   │   ├── AddSponsor.vue  [novo]
│   │   │   │   ├── EditSponsor.vue  [novo]
│   │   │   │   └── ListSponsors.vue  [novo]
│   │   │   ├── users/
│   │   │   │   ├── AddUser.vue
│   │   │   │   ├── EditUser.vue
│   │   │   │   └── ListUsers.vue
│   │   │   ├── Admin.vue  [alterado]
│   │   │   ├── Animal.vue  [alterado]
│   │   │   ├── Animals.vue
│   │   │   ├── EditProfile.vue
│   │   │   ├── Error404.vue
│   │   │   ├── Help.vue
│   │   │   ├── Home.vue
│   │   │   ├── Login.vue
│   │   │   ├── Profile.vue
│   │   │   ├── Quiz.vue
│   │   │   ├── Quizzes.vue
│   │   │   ├── Ranking.vue
│   │   │   └── Register.vue
│   │   ├── App.vue
│   │   ├── labels.js  [novo]
│   │   └── main.js
│   ├── .gitignore
│   ├── babel.config.js
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   └── vue.config.js  [alterado]
├── postman/  [novo]
│   └── MiniProj2.postman_collection.json  [novo]
├── .gitignore  [novo]
└── README.md  [novo]
```

As entidades novas seguem a organização do Animalec em cada camada:

| Camada | Responsabilidade |
| --- | --- |
| Modelo | Esquema Mongoose, listas fechadas e referências aos animais |
| Rotas | Endereços, autenticação, permissão de administrador e regras de validação |
| Controlador | Consultas à base de dados e respostas com as mensagens do módulo `messages` |
| Serviço (front-end) | Pedidos à API com `fetch` e tradução dos códigos de erro em mensagens |
| Módulo Vuex | Estado das listas e ações de listar, adicionar, editar e remover |
| Vistas e componentes | Listas, formulários reutilizados em adicionar e editar, e secções na página do animal |

## Instalação e execução

Requisitos: [Node.js](https://nodejs.org) 18 ou superior e [MongoDB Community Server](https://www.mongodb.com/try/download/community) a correr na máquina local.

**1. API** (primeiro terminal):

```bash
cd back-end
npm install
npm run seed      # utilizador admin, animais (se não existirem), patrocinadores e especialistas de exemplo
npm start         # http://localhost:8080
```

**2. Aplicação web** (segundo terminal):

```bash
cd front-end
npm install
npm run serve     # http://localhost:8081
```

Entrar com o utilizador **`admin`** e a palavra-passe **`admin`** e abrir **ADMIN** na barra de navegação.

| Comando (em `back-end`) | Função |
| --- | --- |
| `npm run seed` | Cria o que falta: utilizador `admin`, oito animais de exemplo (só se a coleção estiver vazia), 3 patrocinadores e 4 especialistas |
| `npm run seed -- --reset` | Apaga e volta a criar os patrocinadores e especialistas de exemplo |
| `node scripts/reset-admin.js` | Define a palavra-passe do utilizador `admin` como `admin` |

A base de dados pode ser alterada com a variável de ambiente `MONGODB_URI`, e o endereço da API usado pelo front-end com `VUE_APP_API_URL`.

Os patrocinadores e especialistas de exemplo ligam-se aos animais existentes pelo nome (por exemplo, "leão" corresponde a "Leão-africano"). Todos os nomes, e-mails e endereços de exemplo são fictícios e usam o domínio reservado `.example`.

## Explorar a API

A API pode ser consultada de três formas, todas com JSON:

| Forma | Como usar |
| --- | --- |
| `fetch` nativo | `npm run api-test` (em `back-end`): 31 pedidos, incluindo os casos de erro, com o código obtido e o esperado. A aplicação Vue usa também `fetch` |
| Biblioteca axios | `npm run api-axios`: as mesmas consultas com axios, que converte o JSON automaticamente e trata os códigos 4xx no `catch` |
| Postman | Importar `postman/MiniProj2.postman_collection.json` e correr os pedidos pela ordem: o login guarda o token e a listagem de animais guarda o primeiro animal, usados nos pedidos seguintes. A coleção inclui testes para cada código esperado |

## Créditos

- Código base do Animalec: Queirós, R., & Portela, F. (2020). *Desenvolvimento Avançado para a Web: Do front-end ao back-end*. FCA. Repositório de referência: [github.com/josthelvish/Animalec](https://github.com/josthelvish/Animalec).
- Planeamento das novas entidades: Tarefa 3.1 b), [github.com/ernestobule-rgb/Tarefa_3.1b](https://github.com/ernestobule-rgb/Tarefa_3.1b).
