/*
 * MiniProj2 — repõe o acesso do administrador na base de dados local.
 *
 *   node scripts/reset-admin.js            -> palavra-passe "admin"
 *   node scripts/reset-admin.js outraPass  -> palavra-passe indicada
 *
 * Se o utilizador "admin" já existir (por exemplo, copiado de outra base de dados),
 * muda-lhe a palavra-passe e o tipo para "admin"; se não existir, cria-o.
 * A palavra-passe é cifrada pelo modelo (pre("save") em user.model.js).
 */
const mongoose = require("mongoose");
const CONFIG = require("../config/config");

const password = process.argv[2] || "admin";

const connection = mongoose.createConnection(CONFIG.mongodb.uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useFindAndModify: false,
    useCreateIndex: true
});
global.mongoConnection = connection;

const run = async () => {
    const User = require("../models/user.model");

    let user = await User.findOne({ "auth.username": "admin" });
    if (!user) {
        user = new User({ name: "Administrador", auth: { username: "admin" } });
        console.log("Utilizador admin não existia: vai ser criado.");
    }
    user.type = "admin";
    user.active = true;
    user.auth.password = password;
    await user.save();
    console.log(`Palavra-passe do utilizador admin definida como "${password}".`);
};

connection
    .then(run)
    .then(() => connection.close())
    .catch(error => {
        console.error(error);
        connection.close();
        process.exitCode = 1;
    });
