// =====================================================================
// ROUTES -> solo asocian "método HTTP + URL" con la función del controlador.
// No contienen lógica.
// =====================================================================
const express = require("express");
const controller = require("../controllers/prediction.controller");

const router = express.Router();

router.get("/health", controller.health);          // ¿El servicio está vivo?
router.get("/ready", controller.ready);            // ¿El modelo está cargado y puede predecir?
router.get("/features", controller.getFeatures);   // Nombres y orden de las 7 features
router.post("/predictions", controller.predict);   // Pedir una predicción

module.exports = router;
