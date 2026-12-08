import { Injectable } from '@angular/core';
import { CrudService } from '../core/services/crud.service';
import type { Dashboard } from '../models';

@Injectable({ providedIn: 'root' })
export class DashboardService extends CrudService<Dashboard> {
  protected readonly resource = 'dashboard';

  getDashboard() {
    return this.http.get<Dashboard>(`${this.baseUrl}/${this.resource}`);
  }
}
