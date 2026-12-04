const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const ExpertController = require("../controllers/expert.controller");
const AuthController = require("../controllers/auth.controller");
const Expert = require("../models/expert.model");
const { animalsExist, groupExists, isBlank } = require("./common.validators");

const scopeIs = value => body("scope").equals(value);

// Regras do registo completo: as mesmas no POST e no PUT.
// A validação condicional depende do âmbito (scope):
//   scope = "group"   -> group obrigatório e animals vazio
//   scope = "animals" -> animals com pelo menos um animal e group vazio
const expertRules = [
    body("name").isString().bail().trim().not().isEmpty().isLength({ max: 80 }),
    body("title").isIn(Expert.TITLES),
    body("specialty").isString().bail().trim().not().isEmpty(),
    body("scope").isIn(Expert.SCOPES),

    body("group").if(scopeIs("group"))
        .isString().bail().trim().not().isEmpty().bail().custom(groupExists),
    body("animals").if(scopeIs("group"))
        .custom(isBlank).withMessage("animals must be empty when scope is group"),

    body("animals").if(scopeIs("animals"))
        .isArray().bail()
        .custom(list => list.length > 0).withMessage("At least one animal is required").bail()
        .custom(animalsExist),
    body("animals.*").if(scopeIs("animals")).isMongoId(),
    body("group").if(scopeIs("animals"))
        .custom(isBlank).withMessage("group must be empty when scope is animals"),

    body("institution").isString().bail().trim().not().isEmpty(),
    body("country").optional({ checkFalsy: true }).isString().trim(),
    body("email").isEmail().normalizeEmail({ gmail_remove_dots: false }),
    body("profile").optional({ checkFalsy: true }).isURL(),
    body("photo").optional({ checkFalsy: true }).isURL(),
    body("biography").optional({ checkFalsy: true }).isString().isLength({ max: 400 })
];

const idRule = [param("id").isMongoId()];

router.route("/")
    .get(AuthController.checkAuth, ExpertController.get)
    .post(AuthController.checkAuth, AuthController.checkAdmin, expertRules, ExpertController.create);

router.route("/:id")
    .get(AuthController.checkAuth, idRule, ExpertController.getOne)
    .put(AuthController.checkAuth, AuthController.checkAdmin, idRule, expertRules, ExpertController.update)
    .delete(AuthController.checkAuth, AuthController.checkAdmin, idRule, ExpertController.delete);

module.exports = router;
