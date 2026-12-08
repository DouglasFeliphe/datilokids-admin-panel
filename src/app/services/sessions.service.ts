import { Injectable } from '@angular/core';
import { CrudService } from '../core/services/crud.service';
import type { Session } from '../models';

@Injectable({ providedIn: 'root' })
export class SessionsService extends CrudService<Session> {
  protected readonly resource = 'sessions';
}
