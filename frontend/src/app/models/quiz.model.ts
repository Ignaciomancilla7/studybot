export type Dificultad = 'facil' | 'media' | 'dificil';

// Datos que el formulario envía al backend
export interface QuizRequest {
  tema: string;
  numPreguntas: number;
  dificultad: Dificultad;
}

export interface Pregunta {
  enunciado: string;
  opciones: string[];
  correcta: number; // índice de la opción correcta (0-3)
  explicacion: string;
}

// Respuesta que devuelve el backend
export interface Quiz {
  titulo: string;
  preguntas: Pregunta[];
}
