/*
 * MiniProj2 — dados de exemplo para a base de dados local.
 *
 *   npm run seed            -> só acrescenta o que falta
 *   npm run seed -- --reset -> apaga e volta a criar os patrocinadores e especialistas
 *
 * 1. Cria o utilizador admin (palavra-passe admin) se ainda não existir.
 * 2. Se a coleção animals estiver vazia, cria os animais de exemplo do livro (sem fotografias).
 *    Quem copiou a base de dados do livro para a máquina local mantém os animais originais.
 * 3. Cria patrocinadores e especialistas fictícios ligados aos animais existentes
 *    (cada exemplo indica vários animais e usa os que existirem na base de dados).
 */
const mongoose = require("mongoose");
const CONFIG = require("../config/config");

const reset = process.argv.includes("--reset");

// Compara nomes sem acentos nem maiúsculas ("Leão" = "leao")
const normalize = text =>
    String(text || "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .trim();

const SAMPLE_ANIMALS = [
    { name: "chimpanzé", group: "mamífero", level: 2 },
    { name: "tigre", group: "mamífero", level: 1 },
    { name: "pardal", group: "ave", level: 1 },
    { name: "gato", group: "mamífero", level: 2 },
    { name: "cão", group: "mamífero", level: 1 },
    { name: "leão", group: "mamífero", level: 1 },
    { name: "crocodilo", group: "réptil", level: 3 },
    { name: "rã", group: "anfíbio", level: 2 }
];

// Nomes, contactos e endereços fictícios (domínio reservado .example)
const SAMPLE_SPONSORS = [
    {
        name: "Savana Viva, Lda.", type: "company", level: "gold",
        email: "parcerias@savanaviva.example", website: "https://savanaviva.example",
        start_date: "2025-03-01", animals: ["tigre", "leão"],
        message: "Apoiamos a conservação dos grandes felinos e a educação ambiental."
    },
    {
        name: "Associação Asas Livres", type: "nonprofit", level: "silver",
        email: "geral@asaslivres.example", website: "https://asaslivres.example",
        start_date: "2025-09-15", animals: ["pardal", "águia", "pinguim"],
        message: "Promovemos a observação e a proteção das aves urbanas."
    },
    {
        name: "Associação Rios Limpos", type: "nonprofit", level: "bronze",
        email: "geral@rioslimpos.example",
        start_date: "2026-01-10", animals: ["rã", "truta", "salmão", "crocodilo"],
        message: "Protegemos rios, lagos e as espécies que deles dependem."
    }
];

const SAMPLE_EXPERTS = [
    {
        name: "Marta Sitoe", title: "phd", specialty: "Primatologia", scope: "group", group: "mamífero",
        institution: "Instituto de Investigação Animal (exemplo)", country: "Moçambique",
        email: "marta.sitoe@iia.example", profile: "https://orcid.org/0000-0000-0000-0001",
        biography: "Estuda o comportamento social de primatas em florestas tropicais."
    },
    {
        name: "Rui Fonseca", title: "master", specialty: "Ornitologia", scope: "group", group: "ave",
        institution: "Centro de Estudos das Aves (exemplo)", country: "Portugal",
        email: "rui.fonseca@cea.example",
        biography: "Coordena programas de anilhagem e monitorização de aves migratórias."
    },
    {
        name: "Ana Macuácua", title: "phd", specialty: "Herpetologia", scope: "group", group: "réptil",
        institution: "Museu de História Natural (exemplo)", country: "Moçambique",
        email: "ana.macuacua@mhn.example",
        biography: "Investiga a ecologia de répteis em zonas húmidas."
    },
    {
        // Âmbito "animais específicos": acompanha só o tigre e o leão, não todos os mamíferos
        name: "Tomás Nhantumbo", title: "master", specialty: "Grandes felinos", scope: "animals",
        animals: ["tigre", "leão"],
        institution: "Centro de Conservação de Felinos (exemplo)", country: "Moçambique",
        email: "tomas.nhantumbo@ccf.example",
        biography: "Acompanha populações de leões e tigres em programas de conservação."
    }
];

const connection = mongoose.createConnection(CONFIG.mongodb.uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useFindAndModify: false,
    useCreateIndex: true
});
global.mongoConnection = connection;

const run = async () => {
    const User = require("../models/user.model");
    const Animal = require("../models/animal.model");
    const Sponsor = require("../models/sponsor.model");
    const Expert = require("../models/expert.model");

    // 1. Administrador
    if (await User.exists({ "auth.username": "admin" })) {
        console.log("Utilizador admin já existe (mantido).");
    } else {
        await new User({
            name: "Administrador",
            type: "admin",
            auth: { username: "admin", password: "admin" }
        }).save();
        console.log("Utilizador admin criado (palavra-passe: admin).");
    }

    // 2. Animais
    if ((await Animal.countDocuments()) === 0) {
        await Animal.insertMany(
            SAMPLE_ANIMALS.map(animal => ({
                ...animal,
                description: `Animal de exemplo: ${animal.name}.`,
                links: [{ types: "photo", url: "" }, { types: "video", url: "" }, { types: "sound", url: "" }],
                evaluation: [],
                comments: []
            }))
        );
        console.log(`${SAMPLE_ANIMALS.length} animais de exemplo criados.`);
    } else {
        console.log("Coleção animals já tem dados (mantida).");
    }

    const animals = await Animal.find({}, "name group");
    // Cada animal é encontrado pela primeira palavra do nome: "leão" corresponde a "Leão" e a "Leão-africano"
    const firstWord = name => normalize(name).split(/[\s-]+/)[0];
    const byName = new Map();
    for (const animal of animals) {
        if (!byName.has(firstWord(animal.name))) byName.set(firstWord(animal.name), animal._id);
    }
    const groups = await Animal.distinct("group");
    const groupOf = wanted => groups.find(group => normalize(group) === normalize(wanted));
    const idsOf = names => names.map(name => byName.get(firstWord(name))).filter(Boolean);

    if (reset) {
        await Sponsor.deleteMany({});
        await Expert.deleteMany({});
        console.log("Patrocinadores e especialistas apagados (--reset).");
    }

    // 3. Patrocinadores
    if ((await Sponsor.countDocuments()) === 0) {
        let created = 0;
        for (const sample of SAMPLE_SPONSORS) {
            let ids = idsOf(sample.animals);
            if (ids.length === 0 && animals.length > 0) ids = [animals[0]._id];
            if (ids.length === 0) continue;
            await new Sponsor({ ...sample, animals: ids }).save();
            created++;
        }
        console.log(`${created} patrocinadores criados.`);
    } else {
        console.log("Coleção sponsors já tem dados (mantida).");
    }

    // 4. Especialistas (o grupo usa o valor que existe nos animais, por exemplo "Mamífero" ou "mamífero")
    if ((await Expert.countDocuments()) === 0) {
        let created = 0;
        for (const sample of SAMPLE_EXPERTS) {
            const expert = { ...sample };
            if (expert.scope === "group") {
                expert.group = groupOf(sample.group);
                if (!expert.group) continue;
            } else {
                expert.animals = idsOf(sample.animals);
                if (expert.animals.length === 0) continue;
            }
            await new Expert(expert).save();
            created++;
        }
        console.log(`${created} especialistas criados.`);
    } else {
        console.log("Coleção experts já tem dados (mantida).");
    }
};

connection
    .then(run)
    .then(() => connection.close())
    .catch(error => {
        console.error(error);
        connection.close();
        process.exitCode = 1;
    });
