const Expert = require("../models/expert.model");
const Animal = require("../models/animal.model");
const { validationResult } = require("express-validator");
const ExpertMessages = require("../messages/expert.messages");

// Campos que o cliente pode enviar; _id, __v e outros campos são ignorados
const REQUIRED_FIELDS = ["name", "title", "specialty", "scope", "institution", "email"];
const OPTIONAL_FIELDS = ["country", "profile", "photo", "biography"];

// Dados dos animais devolvidos com cada especialista
const ANIMAL_FIELDS = "name group links";

// Cada resposta usa uma cópia da mensagem, para não alterar o objeto partilhado
const reply = (res, message, body) => {
    const response = { ...message };
    if (body !== undefined) response.body = body;
    return res.status(message.http).send(response);
};

const serverError = (res, error) => {
    console.error(error);
    return reply(res, ExpertMessages.error.e4);
};

// Erros de validação (regras definidas em expert.routes.js)
const invalid = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) {
        reply(res, ExpertMessages.error.e2, errors);
        return true;
    }
    return false;
};

const isEmpty = value => value === undefined || value === null || value === "";

// Separa os campos a gravar dos que ficam vazios.
// O âmbito decide qual das ligações se grava: o grupo ou a lista de animais, nunca as duas.
const pickFields = body => {
    const set = {};
    const unset = {};
    for (const field of REQUIRED_FIELDS) set[field] = body[field];
    for (const field of OPTIONAL_FIELDS) {
        if (isEmpty(body[field])) unset[field] = "";
        else set[field] = body[field];
    }
    if (set.scope === "group") {
        set.group = body.group;
        set.animals = [];
    } else {
        set.animals = [...new Set(body.animals.map(String))];
        unset.group = "";
    }
    return { set, unset };
};

// Filtros aceites em GET /experts (apenas texto, para evitar operadores como $ne)
const buildFilter = query => {
    const filter = {};
    for (const field of ["scope", "group", "title"]) {
        if (typeof query[field] === "string" && query[field] !== "") filter[field] = query[field];
    }
    return filter;
};

exports.get = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const experts = await Expert.find(buildFilter(req.query))
            .sort({ name: 1 })
            .populate("animals", ANIMAL_FIELDS);
        return reply(res, ExpertMessages.success.s2, experts);
    } catch (error) {
        return serverError(res, error);
    }
};

exports.getOne = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const expert = await Expert.findById(req.params.id).populate("animals", ANIMAL_FIELDS);
        if (!expert) return reply(res, ExpertMessages.error.e0);
        return reply(res, ExpertMessages.success.s2, expert);
    } catch (error) {
        return serverError(res, error);
    }
};

exports.create = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const { set } = pickFields(req.body);

        if (await Expert.exists({ email: set.email })) {
            return reply(res, ExpertMessages.error.e1);
        }

        const expert = await new Expert(set).save();
        await expert.populate("animals", ANIMAL_FIELDS).execPopulate();
        res.header("Location", `/experts/${expert._id}`);
        return reply(res, ExpertMessages.success.s0, expert);
    } catch (error) {
        if (error.code === 11000) return reply(res, ExpertMessages.error.e1);
        return serverError(res, error);
    }
};

// PUT: o cliente envia o registo completo, validado com as mesmas regras do POST.
// Os campos opcionais ausentes ou vazios são removidos do documento.
exports.update = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const { set, unset } = pickFields(req.body);

        if (await Expert.exists({ email: set.email, _id: { $ne: req.params.id } })) {
            return reply(res, ExpertMessages.error.e1);
        }

        const changes = { $set: set };
        if (Object.keys(unset).length > 0) changes.$unset = unset;

        const expert = await Expert.findOneAndUpdate({ _id: req.params.id }, changes, {
            new: true,
            runValidators: true
        }).populate("animals", ANIMAL_FIELDS);

        if (!expert) return reply(res, ExpertMessages.error.e0);
        return reply(res, ExpertMessages.success.s1, expert);
    } catch (error) {
        if (error.code === 11000) return reply(res, ExpertMessages.error.e1);
        return serverError(res, error);
    }
};

exports.delete = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const result = await Expert.deleteOne({ _id: req.params.id });
        if (result.deletedCount <= 0) return reply(res, ExpertMessages.error.e0);
        return reply(res, ExpertMessages.success.s3);
    } catch (error) {
        return serverError(res, error);
    }
};

// GET /animals/:id/experts — especialistas que acompanham um animal.
// Uma só consulta: os do grupo do animal e os que o têm na lista de animais.
exports.getByAnimal = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const animal = await Animal.findById(req.params.id, "group");
        if (!animal) return reply(res, ExpertMessages.error.e3);

        const experts = await Expert.find({
            $or: [
                { scope: "group", group: animal.group },
                { scope: "animals", animals: animal._id }
            ]
        })
            .sort({ name: 1 })
            .populate("animals", ANIMAL_FIELDS);
        return reply(res, ExpertMessages.success.s2, experts);
    } catch (error) {
        return serverError(res, error);
    }
};
