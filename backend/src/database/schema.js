const mongoose = require("mongoose");

const utilisateurSchema = new mongoose.Schema({
    firstname: { type: String, required: true, trim: true },
    lastname: { type: String, required: true, trim: true },
    age: { type: Number, required: true },
    email: {
        type: String, unique: true, required: true, minLength: 6, maxLength: 30, trim: true, match: /[a-zA-Z0-9._\-]{1,30}[@][a-zA-Z0-9._\-]{4,12}[.]{1}[a-zA-Z]{2,4}/gm
    },
    password: { type: String, required: true, minLength: 6, trim: true },
    telephone: {
        type: String, required: true, minLength: 10, maxLength: 10, match: /^0[1-9]\d{8}$/, trim: true
    },
}, { versionKey: false });

const gameSchema = new mongoose.Schema({
    titre: { type: String, required: true, trim: true, minLength: 1 },
    genre: { type: [String], required: true, minItems: 1 },
    plateforme: { type: [String], required: true, minItems: 1 },
    editeur: { type: String, trim: true },
    developpeur: { type: String, trim: true },
    annee_sortie: { type: Number, min: 1970, max: new Date().getFullYear() },
    metacritic_score: { type: Number, min: 0, max: 100 },
    temps_jeu_heures: { type: Number, min: 0, default: 0 },
    termine: { type: Boolean, default: false },
    date_ajout: { type: Date, default: Date.now },
    date_modification: { type: Date, default: Date.now },
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Utilisateur', required: true }

}, {
    versionKey: false
});


module.exports = { utilisateurSchema, gameSchema };
