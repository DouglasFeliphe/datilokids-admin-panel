import { Injectable } from '@angular/core';
import { CrudService } from '../core/services/crud.service';

export interface Report {
  id: number;
  title: string;
  date: string;
  studentId?: number;
  classId?: number;
}

@Injectable({ providedIn: 'root' })
export class ReportsService extends CrudService<Report> {
  protected readonly resource = 'reports';
}
