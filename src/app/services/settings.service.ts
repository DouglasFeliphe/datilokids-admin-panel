import { Injectable } from '@angular/core';
import { CrudService } from '../core/services/crud.service';
import type { Settings } from '../models';

@Injectable({ providedIn: 'root' })
export class SettingsService extends CrudService<Settings> {
  protected readonly resource = 'settings';
}
