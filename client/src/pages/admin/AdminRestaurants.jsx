
import { useEffect, useState } from 'react';
import  {api}  from '../../services/api';

const emptyForm = {
  name: '',
  address: '',
  phone: '',
  taxPercent: 5,
  serviceChargePercent: 0,
  deliveryFee: 0,
  currency: 'INR',
};

export default function AdminRestaurants() {
  const [restaurants, setRestaurants] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadRestaurants() {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
      });

      if (search.trim()) params.set('search', search.trim());
      if (status) params.set('status', status);

      const response = await api.get(`/admin/restaurants?${params}`);
      const result = response.data?.data ?? response.data;

      setRestaurants(result.restaurants || []);
      setPagination(result.pagination || {});
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load restaurants');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRestaurants();
  }, [page, status]);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setNotice('');
  }

  function openEdit(restaurant) {
    setEditingId(restaurant._id);
    setForm({
      name: restaurant.name || '',
      address: restaurant.address || '',
      phone: restaurant.phone || '',
      taxPercent: restaurant.taxPercent ?? 5,
      serviceChargePercent: restaurant.serviceChargePercent ?? 0,
      deliveryFee: restaurant.deliveryFee ?? 0,
      currency: restaurant.currency || 'INR',
    });
    setShowForm(true);
    setNotice('');
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: [
        'taxPercent',
        'serviceChargePercent',
        'deliveryFee',
      ].includes(name)
        ? value
        : value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');

    const payload = {
      ...form,
      taxPercent: Number(form.taxPercent),
      serviceChargePercent: Number(form.serviceChargePercent),
      deliveryFee: Number(form.deliveryFee),
    };

    try {
      if (editingId) {
        await api.patch(`/admin/restaurants/${editingId}`, payload);
        setNotice('Restaurant updated successfully.');
      } else {
        await api.post('/admin/restaurants', payload);
        setNotice('Restaurant created successfully.');
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadRestaurants();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save restaurant');
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(restaurant) {
    const nextStatus = !restaurant.isActive;
    const confirmed = window.confirm(
      `${nextStatus ? 'Activate' : 'Deactivate'} ${restaurant.name}?`
    );

    if (!confirmed) return;

    setError('');
    setNotice('');

    try {
      await api.patch(
        `/admin/restaurants/${restaurant._id}/status`,
        { isActive: nextStatus }
      );
      setNotice(`Restaurant ${nextStatus ? 'activated' : 'deactivated'}.`);
      await loadRestaurants();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update status');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Restaurants
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage all restaurants registered on the platform.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
        >
          + Add Restaurant
        </button>
      </div>

      {notice && (
        <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 rounded-2xl border bg-white p-4 sm:flex-row">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setPage(1);
              loadRestaurants();
            }
          }}
          placeholder="Search name, address or phone..."
          className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm outline-none focus:border-amber-500"
        />

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border px-4 py-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <button
          onClick={() => {
            setPage(1);
            loadRestaurants();
          }}
          className="rounded-xl border px-5 py-3 text-sm font-semibold hover:bg-slate-50"
        >
          Search
        </button>
      </div>

      {showForm && (
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold">
              {editingId ? 'Edit Restaurant' : 'Create Restaurant'}
            </h2>
            <button
              onClick={() => setShowForm(false)}
              className="text-xl text-slate-400"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            {[
              ['name', 'Restaurant name', 'text'],
              ['address', 'Address', 'text'],
              ['phone', 'Phone', 'tel'],
              ['taxPercent', 'Tax percentage', 'number'],
              ['serviceChargePercent', 'Service charge percentage', 'number'],
              ['deliveryFee', 'Delivery fee', 'number'],
            ].map(([name, label, type]) => (
              <label key={name} className="space-y-2 text-sm font-medium">
                {label}
                <input
                  name={name}
                  type={type}
                  min={type === 'number' ? '0' : undefined}
                  step={type === 'number' ? '0.01' : undefined}
                  required={name === 'name'}
                  value={form[name]}
                  onChange={updateField}
                  className="w-full rounded-xl border px-4 py-3 font-normal outline-none focus:border-amber-500"
                />
              </label>
            ))}

            <label className="space-y-2 text-sm font-medium">
              Currency
              <select
                name="currency"
                value={form.currency}
                onChange={updateField}
                className="w-full rounded-xl border px-4 py-3"
              >
                <option value="INR">INR - Indian Rupee</option>
                <option value="USD">USD - US Dollar</option>
              </select>
            </label>

            <div className="flex items-end gap-3 sm:col-span-2">
              <button
                disabled={saving}
                className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-slate-950 disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Restaurant'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border px-6 py-3 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Restaurant</th>
                <th className="px-5 py-4">Phone</th>
                <th className="px-5 py-4">Currency</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">Loading restaurants...</td></tr>
              ) : restaurants.length === 0 ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No restaurants found.</td></tr>
              ) : restaurants.map((restaurant) => (
                <tr key={restaurant._id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">{restaurant.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{restaurant.address || 'No address'}</p>
                  </td>
                  <td className="px-5 py-4">{restaurant.phone || '—'}</td>
                  <td className="px-5 py-4">{restaurant.currency || 'INR'}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      restaurant.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}>
                      {restaurant.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => openEdit(restaurant)}
                      className="mr-3 font-semibold text-blue-700 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => toggleStatus(restaurant)}
                      className="font-semibold text-slate-600 hover:underline"
                    >
                      {restaurant.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t px-5 py-4 text-sm">
          <p className="text-slate-500">
            Total: {pagination.total ?? 0} restaurants
          </p>
          <div className="flex items-center gap-3">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border px-3 py-2 disabled:opacity-40"
            >
              Previous
            </button>
            <span>Page {page} of {pagination.totalPages || 1}</span>
            <button
              disabled={page >= (pagination.totalPages || 1)}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border px-3 py-2 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
