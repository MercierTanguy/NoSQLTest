const mongoose = require("mongoose");
const { db_url } = require("../constant/config.const");
const { utilisateurSchema, gameSchema } = require("./schema");

mongoose.connect(db_url)
    .then(() => console.log("Connecté avec succès à MongoDB"))
    .catch((err) => console.error("Erreur lors de la connexion à MongoDB :", err));

const utilisateurModel =
    mongoose.models.Utilisateur || mongoose.model("Utilisateur", utilisateurSchema);

const gameModel =
    mongoose.models.Game || mongoose.model("Game", gameSchema);

module.exports = { utilisateurModel, gameModel };