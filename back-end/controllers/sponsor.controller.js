const Sponsor = require("../models/sponsor.model");
const Animal = require("../models/animal.model");
const { validationResult } = require("express-validator");
const SponsorMessages = require("../messages/sponsor.messages");

// Campos que o cliente pode enviar; _id, __v e outros campos são ignorados
const REQUIRED_FIELDS = ["name", "type", "level", "animals", "start_date", "email"];
const OPTIONAL_FIELDS = ["website", "logo", "message"];

// Dados dos animais devolvidos com cada patrocinador
const ANIMAL_FIELDS = "name group links";

// Cada resposta usa uma cópia da mensagem, para não alterar o objeto partilhado
const reply = (res, message, body) => {
    const response = { ...message };
    if (body !== undefined) response.body = body;
    return res.status(message.http).send(response);
};

const serverError = (res, error) => {
    console.error(error);
    return reply(res, SponsorMessages.error.e4);
};

// Erros de validação (regras definidas em sponsor.routes.js)
const invalid = (req, res) => {
    const errors = validationResult(req).array();
    if (errors.length > 0) {
        reply(res, SponsorMessages.error.e2, errors);
        return true;
    }
    return false;
};

const isEmpty = value => value === undefined || value === null || value === "";

// Separa os campos a gravar dos campos opcionais que ficaram vazios
const pickFields = body => {
    const set = {};
    const unset = {};
    for (const field of REQUIRED_FIELDS) set[field] = body[field];
    for (const field of OPTIONAL_FIELDS) {
        if (isEmpty(body[field])) unset[field] = "";
        else set[field] = body[field];
    }
    set.animals = [...new Set(set.animals.map(String))];
    return { set, unset };
};

// Filtros aceites em GET /sponsors (apenas texto, para evitar operadores como $ne)
const buildFilter = query => {
    const filter = {};
    for (const field of ["type", "level", "animal"]) {
        if (typeof query[field] === "string" && query[field] !== "") {
            filter[field === "animal" ? "animals" : field] = query[field];
        }
    }
    return filter;
};

exports.get = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const sponsors = await Sponsor.find(buildFilter(req.query))
            .sort({ name: 1 })
            .populate("animals", ANIMAL_FIELDS);
        return reply(res, SponsorMessages.success.s2, sponsors);
    } catch (error) {
        return serverError(res, error);
    }
};

exports.getOne = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const sponsor = await Sponsor.findById(req.params.id).populate("animals", ANIMAL_FIELDS);
        if (!sponsor) return reply(res, SponsorMessages.error.e0);
        return reply(res, SponsorMessages.success.s2, sponsor);
    } catch (error) {
        return serverError(res, error);
    }
};

exports.create = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const { set } = pickFields(req.body);

        if (await Sponsor.exists({ email: set.email })) {
            return reply(res, SponsorMessages.error.e1);
        }

        const sponsor = await new Sponsor(set).save();
        await sponsor.populate("animals", ANIMAL_FIELDS).execPopulate();
        res.header("Location", `/sponsors/${sponsor._id}`);
        return reply(res, SponsorMessages.success.s0, sponsor);
    } catch (error) {
        if (error.code === 11000) return reply(res, SponsorMessages.error.e1);
        return serverError(res, error);
    }
};

// PUT: o cliente envia o registo completo, validado com as mesmas regras do POST.
// Os campos opcionais ausentes ou vazios são removidos do documento.
exports.update = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const { set, unset } = pickFields(req.body);

        if (await Sponsor.exists({ email: set.email, _id: { $ne: req.params.id } })) {
            return reply(res, SponsorMessages.error.e1);
        }

        const changes = { $set: set };
        if (Object.keys(unset).length > 0) changes.$unset = unset;

        const sponsor = await Sponsor.findOneAndUpdate({ _id: req.params.id }, changes, {
            new: true,
            runValidators: true
        }).populate("animals", ANIMAL_FIELDS);

        if (!sponsor) return reply(res, SponsorMessages.error.e0);
        return reply(res, SponsorMessages.success.s1, sponsor);
    } catch (error) {
        if (error.code === 11000) return reply(res, SponsorMessages.error.e1);
        return serverError(res, error);
    }
};

exports.delete = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        const result = await Sponsor.deleteOne({ _id: req.params.id });
        if (result.deletedCount <= 0) return reply(res, SponsorMessages.error.e0);
        return reply(res, SponsorMessages.success.s3);
    } catch (error) {
        return serverError(res, error);
    }
};

// GET /animals/:id/sponsors — patrocinadores de um animal
exports.getByAnimal = async (req, res) => {
    if (invalid(req, res)) return;
    try {
        if (!(await Animal.exists({ _id: req.params.id }))) {
            return reply(res, SponsorMessages.error.e3);
        }
        const sponsors = await Sponsor.find({ animals: req.params.id })
            .sort({ name: 1 })
            .populate("animals", ANIMAL_FIELDS);
        return reply(res, SponsorMessages.success.s2, sponsors);
    } catch (error) {
        return serverError(res, error);
    }
};
