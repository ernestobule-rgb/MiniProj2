// Validações partilhadas pelas rotas de patrocinadores e especialistas (MiniProj2)
const mongoose = require("mongoose");
const Animal = require("../models/animal.model");

const isMongoId = value => mongoose.Types.ObjectId.isValid(String(value));

// Todos os identificadores da lista correspondem a animais existentes
exports.animalsExist = async ids => {
    if (!Array.isArray(ids) || !ids.every(isMongoId)) return true; // outra regra assinala o erro
    const unique = [...new Set(ids.map(String))];
    const found = await Animal.countDocuments({ _id: { $in: unique } });
    if (found !== unique.length) throw new Error("Unknown animal in list");
    return true;
};

// O grupo indicado existe nos animais (por exemplo "mamífero"), para que a ligação por grupo funcione
exports.groupExists = async group => {
    const groups = await Animal.distinct("group");
    if (!groups.includes(group)) throw new Error("Unknown animal group");
    return true;
};

// Campo ausente, vazio ou lista vazia
exports.isBlank = value =>
    value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);
