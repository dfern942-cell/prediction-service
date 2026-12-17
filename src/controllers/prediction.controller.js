// =====================================================================
// CONTROLLERS -> hablan HTTP.
// Leen la petición (req), llaman al servicio y construyen la respuesta (res)
// con el código de estado adecuado. No saben nada de ONNX ni de normalizar.
// =====================================================================
const predictionService = require("../services/prediction.service");
const Prediction = require("../models/prediction.model");

const MODEL_VERSION = process.env.MODEL_VERSION || "v1.0";

// GET /health -> 200 si el proceso responde
function health(req, res) {
    res.json({ status: "ok", service: "prediction-service" });
}

// GET /ready -> 200 si el modelo está cargado, 503 si no
function ready(req, res) {
    if (predictionService.isReady()) {
        return res.json({ ready: true, modelVersion: MODEL_VERSION });
    }
    res.status(503).json({
        ready: false,
        modelVersion: MODEL_VERSION,
        message: "Model is not ready"
    });
}

// GET /features -> nombres de las features en el orden que espera el modelo
function getFeatures(req, res) {
    res.json({ features: predictionService.getFeatures() });
}

// POST /predictions
async function predict(req, res) {
    const inicio = Date.now();                       // para medir latencyMs
    try {
        // 503 si el modelo no está listo (contrato)
        if (!predictionService.isReady()) {
            return res.status(503).json({ error: "Model is not ready" });
        }

        const { features, meta } = req.body || {};

        // 1-4. Validar, normalizar, crear tensor y ejecutar el modelo (en el servicio)
        const prediccion = await predictionService.predict(features);

        // 5. Guardar el resultado en MongoDB junto con sus metadatos
        const doc = await Prediction.create({
            features,
            prediction: prediccion,
            dataId: meta?.dataId,
            source: meta?.source,
            correlationId: meta?.correlationId,
            modelVersion: MODEL_VERSION,
            latencyMs: Date.now() - inicio
        });

        // 6. Responder 201 Created (se ha creado un recurso: la predicción)
        res.status(201).json({
            predictionId: doc._id,
            prediction: prediccion,
            timestamp: doc.createdAt,
            latencyMs: doc.latencyMs
        });
    } catch (error) {
        console.error(error);
        // 400 si los datos de entrada son incorrectos; 500 para cualquier otro fallo
        res.status(error.status || 500).json({
            error: error.status === 400
                ? error.message
                : "Error al ejecutar la predicción"
        });
    }
}

module.exports = { health, ready, getFeatures, predict };
