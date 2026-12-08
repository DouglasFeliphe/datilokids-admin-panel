import { Injectable } from '@angular/core';
import { CrudService } from '../core/services/crud.service';
import type { SchoolClass } from '../models';

@Injectable({ providedIn: 'root' })
export class ClassesService extends CrudService<SchoolClass> {
  protected readonly resource = 'classes';
}
