/*
 * MiniProj2 — a mesma API consultada com a biblioteca axios, para comparar com o fetch nativo.
 * Com o servidor a correr (npm start):
 *
 *   npm run api-axios
 *
 * Diferenças em relação ao fetch (ver api-test.js):
 *  - o axios converte o JSON automaticamente (response.data), sem response.json();
 *  - um código 4xx ou 5xx rejeita a promessa, por isso os erros tratam-se no catch;
 *  - o cabeçalho de autenticação pode ficar definido uma vez numa instância (axios.create).
 */
const axios = require("axios");

const api = axios.create({ baseURL: process.env.API_URL || "http://localhost:8080" });

const show = (label, data) => console.log(`\n# ${label}\n${JSON.stringify(data, null, 2)}`);

const main = async () => {
    // Login: o token chega no cabeçalho Authorization
    const login = await api.post("/auth", { username: "admin", password: "admin" });
    api.defaults.headers.common.Authorization = login.headers.authorization;

    // Lista de patrocinadores com os animais (populate): só os campos principais
    const sponsors = await api.get("/sponsors");
    show(
        "GET /sponsors",
        sponsors.data.body.map(s => ({ name: s.name, level: s.level, animals: s.animals.map(a => a.name) }))
    );

    // Filtro por query string
    const gold = await api.get("/sponsors", { params: { level: "gold" } });
    show("GET /sponsors?level=gold", gold.data.body.map(s => s.name));

    // Especialistas de um animal: os do grupo e os que o acompanham diretamente
    const animals = (await api.get("/animals")).data.body;
    const animal = animals.find(a => a.name.normalize("NFD").replace(/[̀-ͯ]/g, "") === "leao") || animals[0];
    const experts = await api.get(`/animals/${animal._id}/experts`);
    show(`GET /animals/${animal._id}/experts (${animal.name})`, experts.data.body.map(e => ({ name: e.name, scope: e.scope })));

    // Erro de validação: com axios, chega ao catch com error.response
    try {
        await api.post("/experts", { name: "Sem âmbito" });
    } catch (error) {
        show(`POST /experts incompleto -> ${error.response.status}`, error.response.data.body.map(e => `${e.param}: ${e.msg}`));
    }
};

main().catch(error => {
    console.error(error.response ? error.response.data : error.message);
    process.exitCode = 1;
});
