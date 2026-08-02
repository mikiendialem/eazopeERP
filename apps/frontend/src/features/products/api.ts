import { apiClient } from "../../lib/apiClient";
import type { Category, CreateProductInput, Product, UpdateProductInput } from "./types";

export async function listCategories() {
  const { data } = await apiClient.get<Category[]>("/products/categories");
  return data;
}

export async function createCategory(name: string) {
  const { data } = await apiClient.post<Category>("/products/categories", { name });
  return data;
}

export async function listProducts(params?: { search?: string; categoryId?: number }) {
  const { data } = await apiClient.get<Product[]>("/products", { params });
  return data;
}

export async function getProduct(id: number) {
  const { data } = await apiClient.get<Product>(`/products/${id}`);
  return data;
}

export async function createProduct(input: CreateProductInput) {
  const { data } = await apiClient.post<Product>("/products", input);
  return data;
}

export async function updateProduct(id: number, input: UpdateProductInput) {
  const { data } = await apiClient.patch<Product>(`/products/${id}`, input);
  return data;
}

export async function archiveProduct(id: number) {
  const { data } = await apiClient.delete<Product>(`/products/${id}`);
  return data;
}