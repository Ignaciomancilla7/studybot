import { Component, computed, effect, input, output, signal } from '@angular/core';
import { Quiz } from '../../models/quiz.model';

@Component({
  selector: 'app-quiz-result',
  templateUrl: './quiz-result.html',
  styleUrl: './quiz-result.css',
})
export class QuizResult {
  quiz = input.required<Quiz>();
  nuevo = output<void>();

  letras = ['A', 'B', 'C', 'D'];
  respuestas = signal<(number | null)[]>([]); // opción elegida en cada pregunta

  respondidas = computed(() => this.respuestas().filter((r) => r !== null).length);
  aciertos = computed(() =>
    this.respuestas().filter((r, i) => r === this.quiz().preguntas[i].correcta).length
  );
  terminado = computed(() => this.respondidas() === this.quiz().preguntas.length);
  nota = computed(() => Math.round((this.aciertos() / this.quiz().preguntas.length) * 100) / 10);

  constructor() {
    // Reinicia las respuestas cada vez que llega un test nuevo
    effect(() => this.respuestas.set(this.quiz().preguntas.map(() => null)));
  }

  responder(pregunta: number, opcion: number) {
    if (this.respuestas()[pregunta] !== null) return; // solo se responde una vez
    this.respuestas.update((r) => r.map((v, i) => (i === pregunta ? opcion : v)));
  }

  claseOpcion(p: number, o: number): string {
    const r = this.respuestas()[p];
    if (r === null) return '';
    if (o === this.quiz().preguntas[p].correcta) return 'correcta';
    return o === r ? 'incorrecta' : 'apagada';
  }

  reintentar() {
    this.respuestas.set(this.quiz().preguntas.map(() => null));
  }
}
