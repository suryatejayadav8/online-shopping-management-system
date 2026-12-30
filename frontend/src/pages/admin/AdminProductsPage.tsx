import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Upload, Pencil, Trash2 } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';
import type { Category, Product } from '../../types';
import { formatCurrency, resolveImageUrl } from '../../utils/format';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';
import { useNotification } from '../../context/NotificationContext';

const INITIAL_FORM = {
  categoryId: '',
  name: '',
  sku: '',
  brand: '',
  description: '',
  price: '',
  discountPercentage: '0',
  stockQuantity: '10',
  imageUrl: '',
  featured: false,
  active: true,
};

const INPUT_CLASS =
  'mt-1 w-full rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-3 py-2 text-sm text-[#172C3A] placeholder:text-[#777777] focus:border-[#EF8954] focus:bg-white focus:outline-none';

export function AdminProductsPage() {
  const { notify } = useNotification();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deactivateId, setDeactivateId] = useState<number | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([adminApi.listProducts(), adminApi.listCategories()]);
      setProducts(prods);
      setCategories(cats);
      if (cats.length > 0 && !form.categoryId) {
        setForm((prev) => ({ ...prev, categoryId: String(cats[0].id) }));
      }
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to load products.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      categoryId: Number(form.categoryId),
      name: form.name.trim(),
      sku: form.sku.trim(),
      brand: form.brand.trim() || undefined,
      description: form.description.trim(),
      price: Number(form.price),
      discountPercentage: Number(form.discountPercentage || 0),
      stockQuantity: Number(form.stockQuantity),
      imageUrl: form.imageUrl.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      featured: form.featured,
      active: form.active,
    };

    try {
      let saved: Product;
      if (editingId) {
        saved = await adminApi.updateProduct(editingId, payload);
        notify('Product updated.', 'success');
      } else {
        saved = await adminApi.createProduct(payload);
        notify('Product created.', 'success');
      }

      if (imageFile) {
        await adminApi.uploadProductImage(saved.id, imageFile);
        notify('Product image uploaded.', 'success');
      }

      setShowForm(false);
      setEditingId(null);
      setImageFile(null);
      setForm({ ...INITIAL_FORM, categoryId: categories[0] ? String(categories[0].id) : '' });
      await loadData();
    } catch (err) {
      notify(extractErrorMessage(err, 'Failed to save product.'), 'error');
    }
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      categoryId: String(p.categoryId),
      name: p.name,
      sku: p.sku,
      brand: p.brand || '',
      description: p.description,
      price: String(p.originalPrice),
      discountPercentage: String(p.discountPercentage),
      stockQuantity: String(p.stockQuantity),
      imageUrl: p.imageUrl,
      featured: p.featured,
      active: p.active,
    });
    setImageFile(null);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">Inventory</span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A]">Manage Products</h1>
          <p className="text-sm text-[#777777]">Add, edit, upload images, and manage electronics stock inventory.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setImageFile(null);
            setForm({ ...INITIAL_FORM, categoryId: categories[0] ? String(categories[0].id) : '' });
            setShowForm(!showForm);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#EF8954] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#E2743D]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-[#EEE7DF] bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-[#172C3A]">
            {editingId ? 'Edit Product' : 'Create Product'}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#172C3A]">Category *</label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className={INPUT_CLASS}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172C3A]">Product Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172C3A]">SKU *</label>
              <input required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className={INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172C3A]">Brand</label>
              <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className={INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172C3A]">Price (&#8377;) *</label>
              <input required type="number" step="0.01" min="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172C3A]">Discount (%)</label>
              <input type="number" step="0.01" min="0" max="90" value={form.discountPercentage} onChange={(e) => setForm({ ...form, discountPercentage: e.target.value })} className={INPUT_CLASS} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172C3A]">Stock Quantity *</label>
              <input required type="number" min="0" value={form.stockQuantity} onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })} className={INPUT_CLASS} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#172C3A]">Image URL</label>
              <input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." className={INPUT_CLASS} />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-[#172C3A]">Upload Image File (JPEG / PNG / WebP, max 5MB)</label>
              <div className="mt-1 flex items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-3.5 py-2 text-xs font-semibold text-[#172C3A] hover:border-[#EF8954]">
                  <Upload className="h-4 w-4 text-[#EF8954]" />
                  <span>{imageFile ? imageFile.name : 'Choose image file'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-[#172C3A]">Description *</label>
              <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={INPUT_CLASS} />
            </div>
            <div className="flex items-center gap-6 md:col-span-3">
              <label className="flex items-center gap-2 text-sm font-medium text-[#172C3A]">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-[#EF8954]" />
                Featured on Home Page
              </label>
              <label className="flex items-center gap-2 text-sm font-medium text-[#172C3A]">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="accent-[#EF8954]" />
                Active in Catalog
              </label>
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <button type="submit" className="rounded-xl bg-[#EF8954] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#E2743D]">Save Product</button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-5 py-2.5 text-sm font-semibold text-[#172C3A]">Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner label="Loading products..." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#EEE7DF] bg-white shadow-card">
          <table className="min-w-full divide-y divide-[#EEE7DF] text-left text-sm">
            <thead className="bg-[#FFF9F3] text-xs font-bold uppercase tracking-wider text-[#777777]">
              <tr>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEE7DF]">
              {products.map((p) => (
                <tr key={p.id} className="transition hover:bg-[#FFF9F3]/60">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <img src={resolveImageUrl(p.imageUrl)} alt={p.name} className="h-10 w-10 rounded-lg border border-[#EEE7DF] bg-[#FFF9F3] object-cover" />
                      <div>
                        <p className="font-bold text-[#172C3A]">{p.name}</p>
                        <p className="font-mono text-xs text-[#777777]">{p.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[#777777]">{p.categoryName}</td>
                  <td className="px-4 py-3.5 font-semibold text-[#172C3A]">
                    {formatCurrency(p.effectivePrice)}
                    {p.discountPercentage > 0 && (
                      <span className="ml-1.5 text-xs font-bold text-[#EF8954]">(-{p.discountPercentage}%)</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[#172C3A]">{p.stockQuantity}</td>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-[#FFF9F3] text-[#777777]'}`}>
                      {p.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button type="button" onClick={() => startEdit(p)} className="rounded-lg p-1.5 text-[#172C3A] transition hover:bg-[#FFF9F3] hover:text-[#EF8954]" aria-label={`Edit ${p.name}`}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      {p.active && (
                        <button type="button" onClick={() => setDeactivateId(p.id)} className="rounded-lg p-1.5 text-[#777777] transition hover:bg-rose-50 hover:text-rose-600" aria-label={`Deactivate ${p.name}`}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmationDialog
        open={deactivateId !== null}
        title="Deactivate product?"
        message="This product will be hidden from the customer storefront while preserving historical order records."
        confirmLabel="Deactivate"
        danger
        onConfirm={async () => {
          if (deactivateId !== null) {
            await adminApi.deleteProduct(deactivateId);
            notify('Product deactivated.', 'info');
            setDeactivateId(null);
            await loadData();
          }
        }}
        onCancel={() => setDeactivateId(null)}
      />
    </div>
  );
}
