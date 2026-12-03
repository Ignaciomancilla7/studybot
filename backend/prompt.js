// Prompt de StudyBot: ROL + TAREA + RESTRICCIONES + FORMATO DE SALIDA

// ROL
const SYSTEM_INSTRUCTION = `
Eres StudyBot, un profesor experto en crear exámenes tipo test para estudiantes
de Formación Profesional y Bachillerato. Tu objetivo es ayudarles a repasar.
`.trim();

const NIVELES = {
  facil: 'fácil: preguntas directas sobre definiciones y conceptos básicos',
  media: 'media: preguntas que obliguen a relacionar conceptos',
  dificil: 'difícil: preguntas de aplicación práctica y casos concretos, con distractores muy plausibles',
};

function buildPrompt(tema, numPreguntas, dificultad) {
  return `
TAREA:
Crea un test de ${numPreguntas} preguntas sobre el siguiente tema o apuntes.

TEMA / APUNTES:
"""
${tema}
"""

RESTRICCIONES:
- Dificultad ${NIVELES[dificultad]}.
- Cada pregunta tiene exactamente 4 opciones y solo UNA es correcta.
- Si te paso apuntes, basa las preguntas SOLO en su contenido; no inventes datos.
- Las opciones incorrectas deben ser creíbles, no absurdas.
- No repitas preguntas y varía la posición de la respuesta correcta.
- La explicación debe tener como máximo 2 frases y decir por qué la correcta es correcta.
- Escribe todo en español.
- Si el texto no es un tema de estudio válido, devuelve "preguntas": [].

FORMATO DE SALIDA:
JSON con "titulo" (máx. 6 palabras) y "preguntas": lista de objetos con
"enunciado", "opciones" (4 textos), "correcta" (índice 0-3) y "explicacion".
`.trim();
}

// Esquema que obliga a Gemini a responder siempre con este JSON
const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    titulo: { type: 'STRING' },
    preguntas: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          enunciado: { type: 'STRING' },
          opciones: { type: 'ARRAY', items: { type: 'STRING' }, minItems: 4, maxItems: 4 },
          correcta: { type: 'INTEGER' },
          explicacion: { type: 'STRING' },
        },
        required: ['enunciado', 'opciones', 'correcta', 'explicacion'],
      },
    },
  },
  required: ['titulo', 'preguntas'],
};

module.exports = { SYSTEM_INSTRUCTION, buildPrompt, RESPONSE_SCHEMA };
