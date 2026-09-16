import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/**
 * Base service genérico de CRUD contra o contrato REST (json-server).
 * Todos os recursos com `id` numérico herdam desta classe.
 */
@Injectable()
export abstract class CrudService<T extends { id: number }> {
  protected readonly http = inject(HttpClient);
  protected readonly baseUrl = environment.apiUrl;

  protected abstract readonly resource: string;

  list(query: string = ''): Observable<T[]> {
    return this.http.get<T[]>(`${this.baseUrl}/${this.resource}${query}`);
  }

  get(id: number): Observable<T> {
    return this.http.get<T>(`${this.baseUrl}/${this.resource}/${id}`);
  }

  create(payload: Partial<T>): Observable<T> {
    return this.http.post<T>(`${this.baseUrl}/${this.resource}`, payload);
  }

  update(id: number, payload: Partial<T>): Observable<T> {
    return this.http.put<T>(`${this.baseUrl}/${this.resource}/${id}`, payload);
  }

  patch(id: number, payload: Partial<T>): Observable<T> {
    return this.http.patch<T>(`${this.baseUrl}/${this.resource}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${this.resource}/${id}`);
  }
}