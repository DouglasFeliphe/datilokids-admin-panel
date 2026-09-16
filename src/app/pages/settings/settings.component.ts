import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-settings',
  imports: [MatCardModule],
  templateUrl: './settings.component.html',
  styleUrl: '../page.scss',
})
export class SettingsComponent {}