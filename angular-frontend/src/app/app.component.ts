import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Pronto ganarás tu primer millón';
  subtitulo = '¡Haz clic aquí para reclamarlo!';
  descripcion = 'La disciplina, la constancia y el aprendizaje, son la clave del exito, nada es facíl!.';
}
