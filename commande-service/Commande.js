const mongoose = require("mongoose");

const commandeSchema = new mongoose.Schema({
    produits: {
        type: [mongoose.Schema.Types.ObjectId],
        required: true
    },
    email_utilisateur: {
        type: String,
        required: true
    },
    prix_total: {
        type: Number,
        required: true
    }
});

module.exports = mongoose.model("Commande", commandeSchema);
