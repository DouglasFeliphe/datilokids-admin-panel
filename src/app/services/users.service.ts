import { Injectable } from '@angular/core';
import { CrudService } from '../core/services/crud.service';
import type { User } from '../models';

@Injectable({ providedIn: 'root' })
export class UsersService extends CrudService<User> {
  protected readonly resource = 'users';
}
