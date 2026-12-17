// =====================================================================
// MODELS -> esquema de Mongoose: qué forma tiene un documento "predicción"
// en la colección de MongoDB.
// =====================================================================
const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
    {
        features: { type: [Number], required: true },   // las 7 features recibidas (sin normalizar)
        prediction: { type: Number, required: true },   // resultado del modelo
        dataId: String,          // id de la muestra en acquisition-service (trazabilidad)
        source: String,          // quién pidió la predicción (normalmente "orchestrator")
        correlationId: String,   // id para seguir una misma ejecución en los logs de varios servicios
        modelVersion: String,    // versión del modelo usada
        latencyMs: Number        // tiempo que tardó en procesarse la petición
    },
    { timestamps: true }        // añade createdAt y updatedAt automáticamente
);

module.exports = mongoose.model("Prediction", predictionSchema);
