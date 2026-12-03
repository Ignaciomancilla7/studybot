# 🤖 StudyBot

App que convierte un tema o unos apuntes en un **test de repaso interactivo** generado con IA (Gemini).

- **Usuario:** estudiantes de FP / Bachillerato que quieren repasar antes de un examen.
- **Problema:** hacer preguntas de repaso a mano lleva mucho tiempo.
- **Solución:** pegas el tema, eliges nº de preguntas y dificultad, y StudyBot crea el test, lo corrige al momento y explica cada respuesta.

## Integrantes
- _Nombre 1_
- _Nombre 2_

## Tecnologías
| Parte | Tecnología |
|---|---|
| Frontend | Angular 22 (componentes standalone, signals, formularios reactivos, HttpClient) |
| Backend | Node.js + Express 5 |
| IA | Gemini (`gemini-2.5-flash`) con el SDK oficial `@google/genai` |

## Estructura
```
package.json   arranca backend + frontend a la vez (npm start)
backend/
  server.js        API Express: POST /api/quiz, validación, errores 400/500
  prompt.js        prompt (rol, tarea, restricciones, formato) + esquema JSON
  demo-quiz.json   test de ejemplo para el modo demo
  .env.example     variables necesarias
frontend/
  proxy.conf.json  reenvía /api del puerto 4200 al backend (3000)
  src/app/
    components/quiz-form/    formulario con validación
    components/quiz-result/  tarjetas de preguntas + nota
    services/quiz.service.ts peticiones HTTP
    models/quiz.model.ts     interfaces
capturas/      capturas de pantalla
```

## Instalación y arranque
Desde la carpeta raíz del proyecto, en **una sola terminal**:
```bash
npm run instalar   # solo la primera vez (instala raíz, backend y frontend)
npm start          # arranca backend (3000) y frontend (4200) a la vez
```
Se abre el navegador en **http://localhost:4200**. Para parar: `Ctrl + C`.

**Para usar Gemini:** copia `backend/.env.example` a `backend/.env`, pega tu `GEMINI_API_KEY` (de Google AI Studio) y pon `DEMO_MODE=false`.

> **Plan B:** con `DEMO_MODE=true` el servidor devuelve un test de ejemplo sin llamar a Gemini (por si se agota la cuota durante la demo).

## API
`POST /api/quiz`
```json
{ "tema": "La fotosíntesis", "numPreguntas": 5, "dificultad": "media" }
```
- `200` → `{ "titulo": "...", "preguntas": [{ "enunciado", "opciones" (4), "correcta", "explicacion" }] }`
- `400` → datos no válidos (tema < 10 caracteres, nº fuera de 3–10, dificultad incorrecta)
- `500` → falta la API key o error / cuota de Gemini

## Prompt utilizado
Está en [`backend/prompt.js`](backend/prompt.js):
- **Rol:** «Eres StudyBot, un profesor experto en crear exámenes tipo test…»
- **Tarea:** crear N preguntas sobre el tema o apuntes del usuario.
- **Restricciones:** 4 opciones y una sola correcta, basarse solo en los apuntes, distractores creíbles, variar la posición de la correcta, explicación de máx. 2 frases, en español, lista vacía si el texto no es un tema de estudio.
- **Formato de salida:** JSON obligatorio con `responseMimeType: application/json` + `responseSchema`.

**Antes:** `Hazme 5 preguntas tipo test sobre {tema}` → texto libre, formato distinto cada vez, a veces sin solución.
**Después:** rol + tarea + restricciones + esquema JSON → respuesta siempre igual que se pinta en tarjetas.

## Capturas
| Formulario | Preguntas |
|---|---|
| ![](capturas/1-formulario.jpg) | ![](capturas/2-preguntas.jpg) |
| **Resultado** | **Error** |
| ![](capturas/3-resultado.jpg) | ![](capturas/4-error.jpg) |

## Reparto de tareas
| Tarea | Responsable |
|---|---|
| Servidor Express, validación, errores 400/500 | Nombre 1 |
| Prompt y esquema JSON | Nombre 1 |
| Formulario y validación en Angular | Nombre 2 |
| Componente de resultado y estilos | Nombre 2 |
| Servicio HTTP, README y presentación | Los dos |
