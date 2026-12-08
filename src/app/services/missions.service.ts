import { Injectable } from '@angular/core';
import { CrudService } from '../core/services/crud.service';
import type { Mission } from '../models';

@Injectable({ providedIn: 'root' })
export class MissionsService extends CrudService<Mission> {
  protected readonly resource = 'missions';
}
