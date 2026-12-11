import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import {
  getProductById,
  saveProduct,
  isSkuUnique,
  ManagedProduct,
  ManagedVariant,
} from '@/lib/productService';
import { getSuppliers } from '@/lib/inventoryService';

const CATEGORIES = [
  'Shampoo',
  'Conditioner',
  'Hair Oils',
  'Styling Products',
  'Accessories',
];

export function AddEditProduct() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const suppliers = getSuppliers();
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: CATEGORIES[0],
    supplierId: '',
    description: '',
    price: 499,
    costPrice: 0,
    status: 'Active' as 'Active' | 'Inactive',
    weight: '250ml',
    stock: 25,
  });

  const [imageUrls, setImageUrls] = useState<string[]>([
    'https://placehold.co/400x400/F5EDE8/7B1F3A?text=Product+Photo',
  ]);

  const [variants, setVariants] = useState<ManagedVariant[]>([
    { id: 'v1', label: '250ml', sku: '', price: 499, stock: 25 },
  ]);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditing && id) {
      const existing = getProductById(id);
      if (existing) {
        setFormData({
          name: existing.name,
          sku: existing.sku,
          category: existing.category,
          supplierId: existing.supplierId || '',
          description: existing.description,
          price: existing.price,
          costPrice: existing.costPrice ?? 0,
          status: existing.status ?? 'Active',
          weight: existing.weight,
          stock: existing.stock,
        });
        setImageUrls(
          existing.images.length > 0
            ? existing.images
            : ['https://placehold.co/400x400/F5EDE8/7B1F3A?text=Product+Photo']
        );
        setVariants(existing.variants || []);
      } else {
        setError('Product not found in catalog.');
      }
    }
  }, [id, isEditing]);

  const handleAddImageUrl = () => {
    if (imageUrls.length >= 4) return;
    setImageUrls([...imageUrls, '']);
  };

  const handleUpdateImageUrl = (index: number, val: string) => {
    const updated = [...imageUrls];
    updated[index] = val;
    setImageUrls(updated);
  };

  const handleRemoveImageUrl = (index: number) => {
    setImageUrls(imageUrls.filter((_, i) => i !== index));
  };

  const handleAddVariant = () => {
    const newVariant: ManagedVariant = {
      id: `var-${Date.now()}`,
      label: '250ml',
      sku: '',
      price: formData.price,
      stock: 10,
    };
    setVariants([...variants, newVariant]);
  };

  const handleUpdateVariant = (
    index: number,
    field: keyof ManagedVariant,
    value: string | number
  ) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
  };

  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!formData.supplierId.trim()) {
      setError('Supplier is required.');
      return;
    }
    if (Number(formData.costPrice) < 0 || Number.isNaN(Number(formData.costPrice))) {
      setError('Cost price (₱) is required and must be 0 or higher.');
      return;
    }
    if (variants.length === 0) {
      setError('At least one variant is required.');
      return;
    }

    const seenSkus = new Set<string>();
    for (const v of variants) {
      if (!v.label.trim() || !v.sku.trim()) {
        setError('Every variant must have a label and a unique SKU.');
        return;
      }
      const lowerSku = v.sku.trim().toLowerCase();
      if (seenSkus.has(lowerSku) || !isSkuUnique(v.sku, isEditing ? id : undefined)) {
        setError(`SKU "${v.sku}" is already in use. Every variant SKU must be unique.`);
        return;
      }
      seenSkus.add(lowerSku);
      if (Number(v.price) < 0 || Number(v.stock) < 0) {
        setError('Variant price and stock must be 0 or higher.');
        return;
      }
    }

    const existing = isEditing && id ? getProductById(id) : undefined;
    const saved: ManagedProduct = {
      id: isEditing && id ? id : `prod-${Date.now()}`,
      name: formData.name.trim(),
      brand: existing?.brand,
      description: formData.description.trim(),
      ingredients: existing?.ingredients,
      category: formData.category as ManagedProduct['category'],
      price: Math.min(...variants.map((v) => Number(v.price))),
      costPrice: Number(formData.costPrice),
      status: formData.status,
      supplierId: formData.supplierId,
      sku: variants[0].sku.trim(),
      weight: variants[0].label.trim(),
      images: imageUrls.filter((u) => u.trim()),
      stock: variants.reduce((sum, v) => sum + Number(v.stock), 0),
      hasVariants: variants.length > 1,
      createdAt: existing?.createdAt || new Date().toISOString(),
      variants,
    };

    saveProduct(saved);
    setError('');
    setSaveSuccess(true);
    setTimeout(() => {
      navigate('/admin/products');
    }, 1000);
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header Breadcrumb & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
              <Link to="/admin/products" className="hover:text-[#7B1F3A]">
                Products
              </Link>
              <span>/</span>
              <span className="text-stone-800 font-medium">
                {isEditing ? 'Edit Product' : 'Add New Product'}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#2D1B1B]">
              {isEditing ? `Edit: ${formData.name || 'Product'}` : 'Add New Hair Care Product'}
            </h1>
          </div>
          <Link
            to="/admin/products"
            className="px-4 py-2 border border-stone-300 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 transition-colors self-start sm:self-auto"
          >
            ← Cancel
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        {saveSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
            <span>✓</span> Product saved successfully! Redirecting to products catalog...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Card 1: Core Details */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-[#7B1F3A] border-b border-stone-100 pb-3">
              1. Basic Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Argan Glow Restorative Hair Oil"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Supplier *
                </label>
                <select
                  required
                  value={formData.supplierId}
                  onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                >
                  <option value="">Select Supplier</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Detailed Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe active botanical ingredients, scalp benefits, and recommended use..."
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-1">
                  Base Price (₱ PHP) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: Number(e.target.value) })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                />
              </div>

            </div>
          </div>

          {/* Card 2: Gallery Image URLs */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h2 className="text-base font-bold text-[#7B1F3A]">
                2. Product Images (Up to 4 URLs)
              </h2>
              {imageUrls.length < 4 && (
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="text-xs font-bold text-[#C4622D] hover:underline"
                >
                  + Add Another Image URL
                </button>
              )}
            </div>

            <div className="space-y-3">
              {imageUrls.map((url, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-stone-100 border border-stone-200 overflow-hidden flex-shrink-0 flex items-center justify-center text-xs text-stone-400">
                    {url ? (
                      <img
                        src={url}
                        alt="preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      'N/A'
                    )}
                  </div>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => handleUpdateImageUrl(index, e.target.value)}
                    placeholder="https://images.example.com/product.jpg"
                    className="flex-1 px-4 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#7B1F3A]"
                  />
                  {imageUrls.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveImageUrl(index)}
                      className="p-2 text-stone-400 hover:text-red-500 rounded-lg hover:bg-red-50 text-xs"
                      title="Remove URL"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Variants */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-[#7B1F3A]">
                  3. Product Variants (Optional)
                </h2>
                <p className="text-xs text-stone-500">
                  Add bottle sizes (100ml, 250ml, 500ml) or scent formulas with custom pricing.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddVariant}
                className="px-3 py-1.5 bg-[#F5EDE8] text-[#7B1F3A] hover:bg-[#7B1F3A] hover:text-white rounded-lg text-xs font-bold transition-colors"
              >
                + Add Variant
              </button>
            </div>

            {variants.length === 0 ? (
              <p className="text-xs text-stone-400 italic py-2">
                No variants specified. This product will sell at base price ₱{formData.price}.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs divide-y divide-stone-200">
                  <thead>
                    <tr className="text-stone-400 uppercase tracking-wider font-semibold">
                      <th className="py-2">Variant Label</th>
                      <th className="py-2">Price (₱)</th>
                      <th className="py-2">Stock</th>
                      <th className="py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {variants.map((v, idx) => (
                      <tr key={v.id || idx}>
                        <td className="py-2 pr-3">
                          <input
                            type="text"
                            value={v.label}
                            onChange={(e) =>
                              handleUpdateVariant(idx, 'label', e.target.value)
                            }
                            placeholder="e.g. 500ml Family Size"
                            className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                          />
                        </td>
                        <td className="py-2 pr-3 w-32">
                          <input
                            type="number"
                            min="0"
                            value={v.price}
                            onChange={(e) =>
                              handleUpdateVariant(idx, 'price', Number(e.target.value))
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                          />
                        </td>
                        <td className="py-2 pr-3 w-28">
                          <input
                            type="number"
                            min="0"
                            value={v.stock}
                            onChange={(e) =>
                              handleUpdateVariant(idx, 'stock', Number(e.target.value))
                            }
                            className="w-full px-3 py-1.5 rounded-lg border border-stone-200 text-xs"
                          />
                        </td>
                        <td className="py-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(idx)}
                            className="text-stone-400 hover:text-red-500 font-bold px-2 py-1"
                          >
                            ✕
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Link
              to="/admin/products"
              className="px-6 py-3 rounded-xl border border-stone-300 text-stone-600 font-semibold text-sm hover:bg-stone-100 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              className="px-8 py-3 bg-[#7B1F3A] hover:bg-[#5a1629] text-white font-bold text-sm rounded-xl shadow-md transition-all active:scale-95"
            >
              {isEditing ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

export default AddEditProduct;
