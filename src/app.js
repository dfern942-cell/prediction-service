// =====================================================================
// app.js -> CONFIGURACIÓN de la aplicación Express
// Crea la app, añade el middleware JSON y registra las rutas.
// Se separa de server.js para que "configurar" y "arrancar" sean cosas distintas.
// =====================================================================
const express = require("express");
const predictionRoutes = require("./routes/prediction.routes");

const app = express();

// Middleware: convierte el cuerpo JSON de las peticiones en req.body
app.use(express.json());

// Registrar las rutas del servicio
app.use("/", predictionRoutes);

module.exports = app;
