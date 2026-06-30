// Auth
export interface LoginDto    { email: string; password: string; }
export interface RegisterDto { name: string; email: string; password: string; }
export interface AuthResponse {
  token: string; name: string; email: string; role: string; expiresAt: string;
}

// User
export interface User {
  id: number; name: string; email: string;
  role: string; isActive: boolean; createdAt: string;
}
export interface CreateUserDto {
  name: string; email: string; password: string; role: string;
}
export interface UpdateUserDto {
  name?: string; email?: string; password?: string; isActive?: boolean;
}

// Product
export interface Product {
  id: number; name: string; description: string;
  price: number; stockQuantity: number; category: string;
  isActive: boolean; createdAt: string;
}
export interface CreateProductDto {
  name: string; description: string;
  price: number; stockQuantity: number; category: string;
}
export interface UpdateProductDto {
  name?: string; description?: string;
  price?: number; stockQuantity?: number;
  category?: string; isActive?: boolean;
}

// Sale
export interface SaleItem {
  id: number; productId: number; productName: string;
  quantity: number; unitPrice: number; subtotal: number;
}
export interface Sale {
  id: number; userId: number; userName: string;
  saleDate: string; totalAmount: number;
  status: string; notes?: string; items: SaleItem[];
}
export interface CreateSaleDto {
  userId: number; notes?: string;
  items: { productId: number; quantity: number }[];
}
