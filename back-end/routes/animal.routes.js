const express = require('express');
let router = express.Router();
const AnimalController = require('../controllers/animal.controller');
const {
    body,
    param,
    sanitizeBody
} = require('express-validator');
const CONFIG = require("../config/config");
const AuthController = require("../controllers/auth.controller");

router.route('/')
    .get(AuthController.checkAuth, AnimalController.get)
    .post(AuthController.checkAuth, [body('name').isString(),
        body('group').isString(),
        body('description').isString(),
        body('level').isInt(),
        body('links.*.types').isAlpha(),
        body('links.*.url').isURL(),
        sanitizeBody('description').whitelist(CONFIG.sanitize.alphabet + CONFIG.sanitize.numerical)
    ], AnimalController.create);

router.route("/deactivate/:id")
    .put(AuthController.checkAuth, [param("id").isMongoId()], AnimalController.deactivate);

router.route("/activate/:id")
    .put(AuthController.checkAuth, [param("id").isMongoId()], AnimalController.activate);

router.route('/:id')
    .get(AuthController.checkAuth, [param("id").isMongoId()], AnimalController.getOne)
    .put(AuthController.checkAuth, [param("id").isMongoId()], AnimalController.update)
    .delete(AuthController.checkAuth, [param("id").isMongoId()], AnimalController.delete);

// MiniProj2: patrocinadores e especialistas de um animal
const SponsorController = require("../controllers/sponsor.controller");
const ExpertController = require("../controllers/expert.controller");

router.route("/:id/sponsors")
    .get(AuthController.checkAuth, [param("id").isMongoId()], SponsorController.getByAnimal);

router.route("/:id/experts")
    .get(AuthController.checkAuth, [param("id").isMongoId()], ExpertController.getByAnimal);

module.exports = router;