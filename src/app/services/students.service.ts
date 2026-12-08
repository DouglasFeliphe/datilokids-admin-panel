import { Injectable } from '@angular/core';
import { CrudService } from '../core/services/crud.service';
import type { Student } from '../models';

@Injectable({ providedIn: 'root' })
export class StudentsService extends CrudService<Student> {
  protected readonly resource = 'students';
}
