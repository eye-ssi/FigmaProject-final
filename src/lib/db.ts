import { supabase, isSupabaseConfigured } from './supabase';
import {
  Product,
  Customer,
  Order,
  AdminUser,
  mockProducts as PRODUCTS,
  mockCustomers as CUSTOMERS,
  mockOrders as ORDERS,
  mockAdminUsers as ADMIN_USERS,
} from './mockData';

export async function fetchProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase) return PRODUCTS;
  const { data, error } = await supabase.from('products').select('*').order('name');
  if (error || !data) {
    console.warn('Supabase fetchProducts fallback:', error?.message);
    return PRODUCTS;
  }
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    price: Number(row.price),
    sku: row.sku,
    weight: row.weight,
    images: row.images ?? [],
    stock: row.stock,
    hasVariants: row.has_variants,
    variants: row.variants ?? [],
  }));
}

export async function fetchCustomers(): Promise<Customer[]> {
  if (!isSupabaseConfigured || !supabase) return CUSTOMERS;
  const { data, error } = await supabase.from('customers').select('*').order('created_at', { ascending: false });
  if (error || !data) {
    console.warn('Supabase fetchCustomers fallback:', error?.message);
    return CUSTOMERS;
  }
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    city: row.city,
    postalCode: row.postal_code,
    createdAt: row.created_at,
    totalOrders: row.total_orders,
    totalSpent: Number(row.total_spent),
  }));
}

export async function fetchOrders(): Promise<Order[]> {
  if (!isSupabaseConfigured || !supabase) return ORDERS;
  const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
  if (error || !data) {
    console.warn('Supabase fetchOrders fallback:', error?.message);
    return ORDERS;
  }
  return data.map((row) => ({
    id: row.id,
    customerId: row.customer_id,
    customerName: row.customer_name,
    items: row.items ?? [],
    subtotal: Number(row.subtotal),
    total: Number(row.total),
    status: row.status,
    paymentMethod: row.payment_method,
    gcashRef: row.gcash_ref,
    deliveryAddress: row.delivery_address,
    createdAt: row.created_at,
  }));
}

export async function createOrder(order: Order): Promise<{ ok: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) return { ok: true };
  const { error } = await supabase.from('orders').insert({
    id: order.id,
    customer_id: order.customerId,
    customer_name: order.customerName,
    items: order.items,
    subtotal: order.subtotal,
    total: order.total,
    status: order.status,
    payment_method: order.paymentMethod,
    gcash_ref: order.gcashRef,
    delivery_address: order.deliveryAddress,
    created_at: order.createdAt,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  if (!isSupabaseConfigured || !supabase) return ADMIN_USERS;
  const { data, error } = await supabase.from('admin_users').select('*').order('name');
  if (error || !data) {
    console.warn('Supabase fetchAdminUsers fallback:', error?.message);
    return ADMIN_USERS;
  }
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    lastLogin: row.last_login,
  }));
}
