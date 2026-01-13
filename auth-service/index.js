const express = require("express");
const app = express();
const PORT = 3002;
const mongoose = require("mongoose");
const Utilisateur = require("./Utilisateur");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
mongoose.set("strictQuery", true);

// Connexion DB
async function connectDB() {
  try {
    await mongoose.connect("mongodb://mongo:27017/auth-db");
    console.log("Auth-service DB Connected");
  } catch (err) {
    console.error("Database connection error:", err);
    process.exit(1);
  }
}

app.use(express.json());

// Lancer serveur après connexion DB
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Auth-service at ${PORT}`);
  });
});

/* ================= REGISTER ================= */
app.post("/auth/register", async (req, res) => {
  try {
    const { nom, email, mot_passe } = req.body;

    const userExists = await Utilisateur.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Cet utilisateur existe déjà" });
    }

    const hashedPassword = await bcrypt.hash(mot_passe, 10);

    const newUtilisateur = new Utilisateur({
      nom,
      email,
      mot_passe: hashedPassword,
    });

    await newUtilisateur.save();
    res.status(201).json({ message: "Utilisateur créé avec succès" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ================= LOGIN ================= */

app.post("/auth/login", async (req, res) => {
  try {
    const { email, mot_passe } = req.body;

    const user = await Utilisateur.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Utilisateur introuvable" });
    }

    const isMatch = await bcrypt.compare(mot_passe, user.mot_passe);
    if (!isMatch) {
      return res.status(400).json({ message: "Mot de passe incorrect" });
    }

    const payload = {
      email: user.email,
      nom: user.nom
    };

    const token = jwt.sign(payload, "secret", { expiresIn: "1h" });

    res.json({ token });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
