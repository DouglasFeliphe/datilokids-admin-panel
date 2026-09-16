import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-students',
  imports: [MatCardModule],
  templateUrl: './students.component.html',
  styleUrl: '../page.scss',
})
export class StudentsComponent {}