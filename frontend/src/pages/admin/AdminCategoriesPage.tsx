import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminApi, extractErrorMessage } from '../../services/api';
import type { Category } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ConfirmationDialog } from '../../components/ConfirmationDialog';
import { useNotification } from '../../context/NotificationContext';

const INPUT_CLASS =
  'rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-3 py-2 text-sm text-[#172C3A] placeholder:text-[#777777] focus:border-[#EF8954] focus:bg-white focus:outline-none';

export function AdminCategoriesPage() {
  const { notify } = useNotification();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      setCategories(await adminApi.listCategories());
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to load categories.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await adminApi.updateCategory(editingId, { name, description, imageUrl });
        notify('Category updated.', 'success');
      } else {
        await adminApi.createCategory({ name, description, imageUrl });
        notify('Category created.', 'success');
      }
      setEditingId(null);
      setName('');
      setDescription('');
      setImageUrl('');
      await load();
    } catch (err) {
      notify(extractErrorMessage(err, 'Unable to save category.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#EF8954]">Departments</span>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#172C3A]">Manage Categories</h1>
        <p className="text-sm text-[#777777]">Organize your electronics catalog departments.</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-[#EEE7DF] bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-[#172C3A]">
          {editingId ? 'Edit Category' : 'Add Category'}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <input required placeholder="Category Name" value={name} onChange={(e) => setName(e.target.value)} className={INPUT_CLASS} />
          <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className={INPUT_CLASS} />
          <input placeholder="Image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className={INPUT_CLASS} />
        </div>
        <div className="mt-4 flex gap-3">
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-[#EF8954] px-4 py-2 text-sm font-bold text-white hover:bg-[#E2743D]">
            <Plus className="h-4 w-4" />
            {editingId ? 'Update Category' : 'Create Category'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setName('');
                setDescription('');
                setImageUrl('');
              }}
              className="rounded-xl border border-[#EEE7DF] bg-[#FFF9F3] px-4 py-2 text-sm font-semibold text-[#172C3A]"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat.id} className="flex flex-col justify-between rounded-2xl border border-[#EEE7DF] bg-white p-5 shadow-card">
              <div>
                <h3 className="font-display text-lg font-bold text-[#172C3A]">{cat.name}</h3>
                <p className="mt-1 text-xs text-[#777777]">{cat.description || 'No description'}</p>
              </div>
              <div className="mt-4 flex items-center gap-4 border-t border-[#EEE7DF] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(cat.id);
                    setName(cat.name);
                    setDescription(cat.description || '');
                    setImageUrl(cat.imageUrl || '');
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#EF8954] hover:underline"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(cat.id)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={deleteId !== null}
        title="Delete category?"
        message="Categories with assigned products cannot be deleted until products are reassigned."
        confirmLabel="Delete"
        danger
        onConfirm={async () => {
          if (deleteId !== null) {
            try {
              await adminApi.deleteCategory(deleteId);
              notify('Category deleted.', 'info');
              await load();
            } catch (err) {
              notify(extractErrorMessage(err, 'Unable to delete category.'), 'error');
            } finally {
              setDeleteId(null);
            }
          }
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
