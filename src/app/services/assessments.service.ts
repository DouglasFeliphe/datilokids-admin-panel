import { Injectable } from '@angular/core';
import { CrudService } from '../core/services/crud.service';
import type { Assessment } from '../models';

@Injectable({ providedIn: 'root' })
export class AssessmentsService extends CrudService<Assessment> {
  protected readonly resource = 'assessments';
}
