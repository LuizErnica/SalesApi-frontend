import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  User, CreateUserDto, UpdateUserDto,
  Product, CreateProductDto, UpdateProductDto,
  Sale, CreateSaleDto
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private http: HttpClient) {}
  getAll()               { return this.http.get<User[]>('/api/users'); }
  getById(id: number)    { return this.http.get<User>(`/api/users/${id}`); }
  create(dto: CreateUserDto)         { return this.http.post<User>('/api/users', dto); }
  update(id: number, dto: UpdateUserDto) { return this.http.put<User>(`/api/users/${id}`, dto); }
  delete(id: number)     { return this.http.delete(`/api/users/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  constructor(private http: HttpClient) {}
  getAll()               { return this.http.get<Product[]>('/api/products'); }
  getById(id: number)    { return this.http.get<Product>(`/api/products/${id}`); }
  getByCategory(cat: string) { return this.http.get<Product[]>(`/api/products/category/${cat}`); }
  create(dto: CreateProductDto)          { return this.http.post<Product>('/api/products', dto); }
  update(id: number, dto: UpdateProductDto) { return this.http.put<Product>(`/api/products/${id}`, dto); }
  delete(id: number)     { return this.http.delete(`/api/products/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class SaleService {
  constructor(private http: HttpClient) {}
  getAll()               { return this.http.get<Sale[]>('/api/sales'); }
  getById(id: number)    { return this.http.get<Sale>(`/api/sales/${id}`); }
  getByUser(uid: number) { return this.http.get<Sale[]>(`/api/sales/user/${uid}`); }
  create(dto: CreateSaleDto)    { return this.http.post<Sale>('/api/sales', dto); }
  updateStatus(id: number, status: string) {
    return this.http.patch<Sale>(`/api/sales/${id}/status`, { status });
  }
  delete(id: number)     { return this.http.delete(`/api/sales/${id}`); }
}
