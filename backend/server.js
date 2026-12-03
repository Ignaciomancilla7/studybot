// StudyBot - Backend (Node.js + Express + Gemini)
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const express = require('express');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');
const { SYSTEM_INSTRUCTION, buildPrompt, RESPONSE_SCHEMA } = require('./prompt');
const demoQuiz = require('./demo-quiz.json');

const PORT = 3000; // fijo: el proxy de Angular (frontend/proxy.conf.json) apunta aquí
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const DEMO_MODE = process.env.DEMO_MODE === 'true';

const app = express();
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json({ limit: '100kb' }));

// Cliente de Gemini (solo si hay API key en el .env)
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  : null;

const DIFICULTADES = ['facil', 'media', 'dificil'];

// Valida los datos que llegan de Angular. Devuelve un mensaje de error o null.
function validar(body) {
  const { tema, numPreguntas, dificultad } = body || {};
  if (typeof tema !== 'string' || tema.trim().length < 10) {
    return 'El tema o los apuntes deben tener al menos 10 caracteres.';
  }
  if (tema.length > 8000) {
    return 'El texto es demasiado largo (máximo 8000 caracteres).';
  }
  const n = Number(numPreguntas);
  if (!Number.isInteger(n) || n < 3 || n > 10) {
    return 'El número de preguntas debe ser un entero entre 3 y 10.';
  }
  if (!DIFICULTADES.includes(dificultad)) {
    return 'La dificultad debe ser: facil, media o dificil.';
  }
  return null;
}

app.get('/api/health', (_req, res) => res.json({ ok: true, demo: DEMO_MODE }));

app.post('/api/quiz', async (req, res) => {
  // 1. Validar -> 400 si los datos no son correctos
  const error = validar(req.body);
  if (error) return res.status(400).json({ error });

  const { tema, numPreguntas, dificultad } = req.body;

  // 2. Modo demo (plan B): devuelve un test de ejemplo sin llamar a Gemini
  if (DEMO_MODE) {
    return res.json({ ...demoQuiz, preguntas: demoQuiz.preguntas.slice(0, Number(numPreguntas)) });
  }

  if (!ai) {
    return res.status(500).json({ error: 'Falta la GEMINI_API_KEY en el archivo .env del servidor.' });
  }

  // 3. Llamar a Gemini pidiendo la respuesta en JSON con un esquema fijo
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: buildPrompt(tema.trim(), Number(numPreguntas), dificultad),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.7,
      },
    });

    const quiz = JSON.parse(response.text);
    if (!Array.isArray(quiz.preguntas)) {
      throw new Error('Respuesta de la IA sin preguntas');
    }
    res.json(quiz);
  } catch (err) {
    // 4. Cualquier fallo de la IA -> 500 con un mensaje entendible
    console.error('Error con Gemini:', err.message);
    const cuota = String(err.message).includes('429');
    res.status(500).json({
      error: cuota
        ? 'Se ha agotado la cuota gratuita de Gemini. Inténtalo en unos minutos.'
        : 'No se pudo generar el test. Inténtalo de nuevo.',
    });
  }
});

const server = app.listen(PORT, () => {
  console.log(`StudyBot API en http://localhost:${PORT} (modelo: ${MODEL}${DEMO_MODE ? ', MODO DEMO' : ''})`);
  console.log('👉 Abre la app en http://localhost:4200');
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`⚠️  El puerto ${PORT} ya está en uso. Cierra la otra terminal donde está arrancada la app (Ctrl + C).`);
    process.exit(1);
  }
  throw err;
});
