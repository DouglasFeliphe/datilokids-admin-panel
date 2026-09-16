import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-missions',
  imports: [MatCardModule],
  templateUrl: './missions.component.html',
  styleUrl: '../page.scss',
})
export class MissionsComponent {}