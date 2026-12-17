// =====================================================================
// SERVICES -> la lógica de verdad. Aquí vive todo lo del modelo de IA:
// cargarlo, validar las features, normalizarlas y ejecutar la inferencia.
// No usa req ni res: no sabe que existe HTTP ni Express.
// =====================================================================
const ort = require("onnxruntime-node");
const path = require("path");
const fs = require("fs");

// Rutas de los ficheros generados en el entrenamiento
const modelPath = path.join(__dirname, "../../modelo/modelo.onnx");
const normPath = path.join(__dirname, "../../modelo/normalizacion.json");

// Parámetros de normalización del entrenamiento: nombres, medias y desviaciones
const norm = JSON.parse(fs.readFileSync(normPath, "utf8"));

let session = null;   // Sesión de ONNX Runtime: se crea UNA vez y se reutiliza

// Cargar el modelo en memoria (se llama una sola vez al arrancar)
async function initModel() {
    session = await ort.InferenceSession.create(modelPath);
    console.log("Modelo ONNX cargado correctamente");
}

// ¿Está el modelo listo para predecir?
function isReady() {
    return session !== null;
}

// Nombres de las features, en el orden que espera el modelo
function getFeatures() {
    return norm.features;
}

// Realizar una predicción a partir de las 7 features SIN normalizar
async function predict(features) {
    // 1. Validar: array de 7 números finitos (ni texto, ni NaN, ni Infinity)
    if (
        !Array.isArray(features) ||
        features.length !== norm.mean.length ||
        !features.every(v => typeof v === "number" && Number.isFinite(v))
    ) {
        const error = new Error(`Se esperan ${norm.mean.length} valores numéricos`);
        error.status = 400;
        throw error;
    }

    // 2. Normalizar con los MISMOS parámetros del entrenamiento (StandardScaler):
    //    valor_normalizado = (valor - media) / desviación
    const datos = features.map((valor, i) => (valor - norm.mean[i]) / norm.scale[i]);

    // 3. Construir el tensor de entrada: 1 fila x 7 columnas, float32
    const tensor = new ort.Tensor("float32", Float32Array.from(datos), [1, datos.length]);

    // 4. Ejecutar la inferencia
    const resultado = await session.run({ [session.inputNames[0]]: tensor });

    // El modelo devuelve un único número: el consumo predicho
    return resultado[session.outputNames[0]].data[0];
}

module.exports = { initModel, isReady, getFeatures, predict };
