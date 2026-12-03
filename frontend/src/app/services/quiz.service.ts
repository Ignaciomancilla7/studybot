import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Quiz, QuizRequest } from '../models/quiz.model';

@Injectable({ providedIn: 'root' })
export class QuizService {
  private http = inject(HttpClient);
  // Va a /api del propio localhost:4200; el proxy de Angular lo pasa al backend (3000)
  private apiUrl = '/api/quiz';

  generarQuiz(datos: QuizRequest): Observable<Quiz> {
    return this.http.post<Quiz>(this.apiUrl, datos).pipe(
      catchError((err: HttpErrorResponse) => {
        // Si el backend responde, trae su propio mensaje ({ error: '...' })
        const mensaje =
          typeof err.error?.error === 'string'
            ? err.error.error
            : err.status === 0 || err.status >= 500
              ? 'No se puede conectar con el servidor. ¿Está arrancado el backend?'
              : 'Ha ocurrido un error inesperado.';
        return throwError(() => new Error(mensaje));
      })
    );
  }
}
