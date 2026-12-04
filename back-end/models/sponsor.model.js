const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const CONFIG = require('../config/config');

// Valores aceites (as etiquetas em português ficam no front-end)
const TYPES = ['company', 'nonprofit', 'individual'];
const LEVELS = ['bronze', 'silver', 'gold'];

// Patrocinador: entidade que apoia um ou mais animais (relação N:N com Animal)
const sponsorSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },
    type: {
        type: String,
        required: true,
        enum: TYPES
    },
    level: {
        type: String,
        required: true,
        enum: LEVELS
    },
    animals: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: CONFIG.mongodb.collections.animal
        }],
        validate: [list => list.length > 0, 'At least one animal is required']
    },
    start_date: {
        type: Date,
        required: true
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true
    },
    website: String,
    logo: String,
    message: {
        type: String,
        maxlength: 300
    }
});

sponsorSchema.statics.TYPES = TYPES;
sponsorSchema.statics.LEVELS = LEVELS;

module.exports = global.mongoConnection.model(CONFIG.mongodb.collections.sponsor, sponsorSchema);
