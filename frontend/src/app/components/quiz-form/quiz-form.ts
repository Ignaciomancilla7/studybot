import { Component, input, output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dificultad, QuizRequest } from '../../models/quiz.model';

@Component({
  selector: 'app-quiz-form',
  imports: [ReactiveFormsModule],
  templateUrl: './quiz-form.html',
  styleUrl: './quiz-form.css',
})
export class QuizForm {
  private fb = inject(FormBuilder);

  cargando = input(false);          // lo recibe del componente padre
  generar = output<QuizRequest>();  // avisa al padre con los datos del formulario

  dificultades: { valor: Dificultad; texto: string; emoji: string }[] = [
    { valor: 'facil', texto: 'Fácil', emoji: '🌱' },
    { valor: 'media', texto: 'Media', emoji: '🔥' },
    { valor: 'dificil', texto: 'Difícil', emoji: '🧠' },
  ];

  form = this.fb.nonNullable.group({
    tema: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(8000)]],
    numPreguntas: [5, [Validators.required, Validators.min(3), Validators.max(10)]],
    dificultad: ['media' as Dificultad, Validators.required],
  });

  get tema() { return this.form.controls.tema; }
  get numPreguntas() { return this.form.controls.numPreguntas; }

  enviar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // muestra los errores
      return;
    }
    const v = this.form.getRawValue();
    this.generar.emit({ ...v, tema: v.tema.trim(), numPreguntas: Number(v.numPreguntas) });
  }
}
