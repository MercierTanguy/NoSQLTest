import { useEffect, useState } from "react";
import axios from "axios";
import "./CollectionGame.css";

interface Game {
  _id: string;
  titre: string;
  genre: string[];
  plateforme: string[];
  editeur?: string;
  developpeur?: string;
  annee_sortie?: number;
  metacritic_score?: number;
  temps_jeu_heures?: number;
  termine: boolean;
}

export default function CollectionGame() {
  const [games, setGames] = useState<Game[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editingGame, setEditingGame] = useState<Game | null>(null);

  const [form, setForm] = useState({
    titre: "",
    genre: "",
    plateforme: "",
    editeur: "",
    developpeur: "",
    annee_sortie: "",
    metacritic_score: "",
    temps_jeu_heures: "",
    termine: false,
  });

  const token = localStorage.getItem("token");

  const fetchGames = async () => {
    try {
      const res = await axios.get("http://localhost:5000/games/liste", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setGames(res.data.games);
    } catch (err: any) {
      console.error("Erreur :", err);
      setError("Impossible de charger les jeux.");
    }
  };

  useEffect(() => {
    fetchGames();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      titre: form.titre.trim(),
      genre: form.genre
        .split(",")
        .map((g) => g.trim())
        .filter((g) => g.length > 0),
      plateforme: form.plateforme
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p.length > 0),
      editeur: form.editeur.trim() || undefined,
      developpeur: form.developpeur.trim() || undefined,
      annee_sortie: form.annee_sortie ? Number(form.annee_sortie) : undefined,
      metacritic_score: form.metacritic_score
        ? Number(form.metacritic_score)
        : undefined,
      temps_jeu_heures: form.temps_jeu_heures
        ? Number(form.temps_jeu_heures)
        : undefined,
      termine: form.termine,
    };

    try {
      await axios.post("http://localhost:5000/games/create", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setForm({
        titre: "",
        genre: "",
        plateforme: "",
        editeur: "",
        developpeur: "",
        annee_sortie: "",
        metacritic_score: "",
        temps_jeu_heures: "",
        termine: false,
      });

      fetchGames();
    } catch (err) {
      console.error("Erreur ajout jeu :", err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Supprimer ce jeu ?")) return;
    try {
      await axios.delete(`http://localhost:5000/games/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchGames();
    } catch (err) {
      console.error("Erreur suppression :", err);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGame) return;

    try {
      await axios.patch(
        `http://localhost:5000/games/${editingGame._id}`,
        editingGame,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEditingGame(null);
      fetchGames();
    } catch (err) {
      console.error("Erreur modification :", err);
    }
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!editingGame) return;

    const { name, value, type, checked } = e.target;
    let newValue: any = value;

    if (name === "genre") {
      newValue = value
        .split(",")
        .map((g) => g.trim())
        .filter((g) => g.length > 0);
    } else if (name === "plateforme") {
      newValue = value
        .split(",")
        .map((p) => p.trim())
        .filter((p) => p.length > 0);
    } else if (
      name === "annee_sortie" ||
      name === "metacritic_score" ||
      name === "temps_jeu_heures"
    ) {
      newValue = value === "" ? undefined : Number(value);
    } else if (name === "termine") {
      newValue = checked;
    }

    setEditingGame({
      ...editingGame,
      [name]: newValue,
    });
  };

  return (
    <div>
      <h2>Ma Collection de Jeux</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <form onSubmit={handleAdd} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          name="titre"
          value={form.titre}
          onChange={handleChange}
          placeholder="Titre"
          required
        />
        <input
          type="text"
          name="genre"
          value={form.genre}
          onChange={handleChange}
          placeholder="Genres (séparés par des virgules)"
          required
        />
        <input
          type="text"
          name="plateforme"
          value={form.plateforme}
          onChange={handleChange}
          placeholder="Plateformes (séparées par des virgules)"
          required
        />
        <input
          type="text"
          name="editeur"
          value={form.editeur}
          onChange={handleChange}
          placeholder="Éditeur"
        />
        <input
          type="text"
          name="developpeur"
          value={form.developpeur}
          onChange={handleChange}
          placeholder="Développeur"
        />
        <input
          type="number"
          name="annee_sortie"
          value={form.annee_sortie}
          onChange={handleChange}
          placeholder="Année de sortie"
          min={1970}
        />
        <input
          type="number"
          name="metacritic_score"
          value={form.metacritic_score}
          onChange={handleChange}
          placeholder="Metacritic (0-100)"
          min={0}
          max={100}
        />
        <input
          type="number"
          name="temps_jeu_heures"
          value={form.temps_jeu_heures}
          onChange={handleChange}
          placeholder="Temps de jeu (heures)"
          min={0}
        />
        <label style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
          <input
            type="checkbox"
            name="termine"
            checked={form.termine}
            onChange={handleChange}
          />
          Terminé
        </label>
        <button type="submit">Ajouter</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>Titre</th>
            <th>Genres</th>
            <th>Plateformes</th>
            <th>Année</th>
            <th>Metacritic</th>
            <th>Temps (h)</th>
            <th>Terminé</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {games.map((g) => (
            <tr key={g._id}>
              <td>{g.titre}</td>
              <td>{g.genre.join(", ")}</td>
              <td>{g.plateforme.join(", ")}</td>
              <td>{g.annee_sortie ?? "-"}</td>
              <td>{g.metacritic_score ?? "-"}</td>
              <td>{g.temps_jeu_heures ?? 0}</td>
              <td>{g.termine ? "Oui" : "Non"}</td>
              <td>
                <button onClick={() => setEditingGame(g)}>Modifier</button>
                <button onClick={() => handleDelete(g._id)}>Supprimer</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editingGame && (
        <form onSubmit={handleEditSubmit} style={{ marginTop: "20px" }}>
          <h4>Modifier le jeu</h4>
          <input
            type="text"
            value={editingGame.titre}
            onChange={(e) =>
              setEditingGame({ ...editingGame, titre: e.target.value })
            }
            placeholder="Titre"
          />
          <input
            type="text"
            value={editingGame.genre.join(", ")}
            name="genre"
            onChange={handleEditChange}
            placeholder="Genres (séparés par des virgules)"
          />
          <input
            type="text"
            value={editingGame.plateforme.join(", ")}
            name="plateforme"
            onChange={handleEditChange}
            placeholder="Plateformes (séparées par des virgules)"
          />
          <input
            type="text"
            value={editingGame.editeur ?? ""}
            onChange={(e) =>
              setEditingGame({ ...editingGame, editeur: e.target.value })
            }
            placeholder="Éditeur"
          />
          <input
            type="text"
            value={editingGame.developpeur ?? ""}
            onChange={(e) =>
              setEditingGame({ ...editingGame, developpeur: e.target.value })
            }
            placeholder="Développeur"
          />
          <input
            type="number"
            name="annee_sortie"
            value={editingGame.annee_sortie ?? ""}
            onChange={handleEditChange}
            placeholder="Année de sortie"
            min={1970}
          />
          <input
            type="number"
            name="metacritic_score"
            value={editingGame.metacritic_score ?? ""}
            onChange={handleEditChange}
            placeholder="Metacritic (0-100)"
            min={0}
            max={100}
          />
          <input
            type="number"
            name="temps_jeu_heures"
            value={editingGame.temps_jeu_heures ?? ""}
            onChange={handleEditChange}
            placeholder="Temps de jeu (heures)"
            min={0}
          />
          <label style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
            <input
              type="checkbox"
              name="termine"
              checked={editingGame.termine}
              onChange={handleEditChange}
            />
            Terminé
          </label>
          <button type="submit">Enregistrer</button>
          <button type="button" onClick={() => setEditingGame(null)}>
            Annuler
          </button>
        </form>
      )}
    </div>
  );
}
