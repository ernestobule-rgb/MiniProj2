# MiniProj2 — Animalec com Patrocinadores e Especialistas

Unidade curricular **Programação Web Avançada**\
Mestrado em Engenharia Informática e Tecnologia Web — Universidade Aberta

**Autor:** José Ernesto Constantino Bule

## Objetivo

Replicar localmente o Animalec, a aplicação do livro recomendado (Queirós & Portela, 2020), e acrescentar-lhe as duas entidades planeadas na Tarefa 3.1 b) ([repositório](https://github.com/ernestobule-rgb/Tarefa_3.1b)):

- **Patrocinadores** (*sponsors*): entidades que apoiam um ou mais animais;
- **Especialistas** (*experts*): especialistas científicos que acompanham todo um grupo de animais ou apenas animais escolhidos.

| Parte | Tecnologia | Endereço |
| --- | --- | --- |
| Back-end (API REST) | Node.js, Express, Mongoose, express-validator, JWT | `http://localhost:8080` |
| Front-end | Vue 2, Vue Router, Vuex, BootstrapVue | `http://localhost:8081` |
| Base de dados | MongoDB local | `mongodb://127.0.0.1:27017/test` |

## O que foi acrescentado

| Camada | Patrocinadores | Especialistas |
| --- | --- | --- |
| Modelo (Mongoose) | `models/sponsor.model.js` | `models/expert.model.js` |
| Mensagens | `messages/sponsor.messages.js` | `messages/expert.messages.js` |
| Controlador | `controllers/sponsor.controller.js` | `controllers/expert.controller.js` |
| Rotas e validação | `routes/sponsor.routes.js` | `routes/expert.routes.js` |
| Serviço (fetch) | `src/api/sponsor.service.js` | `src/api/expert.service.js` |
| Módulo Vuex | `src/store/sponsors/` | `src/store/experts/` |
| Vistas | `src/views/sponsors/` (lista, adicionar, editar) | `src/views/experts/` (lista, adicionar, editar) |
| Formulário | `src/components/SponsorForm.vue` | `src/components/ExpertForm.vue` |

Componentes partilhados: `AnimalPicker.vue` (escolha de animais por grupo) e `RecordAvatar.vue` (logótipo ou fotografia, com as iniciais quando não há imagem).

Integração com o que já existia:

- **Página de administração:** dois cartões novos, Patrocinadores e Especialistas, com o número de registos;
- **Listas:** ordenação por nome, pesquisa, filtro (nível nos patrocinadores, grupo nos especialistas), contador "N de M" e ações EDITAR, VER e REMOVER, com confirmação antes de remover;
- **Formulários:** validação no navegador, com um resumo de erros no topo; no especialista, o âmbito mostra a lista de grupos ou a lista de animais;
- **Gestão de animais:** a ficha (VER) de cada animal mostra os patrocinadores e os especialistas;
- **Página pública do animal** (`/animals/:animalId`): secções Patrocinadores e Especialistas.

## Estrutura do repositório

```text
MiniProj2/
├── README.md
├── back-end/                   # API do livro + novas entidades
│   ├── config/config.js        # base de dados local, sem credenciais
│   ├── controllers/  messages/  models/  routes/
│   └── scripts/
│       ├── seed.js             # dados de exemplo (npm run seed)
│       ├── api-test.js         # teste da API com fetch (npm run api-test)
│       └── api-axios.js        # a mesma API com axios (npm run api-axios)
├── front-end/                  # aplicação Vue do livro + novas vistas
└── postman/
    └── MiniProj2.postman_collection.json
```

## Instalação e execução

Requisitos: [Node.js](https://nodejs.org) 18 ou superior (testado com a versão 22) e [MongoDB Community Server](https://www.mongodb.com/try/download/community) a correr na máquina local. O Studio 3T é opcional.

### 1. Base de dados

O back-end liga-se a `mongodb://127.0.0.1:27017/test`. Para usar outra base de dados, define-se a variável de ambiente `MONGODB_URI`.

Há duas formas de ter dados:

- **Cópia da base de dados do livro:** no Studio 3T, copiar as coleções `animals`, `users`, `quizzes`, `questions` e `user_levels` para a base de dados `test` local;
- **Dados de exemplo:** o passo 2 cria o utilizador `admin` e, se a coleção `animals` estiver vazia, oito animais de exemplo.

### 2. Back-end

```bash
cd back-end
npm install
npm run seed      # admin/admin, animais (se faltarem), 3 patrocinadores e 4 especialistas fictícios
npm start         # http://localhost:8080
```

O `npm run seed` só acrescenta o que falta. Com `npm run seed -- --reset`, apaga os patrocinadores e especialistas existentes e cria os de exemplo de novo.

### 3. Front-end

Noutro terminal:

```bash
cd front-end
npm install
npm run serve     # http://localhost:8081
```

Entrar com o utilizador **`admin`** e a palavra-passe **`admin`** e abrir **ADMIN** na barra de navegação.

### 4. Testar a API (opcional)

Com o back-end a correr:

```bash
cd back-end
npm run api-test    # 31 pedidos com fetch; cada linha mostra o código obtido e o esperado
npm run api-axios   # consultas com a biblioteca axios
```

A coleção `postman/MiniProj2.postman_collection.json` importa-se no Postman (File › Import) e corre-se pela ordem: o login guarda o token, e os pedidos seguintes usam-no.

## API — novas rotas

Todas as rotas exigem o token devolvido pelo login (`POST /auth`), no cabeçalho `Authorization`, como nas rotas do livro. Criar, alterar e remover exige um utilizador do tipo `admin`.

| Método | Rota | Descrição | Respostas |
| --- | --- | --- | --- |
| GET | `/sponsors` | Lista, ordenada por nome. Filtros: `type`, `level`, `animal` | 200 |
| POST | `/sponsors` | Cria um patrocinador | 201, 400, 403, 409 |
| GET | `/sponsors/:id` | Obtém um patrocinador | 200, 400, 404 |
| PUT | `/sponsors/:id` | Substitui o registo (registo completo) | 200, 400, 403, 404, 409 |
| DELETE | `/sponsors/:id` | Remove | 200, 400, 403, 404 |
| GET | `/experts` | Lista, ordenada por nome. Filtros: `scope`, `group`, `title` | 200 |
| POST | `/experts` | Cria um especialista | 201, 400, 403, 409 |
| GET | `/experts/:id` | Obtém um especialista | 200, 400, 404 |
| PUT | `/experts/:id` | Substitui o registo (registo completo) | 200, 400, 403, 404, 409 |
| DELETE | `/experts/:id` | Remove | 200, 400, 403, 404 |
| GET | `/animals/:id/sponsors` | Patrocinadores de um animal | 200, 400, 404 |
| GET | `/animals/:id/experts` | Especialistas que acompanham um animal | 200, 400, 404 |

Sem token, ou com um token inválido, todas devolvem 401.

| Código | Significado |
| --- | --- |
| 200 / 201 | Sucesso; o corpo (`body`) traz o registo ou a lista. O 201 inclui o cabeçalho `Location` |
| 400 | Dados ou identificador inválidos; `body` traz a lista de erros (`param`, `msg`) |
| 401 | Token em falta ou inválido |
| 403 | A operação exige um administrador |
| 404 | Registo ou animal inexistente |
| 409 | Já existe um registo com o mesmo e-mail |

As respostas seguem o formato das mensagens do livro (`http`, `code`, `type`, `body`). Os animais de cada registo vêm com `name`, `group` e `links` (`populate`).

### Patrocinador

```json
{
  "name": "Fundação Mar Azul",
  "type": "nonprofit",
  "level": "silver",
  "animals": ["<id do animal>"],
  "start_date": "2026-11-01",
  "email": "contacto@marazul.example",
  "website": "https://marazul.example",
  "logo": "",
  "message": "Protegemos rios e zonas húmidas."
}
```

| Campo | Regra |
| --- | --- |
| `name` | Obrigatório, até 80 caracteres |
| `type` | `company`, `nonprofit` ou `individual` |
| `level` | `bronze`, `silver` ou `gold` |
| `animals` | Pelo menos um identificador de um animal existente |
| `start_date` | Data (ISO 8601) |
| `email` | E-mail válido e único |
| `website`, `logo` | Opcionais; URL |
| `message` | Opcional, até 300 caracteres |

### Especialista

```json
{
  "name": "Helena Cossa",
  "title": "phd",
  "specialty": "Conservação",
  "scope": "group",
  "group": "mamífero",
  "animals": [],
  "institution": "Universidade de exemplo",
  "country": "Moçambique",
  "email": "helena.cossa@ue.example",
  "profile": "",
  "photo": "",
  "biography": ""
}
```

| Campo | Regra |
| --- | --- |
| `name` | Obrigatório, até 80 caracteres |
| `title` | `bachelor`, `master` ou `phd` |
| `specialty`, `institution` | Obrigatórios |
| `scope` | `group` (todo o grupo) ou `animals` (animais específicos) |
| `group` | Obrigatório só com `scope = "group"`; tem de ser um grupo que exista nos animais |
| `animals` | Obrigatório só com `scope = "animals"`: pelo menos um animal existente |
| `email` | E-mail válido e único |
| `country` | Opcional |
| `profile`, `photo` | Opcionais; URL |
| `biography` | Opcional, até 400 caracteres |

Com `scope = "group"`, a lista `animals` tem de vir vazia; com `scope = "animals"`, o `group` tem de vir vazio. Um especialista fica ligado ao grupo ou aos animais, nunca aos dois.

## Decisões de implementação

| Decisão | Concretização |
| --- | --- |
| Âmbito do especialista | Campo `scope`. A validação condicional fica nas regras do express-validator da rota (`.if(body("scope").equals(...))`), partilhadas pelo POST e pelo PUT |
| PUT com o registo completo | O cliente envia todos os campos; o servidor valida-os com as mesmas regras do POST e grava com `findOneAndUpdate`. Os campos opcionais ausentes são removidos (`$unset`). A resposta é 200 com o registo atualizado |
| Especialistas de um animal | Uma só consulta: `$or` entre `{ scope: "group", group: <grupo do animal> }` e `{ scope: "animals", animals: <id do animal> }`. Um animal registado mais tarde num grupo fica logo associado aos especialistas desse grupo |
| Grupos | O formulário de especialista apresenta os grupos que existem nos animais, e a API só aceita esses valores; assim, o valor gravado coincide sempre com o campo `group` dos animais |
| Campos aceites | O controlador grava apenas os campos do modelo; `_id`, `__v` e outros campos enviados pelo cliente são ignorados |
| Filtros nas listas | Só se aceitam valores de texto nos filtros da *query string*, para impedir operadores como `level[$ne]=x` |
| Código 400 | Dados inválidos devolvem 400 (as rotas do livro usam 406) |
| Mensagens | Cada resposta usa uma cópia da mensagem (`{ ...mensagem, body }`), sem alterar o objeto partilhado do módulo de mensagens |
| Remoção de um animal | Ao remover um animal, o seu identificador sai das listas `animals` dos patrocinadores e especialistas |
| Valores e etiquetas | A API guarda códigos em inglês (`gold`, `phd`); o front-end mostra as etiquetas em português (`src/labels.js`) |

## Alterações ao código original

| Ficheiro | Alteração | Motivo |
| --- | --- | --- |
| `back-end/config/config.js` | URI da base de dados local e credenciais de e-mail lidas de variáveis de ambiente (`MONGODB_URI`, `EMAIL_USER`, `EMAIL_PASS`) | O repositório é público e não deve conter palavras-passe |
| `back-end/controllers/auth.controller.js` | `checkAdmin`; token mal formado devolve 401 | Proteção das operações de escrita; antes, um token mal formado provocava um erro 500 |
| `back-end/routes/animal.routes.js`, `animal.controller.js`, `init/router.js` | Rotas novas e limpeza das ligações ao remover um animal | Integração das novas entidades |
| `front-end/src/api/config.js` | `API_URL` passa a `http://localhost:8080` (ou `VUE_APP_API_URL`) | O servidor original no Heroku já não está disponível |
| `front-end/vue.config.js` | Substituição do algoritmo `md4` por `sha256` e porta 8081 | O Node 17+ não suporta `md4` por omissão (erro `ERR_OSSL_EVP_UNSUPPORTED`) |
| `front-end/src/store/auth/auth.module.js` | O token e o perfil são gravados com as chaves que o estado inicial lê (`user_token`, `user_profile`) | Antes, a sessão perdia-se ao recarregar a página |
| `front-end/public/index.html` | Caminho absoluto para `css/animalec.css` | Em rotas como `/admin/sponsors`, o caminho relativo deixava a página sem estilos ao recarregar |
| `front-end/src/views/Admin.vue`, `AdminOptionBox.vue`, `views/animals/ListAnimals.vue`, `views/Animal.vue` | Cartões, contagens e secções novas | Integração das novas entidades |

## Testes realizados

- `npm run api-test`: 31 pedidos com fetch, incluindo os casos de erro (400, 401, 404, 409); todos devolvem o código esperado;
- coleção Postman, executada com o Newman: 20 pedidos e 22 asserções, sem falhas, em duas execuções seguidas;
- percursos no navegador: entrar como administrador, adicionar, editar (também depois de recarregar a página), ver e remover patrocinadores e especialistas; formulário vazio; e-mail repetido; filtro por grupo; ficha de um animal na gestão de animais e na página pública;
- utilizador do tipo `user`: consegue consultar, mas criar devolve 403.

## Créditos

- Código original do Animalec: Queirós, R., & Portela, F. (2020). *Desenvolvimento Avançado para a Web: Do front-end ao back-end*. FCA. Repositório de referência: [github.com/josthelvish/Animalec](https://github.com/josthelvish/Animalec) (commit "original fca code").
- Planeamento das novas entidades: Tarefa 3.1 b), [github.com/ernestobule-rgb/Tarefa_3.1b](https://github.com/ernestobule-rgb/Tarefa_3.1b).
- Os patrocinadores, especialistas, e-mails e endereços dos dados de exemplo são fictícios (domínio reservado `.example`).
