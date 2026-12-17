// =====================================================================
// server.js -> PUNTO DE ARRANQUE del microservicio
// Responsabilidad: preparar todo lo necesario ANTES de aceptar peticiones
//   1) leer la configuración (.env)
//   2) cargar el modelo ONNX
//   3) conectar con MongoDB
//   4) arrancar el servidor HTTP
// La configuración de Express (rutas, middlewares) NO está aquí: está en src/app.js
// =====================================================================
require("dotenv").config();               // Carga las variables de .env en process.env

const mongoose = require("mongoose");
const app = require("./src/app");
const predictionService = require("./src/services/prediction.service");

const PORT = process.env.PORT || 3002;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/prediction";

async function iniciar() {
    // 1. Cargar el modelo antes de aceptar peticiones:
    //    si el modelo no carga, el servicio no puede predecir y no debe arrancar.
    await predictionService.initModel();

    // 2. Conectar con MongoDB (aquí se guardan las predicciones)
    await mongoose.connect(MONGO_URI);
    console.log("Conectado a MongoDB:", MONGO_URI);

    // 3. Arrancar el servidor HTTP
    app.listen(PORT, () => {
        console.log(`prediction-service escuchando en http://localhost:${PORT}`);
    });
}

iniciar().catch(error => {
    console.error("Error al iniciar el servidor:", error);
    process.exit(1);
});
