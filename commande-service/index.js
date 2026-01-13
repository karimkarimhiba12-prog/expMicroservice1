const express = require("express");
const app = express();
const PORT = 3000;
const mongoose = require("mongoose");
const Commande = require("./Commande");
const axios=require('axios');
const isAuthenticated =require('./isauthenticated');


mongoose.set("strictQuery", true);

app.use(express.json())




async function connectDB() {
  try {
    await mongoose.connect("mongodb://mongo:27017/commande-db");
    console.log("Produit-Service DB Connected");
  } catch (err) {
    console.error("Database connection error:", err);
    process.exit(1);
  }
}




function prixTotal(produits) {
    let total = 0;
    for (let t = 0; t < produits.length; ++t) {
        total += produits[t].prix;
    }
    console.log("prix total :" + total);
    return total;
}
//Cette fonction envoie une requête http au service produit pour récupérer le tableau des produits qu'on désire commander (en se basant sur leurs ids)
async function httpRequest(ids) {
    const URL = "http://localhost:4000/produit/acheter";

    try {
        const response = await axios.post(URL, { ids });

        if (!Array.isArray(response.data) || response.data.length === 0) {
            throw new Error("Aucun produit retourné");
        }

        return prixTotal(response.data);

    } catch (error) {
        console.error("Erreur produit-service :", error.message);
        throw error;
    }
}

app.post("/commande/ajouter", isAuthenticated, async (req, res) => {
    try {
        const { ids } = req.body;
        console.log("ids :", ids);

        const total = await httpRequest(ids);

        if (total === undefined) {
            return res.status(400).json({ message: "Prix total invalide" });
        }

        const newCommande = new Commande({
            produits: ids,
            email_utilisateur: req.user.email,
            prix_total: total,
        });

        const savedCommande = await newCommande.save();
        console.log("Commande enregistrée :", savedCommande);

        res.status(201).json(savedCommande);

    } catch (error) {
        console.error("Erreur commande :", error.message);
        res.status(500).json({ message: "Erreur serveur" });
    }
});



connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Auth-service at ${PORT}`);
  });
});