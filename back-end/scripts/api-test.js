/*
 * MiniProj2 — teste da API com fetch nativo (Node 18 ou superior).
 * Com o servidor a correr (npm start) e os dados de exemplo (npm run seed):
 *
 *   npm run api-test
 *
 * Mostra cada pedido, o código HTTP obtido e o esperado.
 */
const API = process.env.API_URL || "http://localhost:8080";
let token = "";
let failures = 0;
// Sufixo para os e-mails, para o teste poder ser repetido
const run = Date.now();

const call = async (method, path, body, expected) => {
    const response = await fetch(API + path, {
        method,
        headers: { "Content-Type": "application/json", Authorization: token },
        body: body === undefined ? undefined : JSON.stringify(body)
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : {};
    const ok = response.status === expected;
    if (!ok) failures++;
    console.log(`${ok ? "OK  " : "FAIL"} ${method.padEnd(6)} ${path.padEnd(45)} ${response.status} (esperado ${expected}) ${data.code || ""}`);
    return { response, data };
};

const main = async () => {
    // Login: o token chega no cabeçalho Authorization da resposta
    const login = await call("POST", "/auth", { username: "admin", password: "admin" }, 200);
    token = login.response.headers.get("Authorization");

    const animals = (await call("GET", "/animals", undefined, 200)).data.body;
    const lion = animals.find(a => a.name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase() === "leao") || animals[0];
    const other = animals.find(a => a._id !== lion._id);

    // ---------- Patrocinadores ----------
    await call("GET", "/sponsors", undefined, 200);
    await call("GET", "/sponsors?level=gold", undefined, 200);

    const sponsor = {
        name: "Fundação Mar Azul",
        type: "nonprofit",
        level: "silver",
        animals: [lion._id, other._id],
        start_date: "2026-11-01",
        email: `contacto.${run}@marazul.example`,
        website: "https://marazul.example",
        message: "Patrocinador criado pelo teste da API."
    };
    const created = await call("POST", "/sponsors", sponsor, 201);
    const id = created.data.body._id;
    console.log("     Location:", created.response.headers.get("Location"));

    await call("POST", "/sponsors", sponsor, 409); // e-mail repetido
    await call("POST", "/sponsors", { ...sponsor, email: "outro@marazul.example", animals: [] }, 400);
    await call("POST", "/sponsors", { ...sponsor, email: "outro@marazul.example", level: "platinum" }, 400);
    await call("POST", "/sponsors", { ...sponsor, email: "outro@marazul.example", animals: ["000000000000000000000000"] }, 400);
    await call("GET", `/sponsors/${id}`, undefined, 200);

    // PUT com o registo completo; sem website, o campo é removido
    const { website, ...withoutWebsite } = sponsor;
    const updated = await call("PUT", `/sponsors/${id}`, { ...withoutWebsite, level: "gold", _id: id, __v: 99 }, 200);
    console.log("     nível:", updated.data.body.level, "| website:", updated.data.body.website, "| __v:", updated.data.body.__v);
    await call("PUT", `/sponsors/${id}`, { level: "gold" }, 400); // registo incompleto

    await call("GET", `/animals/${lion._id}/sponsors`, undefined, 200);
    await call("DELETE", `/sponsors/${id}`, undefined, 200);
    await call("GET", `/sponsors/${id}`, undefined, 404);
    await call("DELETE", `/sponsors/${id}`, undefined, 404);
    await call("GET", "/sponsors/abc", undefined, 400);

    // ---------- Especialistas ----------
    await call("GET", "/experts", undefined, 200);
    await call("GET", `/experts?group=${encodeURIComponent(lion.group)}`, undefined, 200);

    const expert = {
        name: "Helena Cossa",
        title: "phd",
        specialty: "Conservação",
        scope: "group",
        group: lion.group,
        institution: "Universidade de exemplo",
        email: `helena.${run}@ue.example`
    };
    const createdExpert = await call("POST", "/experts", expert, 201);
    const expertId = createdExpert.data.body._id;

    await call("POST", "/experts", { ...expert, email: "x1@ue.example", group: undefined }, 400); // falta o grupo
    await call("POST", "/experts", { ...expert, email: "x2@ue.example", group: "dinossauro" }, 400); // grupo inexistente
    await call("POST", "/experts", { ...expert, email: "x3@ue.example", animals: [lion._id] }, 400); // grupo e animais
    await call("POST", "/experts", { ...expert, email: "x4@ue.example", scope: "animals", group: undefined }, 400); // sem animais
    await call("POST", "/experts", { ...expert, email: "x5@ue.example", scope: "everything" }, 400);

    // Mudar o âmbito para animais específicos: o grupo deixa de existir no registo
    const changed = await call("PUT", `/experts/${expertId}`, { ...expert, scope: "animals", group: "", animals: [other._id] }, 200);
    console.log("     âmbito:", changed.data.body.scope, "| grupo:", changed.data.body.group, "| animais:", changed.data.body.animals.map(a => a.name));

    const ofLion = await call("GET", `/animals/${lion._id}/experts`, undefined, 200);
    console.log(`     especialistas de ${lion.name}:`, ofLion.data.body.map(e => `${e.name} (${e.scope})`).join(", "));

    await call("DELETE", `/experts/${expertId}`, undefined, 200);
    await call("GET", "/animals/000000000000000000000000/experts", undefined, 404);

    // ---------- Autenticação ----------
    const saved = token;
    token = "";
    await call("GET", "/sponsors", undefined, 401);
    token = "abc";
    await call("GET", "/experts", undefined, 401);
    token = saved;

    console.log(failures === 0 ? "\nTodos os pedidos devolveram o código esperado." : `\n${failures} pedido(s) com código inesperado.`);
    process.exitCode = failures === 0 ? 0 : 1;
};

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
