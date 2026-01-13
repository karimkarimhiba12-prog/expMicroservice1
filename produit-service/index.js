const express = require("express");
const app = express();
const PORT = 4000;
const mongoose = require("mongoose");
const Produit = require("./Produit");

mongoose.set("strictQuery", true);

app.use(express.json());



async function connectDB() {
  try {
    await mongoose.connect("mongodb://mongo:27017/produit-db")
  .then(() => console.log("Database connected"))
  .catch(err => console.error("Database connection error:", err));

    console.log("Produit-Service DB Connected");
  } catch (err) {
    console.error("Database connection error:", err);
    process.exit(1);
  }
};
app.post("/produit/ajouter" , (req,res,next)=>{
    const {nom , description , prix} = req.body
    const newProduit = new Produit({
        nom,
        description,
        prix
    })

    newProduit.save()
        .then(produit => res.status(201).json(produit))
        .catch(error => res.status(400).json({error}))
})

app.post("/produit/acheter", async (req, res) => {
    const { ids } = req.body;

    const produits = await Produit.find({
        _id: { $in: ids }
    });

    res.status(200).json(produits);
});




connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Auth-service at ${PORT}`);
  });
});