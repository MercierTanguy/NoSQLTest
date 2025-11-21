const gameRouter = require("express").Router();
const { gameModel } = require("../database/model.js");
const { decodeToken } = require("../middleware/jwt.js");

gameRouter.post("/create", async (req, res) => {
    try {
        const { titre, genre, plateforme, editeur, developpeur, annee_sortie, metacritic_score, temps_jeu_heures, termine } = req.body;

        const authHeader = req.headers?.authorization;
        if (!authHeader) return res.status(401).json({ message: "No token provided" });
        const token = authHeader.split(" ")[1];
        if (!token) return res.status(401).json({ message: "No token provided" });

        const decoded = decodeToken(token);
        if (!decoded?.id) return res.status(401).json({ message: "Invalid token" });

        if (!titre || typeof titre !== "string" || titre.trim().length === 0) {
            return res.status(400).json({ message: "Titre is required" });
        }
        if (!Array.isArray(genre) || genre.length === 0) {
            return res.status(400).json({ message: "Genre must be a non-empty array" });
        }
        if (!Array.isArray(plateforme) || plateforme.length === 0) {
            return res.status(400).json({ message: "Plateforme must be a non-empty array" });
        }

        const newGame = new gameModel({ titre, genre, plateforme, editeur, developpeur, annee_sortie, metacritic_score, temps_jeu_heures, termine, creatorId: decoded.id });

        await newGame.save();

        return res.status(201).json({ message: "Game created", game: newGame });
    } catch (err) {
        console.error("Create game error:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
});

gameRouter.get("/liste", async (req, res) => {
    try {
        const authHeader = req.headers?.authorization;
        if (!authHeader) return res.status(401).json({ message: "No token provided" });
        const token = authHeader.split(" ")[1];
        if (!token) return res.status(401).json({ message: "No token provided" });

        const decoded = decodeToken(token);
        if (!decoded?.id) return res.status(401).json({ message: "Invalid token" });

        const games = await gameModel.find({ creatorId: decoded.id });

        return res.status(200).json({ games });
    } catch (err) {
        console.error("Get games error:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
});

gameRouter.patch("/:id", async (req, res) => {
    try {
        const authHeader = req.headers?.authorization;
        if (!authHeader) return res.status(401).json({ message: "No token provided" });
        const token = authHeader.split(" ")[1];
        if (!token) return res.status(401).json({ message: "No token provided" });

        const decoded = decodeToken(token);
        if (!decoded?.id) return res.status(401).json({ message: "Invalid token" });

        const game = await gameModel.findOne({
            _id: req.params.id,
            creatorId: decoded.id
        });

        if (!game) return res.status(404).json({ message: "Game not found" });

        const updatableFields = ["titre", "genre", "plateforme", "editeur", "developpeur", "annee_sortie", "metacritic_score", "temps_jeu_heures", "termine"];

        updatableFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                game[field] = req.body[field];
            }
        });
        game.date_modification = new Date();

        await game.save();

        return res.status(200).json({ message: "Game updated", game });
    } catch (err) {
        console.error("Patch game error:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
});

gameRouter.delete("/:id", async (req, res) => {
    try {
        const authHeader = req.headers?.authorization;
        if (!authHeader) return res.status(401).json({ message: "No token provided" });
        const token = authHeader.split(" ")[1];
        if (!token) return res.status(401).json({ message: "No token provided" });

        const decoded = decodeToken(token);
        if (!decoded?.id) return res.status(401).json({ message: "Invalid token" });

        const game = await gameModel.findOneAndDelete({
            _id: req.params.id,
            creatorId: decoded.id
        });

        if (!game) return res.status(404).json({ message: "Game not found" });

        return res.status(200).json({ message: "Game deleted" });
    } catch (err) {
        console.error("Delete game error:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
});

module.exports = { gameRouter };
