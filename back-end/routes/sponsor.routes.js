const express = require("express");
const router = express.Router();
const { body, param } = require("express-validator");
const SponsorController = require("../controllers/sponsor.controller");
const AuthController = require("../controllers/auth.controller");
const Sponsor = require("../models/sponsor.model");
const { animalsExist } = require("./common.validators");

// Regras do registo completo: as mesmas no POST e no PUT
const sponsorRules = [
    body("name").isString().bail().trim().not().isEmpty().isLength({ max: 80 }),
    body("type").isIn(Sponsor.TYPES),
    body("level").isIn(Sponsor.LEVELS),
    body("animals").isArray().bail().custom(list => list.length > 0).withMessage("At least one animal is required"),
    body("animals.*").isMongoId(),
    body("animals").custom(animalsExist),
    body("start_date").isISO8601(),
    body("email").isEmail().normalizeEmail({ gmail_remove_dots: false }),
    body("website").optional({ checkFalsy: true }).isURL(),
    body("logo").optional({ checkFalsy: true }).isURL(),
    body("message").optional({ checkFalsy: true }).isString().isLength({ max: 300 })
];

const idRule = [param("id").isMongoId()];

router.route("/")
    .get(AuthController.checkAuth, SponsorController.get)
    .post(AuthController.checkAuth, AuthController.checkAdmin, sponsorRules, SponsorController.create);

router.route("/:id")
    .get(AuthController.checkAuth, idRule, SponsorController.getOne)
    .put(AuthController.checkAuth, AuthController.checkAdmin, idRule, sponsorRules, SponsorController.update)
    .delete(AuthController.checkAuth, AuthController.checkAdmin, idRule, SponsorController.delete);

module.exports = router;
