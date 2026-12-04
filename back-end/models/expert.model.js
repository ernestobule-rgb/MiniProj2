const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const CONFIG = require('../config/config');

const TITLES = ['bachelor', 'master', 'phd'];
// Âmbito: o especialista acompanha todo um grupo ou apenas animais escolhidos
const SCOPES = ['group', 'animals'];

const expertSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },
    title: {
        type: String,
        required: true,
        enum: TITLES
    },
    specialty: {
        type: String,
        required: true,
        trim: true
    },
    scope: {
        type: String,
        required: true,
        enum: SCOPES
    },
    // Preenchido só quando scope = 'group'; usa os mesmos valores do campo group dos animais
    group: String,
    // Preenchido só quando scope = 'animals'
    animals: [{
        type: Schema.Types.ObjectId,
        ref: CONFIG.mongodb.collections.animal
    }],
    institution: {
        type: String,
        required: true,
        trim: true
    },
    country: String,
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true
    },
    profile: String,
    photo: String,
    biography: {
        type: String,
        maxlength: 400
    }
});

expertSchema.statics.TITLES = TITLES;
expertSchema.statics.SCOPES = SCOPES;

module.exports = global.mongoConnection.model(CONFIG.mongodb.collections.expert, expertSchema);
