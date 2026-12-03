import { Component, inject, signal } from '@angular/core';
import { QuizForm } from './components/quiz-form/quiz-form';
import { QuizResult } from './components/quiz-result/quiz-result';
import { QuizService } from './services/quiz.service';
import { Quiz, QuizRequest } from './models/quiz.model';

@Component({
  selector: 'app-root',
  imports: [QuizForm, QuizResult],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private quizService = inject(QuizService);

  // Estados de la app
  cargando = signal(false);
  error = signal<string | null>(null);
  quiz = signal<Quiz | null>(null);

  generar(datos: QuizRequest) {
    this.cargando.set(true);
    this.error.set(null);
    this.quiz.set(null);

    this.quizService.generarQuiz(datos).subscribe({
      next: (quiz) => {
        if (quiz.preguntas.length === 0) {
          this.error.set('No he podido crear preguntas con ese texto. Prueba con un tema de estudio.');
        } else {
          this.quiz.set(quiz);
          setTimeout(() =>
            document.querySelector('app-quiz-result')?.scrollIntoView({ behavior: 'smooth' })
          );
        }
        this.cargando.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.cargando.set(false);
      },
    });
  }

  nuevoTest() {
    this.quiz.set(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
