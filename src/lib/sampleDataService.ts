// Sample Data Seeder & Clear Utility (for testing & demo)
import { mockProducts, mockCustomers } from './mockData';
import { saveAllProducts } from './productService';
import { saveOnlineOrders, ManagedOrder } from './orderService';

const SAMPLE_FLAG_KEY = 'strand_sample_data_seeded';

export function isSampleDataSeeded(): boolean {
  return localStorage.getItem(SAMPLE_FLAG_KEY) === 'true';
}

export function seedSampleDataset(): void {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const yesterday = new Date(now.getTime() - 86400000).toISOString().split('T')[0];

  // 10 products with variants
  const sampleProducts = mockProducts.slice(0, 10).map((p, idx) => ({
    ...p,
    costPrice: Math.round(p.price * 0.55),
    status: 'Active' as const,
    createdAt: new Date(now.getTime() - (10 - idx) * 86400000).toISOString(),
    variants:
      p.variants.length > 0
        ? p.variants.map((v, vIdx) => ({
            ...v,
            sku: vIdx === 0 ? p.sku : `${p.sku}-${vIdx + 1}`,
          }))
        : [{ id: 'v1', label: p.weight || 'Standard', price: p.price, stock: p.stock, sku: p.sku }],
  }));
  saveAllProducts(sampleProducts);

  // 5 customers
  const sampleCustomers = mockCustomers.slice(0, 5);
  localStorage.setItem('strand_customers', JSON.stringify(sampleCustomers));

  // Sample online orders using real current dates
  const sampleOrders: ManagedOrder[] = [
    {
      id: 'ORD-SAMPLE-001',
      customerId: sampleCustomers[0].id,
      customerName: sampleCustomers[0].name,
      items: [
        {
          productId: sampleProducts[0].id,
          productName: sampleProducts[0].name,
          variant: sampleProducts[0].variants[0].label,
          qty: 2,
          price: sampleProducts[0].variants[0].price,
        },
      ],
      subtotal: sampleProducts[0].variants[0].price * 2,
      total: sampleProducts[0].variants[0].price * 2,
      status: 'Delivered',
      orderStatus: 'completed',
      paymentMethod: 'gcash',
      paymentStatus: 'paid',
      paymentReference: 'GCASH-SAMPLE-001',
      amountPaid: sampleProducts[0].variants[0].price * 2,
      paidAt: `${yesterday}T10:00:00.000Z`,
      orderType: 'online',
      gcashRef: 'GCASH-SAMPLE-001',
      deliveryAddress: sampleCustomers[0].address,
      courier: 'J&T Express',
      trackingNumber: 'JT-SAMPLE-001',
      createdAt: `${yesterday}T10:00:00.000Z`,
    },
    {
      id: 'ORD-SAMPLE-002',
      customerId: sampleCustomers[1].id,
      customerName: sampleCustomers[1].name,
      items: [
        {
          productId: sampleProducts[1].id,
          productName: sampleProducts[1].name,
          variant: sampleProducts[1].variants[0].label,
          qty: 1,
          price: sampleProducts[1].variants[0].price,
        },
      ],
      subtotal: sampleProducts[1].variants[0].price,
      total: sampleProducts[1].variants[0].price,
      status: 'Placed',
      orderStatus: 'pending',
      paymentMethod: 'gcash',
      paymentStatus: 'paid',
      paymentReference: 'GCASH-SAMPLE-002',
      amountPaid: sampleProducts[1].variants[0].price,
      paidAt: `${today}T09:00:00.000Z`,
      orderType: 'online',
      gcashRef: 'GCASH-SAMPLE-002',
      deliveryAddress: sampleCustomers[1].address,
      courier: 'LBC',
      trackingNumber: '',
      createdAt: `${today}T09:00:00.000Z`,
    },
  ];
  saveOnlineOrders(sampleOrders);

  // Sample walk-in sale using real current date
  const sampleSales = [
    {
      id: 'SALE-SAMPLE-001',
      customerId: 'walkin-guest',
      customerName: 'Walk-in Guest',
      items: [
        {
          productId: sampleProducts[2].id,
          productName: sampleProducts[2].name,
          variantId: sampleProducts[2].variants[0].id,
          variantLabel: sampleProducts[2].variants[0].label,
          sku: sampleProducts[2].variants[0].sku,
          price: sampleProducts[2].variants[0].price,
          qty: 1,
        },
      ],
      subtotal: sampleProducts[2].variants[0].price,
      discount: 0,
      total: sampleProducts[2].variants[0].price,
      paymentMethod: 'Cash',
      notes: 'Sample walk-in sale',
      recordedBy: 'Owner',
      status: 'Completed',
      createdAt: `${today}T11:30:00.000Z`,
    },
  ];
  localStorage.setItem('strand_sales', JSON.stringify(sampleSales));
  localStorage.setItem(SAMPLE_FLAG_KEY, 'true');
}

export function clearSampleDataset(): void {
  localStorage.removeItem('strand_products');
  localStorage.removeItem('strand_orders');
  localStorage.removeItem('strand_sales');
  localStorage.removeItem('strand_customers');
  localStorage.removeItem(SAMPLE_FLAG_KEY);
}
