
import { useCallback, useEffect, useState } from 'react';

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/$/, '');

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return '—';

  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const statusStyle = (status = '') => {
  const value = status.toLowerCase();

  if (['success', 'paid', 'completed', 'delivered'].includes(value)) {
    return 'bg-emerald-50 text-emerald-700';
  }

  if (['pending', 'processing', 'preparing'].includes(value)) {
    return 'bg-amber-50 text-amber-700';
  }

  if (['failed', 'cancelled', 'rejected'].includes(value)) {
    return 'bg-red-50 text-red-700';
  }

  return 'bg-slate-100 text-slate-600';
};

function StatCard({ title, value, subtitle, icon, accent }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            {value}
          </h3>
          <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl ${accent}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ title, subtitle, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="py-10 text-center text-sm text-slate-500">
      {message}
    </div>
  );
}

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const token =
        localStorage.getItem('rms_token') ||
        localStorage.getItem('accessToken');

      const response = await fetch(`${API_BASE}/admin/dashboard`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || 'Unable to load admin dashboard');
      }

      // Supports the standard { success, data } API response.
      const payload = result.data ?? result;

      setDashboard(payload);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const stats = dashboard?.statistics || {};
  const recentOrders = dashboard?.recentOrders || [];
  const recentRestaurants = dashboard?.recentRestaurants || [];

  const restaurantActivePercent = stats.totalRestaurants
    ? Math.round((stats.activeRestaurants / stats.totalRestaurants) * 100)
    : 0;

  const userActivePercent = stats.totalUsers
    ? Math.round((stats.activeUsers / stats.totalUsers) * 100)
    : 0;

  if (loading && !dashboard) {
    return (
      <div className="min-h-screen bg-slate-50 p-5 md:p-8">
        <div className="mx-auto max-w-7xl animate-pulse space-y-6">
          <div className="h-10 w-64 rounded-lg bg-slate-200" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-36 rounded-2xl bg-slate-200" />
            ))}
          </div>
          <div className="h-72 rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="min-h-screen bg-slate-50 p-5 md:p-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <div className="text-3xl">⚠️</div>
          <h2 className="mt-3 text-lg font-bold text-slate-900">
            Dashboard could not load
          </h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <button
            onClick={fetchDashboard}
            className="mt-5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
              Ruchir Super Admin
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              Dashboard Overview
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Monitor your restaurants, users, orders and revenue.
            </p>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-100 disabled:opacity-60"
          >
            <span>{loading ? '⏳' : '↻'}</span>
            {loading ? 'Refreshing...' : 'Refresh data'}
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Latest refresh failed: {error}
          </div>
        )}

        {/* Main statistics */}
        <section>
          <SectionHeading
            title="Platform Statistics"
            subtitle="Live totals from your database"
          />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Restaurants"
              value={stats.totalRestaurants ?? 0}
              subtitle={`${stats.activeRestaurants ?? 0} active restaurants`}
              icon="🏨"
              accent="bg-amber-50"
            />

            <StatCard
              title="Total Users"
              value={stats.totalUsers ?? 0}
              subtitle={`${stats.activeUsers ?? 0} active accounts`}
              icon="👥"
              accent="bg-blue-50"
            />

            <StatCard
              title="Total Orders"
              value={stats.totalOrders ?? 0}
              subtitle={`${stats.ordersToday ?? 0} orders today`}
              icon="🧾"
              accent="bg-violet-50"
            />

            <StatCard
              title="Total Revenue"
              value={formatCurrency(stats.totalRevenue)}
              subtitle={`${formatCurrency(stats.revenueToday)} today`}
              icon="₹"
              accent="bg-emerald-50"
            />
          </div>
        </section>

        {/* Revenue and order overview */}
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <SectionHeading
              title="Revenue Overview"
              subtitle="Successful payments recorded in the database"
            />

            <p className="text-3xl font-bold text-slate-900">
              {formatCurrency(stats.totalRevenue)}
            </p>

            <div className="mt-6 rounded-xl bg-emerald-50 p-4">
              <p className="text-sm font-medium text-emerald-700">
                Revenue collected today
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-800">
                {formatCurrency(stats.revenueToday)}
              </p>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              This is a total comparison, not a daily revenue trend chart.
              Historical chart data can be added in the next backend phase.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <SectionHeading
              title="Platform Health"
              subtitle="Active accounts across your platform"
            />

            <div className="space-y-6">
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    Active Restaurants
                  </span>
                  <span className="font-bold text-slate-900">
                    {stats.activeRestaurants ?? 0} / {stats.totalRestaurants ?? 0}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all"
                    style={{ width: `${restaurantActivePercent}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {restaurantActivePercent}% active
                </p>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    Active Users
                  </span>
                  <span className="font-bold text-slate-900">
                    {stats.activeUsers ?? 0} / {stats.totalUsers ?? 0}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-500 transition-all"
                    style={{ width: `${userActivePercent}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {userActivePercent}% active
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Inactive restaurants</p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {stats.inactiveRestaurants ?? 0}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">Inactive users</p>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {stats.inactiveUsers ?? 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recent orders */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <SectionHeading
            title="Recent Orders"
            subtitle="Latest orders across all restaurants"
          />

          {recentOrders.length === 0 ? (
            <EmptyState message="No orders found yet." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-500">
                    <th className="px-3 py-3 font-semibold">Order</th>
                    <th className="px-3 py-3 font-semibold">Customer</th>
                    <th className="px-3 py-3 font-semibold">Restaurant</th>
                    <th className="px-3 py-3 font-semibold">Amount</th>
                    <th className="px-3 py-3 font-semibold">Order Status</th>
                    <th className="px-3 py-3 font-semibold">Payment</th>
                    <th className="px-3 py-3 font-semibold">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr
                      key={order._id || order.id || order.orderNumber}
                      className="border-b border-slate-50 last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-3 py-4 font-semibold text-slate-900">
                        {order.orderNumber || '—'}
                      </td>
                      <td className="px-3 py-4 text-slate-700">
                        {order.customerName || 'Customer'}
                      </td>
                      <td className="px-3 py-4 text-slate-700">
                        {order.restaurant?.name || '—'}
                      </td>
                      <td className="px-3 py-4 font-semibold text-slate-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-3 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(order.status)}`}>
                          {order.status || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-3 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(order.paymentStatus)}`}>
                          {order.paymentStatus || 'Unknown'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-4 text-xs text-slate-500">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent restaurants */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <SectionHeading
            title="Recently Added Restaurants"
            subtitle="Latest restaurants registered on the platform"
          />

          {recentRestaurants.length === 0 ? (
            <EmptyState message="No restaurants registered yet." />
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {recentRestaurants.map((restaurant) => (
                <div
                  key={restaurant._id || restaurant.id}
                  className="flex items-start gap-3 rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl">
                    🏨
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold text-slate-900">
                      {restaurant.name}
                    </h3>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {restaurant.address || 'Address not added'}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      {formatDate(restaurant.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      restaurant.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {restaurant.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="pb-4 text-center text-xs text-slate-400">
          RUCHIR Super Admin · Dashboard data is loaded from your backend.
        </p>
      </div>
    </div>
  );
}

// import { useEffect, useState } from 'react';
// import { Link } from 'react-router-dom';
// import  {api}  from '../../services/api';

// const money = (value) =>
//   new Intl.NumberFormat('en-IN', {
//     style: 'currency',
//     currency: 'INR',
//     maximumFractionDigits: 0,
//   }).format(Number(value || 0));

// export default function AdminDashboard() {
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');

//   async function loadDashboard() {
//     setLoading(true);
//     setError('');

//     try {
//       const response = await api.get('/admin/dashboard');
//       setData(response.data?.data ?? response.data);
//     } catch (err) {
//       setError(
//         err.response?.data?.message || 'Unable to load admin dashboard'
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     loadDashboard();
//   }, []);

//   const stats = data?.statistics || {};

//   const cards = [
//     {
//       label: 'Total Restaurants',
//       value: stats.totalRestaurants ?? 0,
//       detail: `${stats.activeRestaurants ?? 0} active`,
//       icon: '▤',
//     },
//     {
//       label: 'Total Users',
//       value: stats.totalUsers ?? 0,
//       detail: `${stats.activeUsers ?? 0} active`,
//       icon: '♙',
//     },
//     {
//       label: 'Total Orders',
//       value: stats.totalOrders ?? 0,
//       detail: `${stats.ordersToday ?? 0} today`,
//       icon: '▣',
//     },
//     {
//       label: 'Total Revenue',
//       value: money(stats.totalRevenue),
//       detail: `${money(stats.revenueToday)} today`,
//       icon: '₹',
//     },
//   ];

//   if (loading) {
//     return (
//       <div className="grid min-h-64 place-items-center">
//         <p className="text-sm text-slate-500">Loading dashboard...</p>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
//         <p className="font-semibold text-red-700">{error}</p>
//         <button
//           onClick={loadDashboard}
//           className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm text-white"
//         >
//           Try again
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-8">
//       <div className="flex flex-wrap items-center justify-between gap-4">
//         <div>
//           <p className="text-sm text-slate-500">Overview</p>
//           <h1 className="mt-1 text-2xl font-bold text-slate-900">
//             Admin Dashboard
//           </h1>
//           <p className="mt-1 text-sm text-slate-500">
//             Monitor your complete restaurant platform.
//           </p>
//         </div>

//         <button
//           onClick={loadDashboard}
//           className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-slate-50"
//         >
//           ↻ Refresh
//         </button>
//       </div>

//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         {cards.map((card) => (
//           <div
//             key={card.label}
//             className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
//           >
//             <div className="flex items-center justify-between">
//               <p className="text-sm text-slate-500">{card.label}</p>
//               <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-lg font-bold text-amber-700">
//                 {card.icon}
//               </span>
//             </div>
//             <h2 className="mt-5 text-2xl font-bold text-slate-900">
//               {card.value}
//             </h2>
//             <p className="mt-1 text-xs text-slate-500">{card.detail}</p>
//           </div>
//         ))}
//       </div>

//       <div className="grid gap-6 xl:grid-cols-2">
//         <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
//           <div className="flex items-center justify-between border-b p-5">
//             <div>
//               <h2 className="font-bold text-slate-900">Recent Restaurants</h2>
//               <p className="text-xs text-slate-500">Recently registered</p>
//             </div>
//             <Link
//               to="/admin/restaurants"
//               className="text-sm font-semibold text-amber-700"
//             >
//               View all →
//             </Link>
//           </div>

//           <div className="divide-y">
//             {(data?.recentRestaurants || []).length === 0 ? (
//               <p className="p-6 text-sm text-slate-500">
//                 No restaurants available.
//               </p>
//             ) : (
//               data.recentRestaurants.map((restaurant) => (
//                 <div
//                   key={restaurant._id}
//                   className="flex items-center justify-between gap-3 p-5"
//                 >
//                   <div className="min-w-0">
//                     <p className="truncate font-semibold text-slate-800">
//                       {restaurant.name}
//                     </p>
//                     <p className="truncate text-xs text-slate-500">
//                       {restaurant.address || 'No address added'}
//                     </p>
//                   </div>
//                   <span
//                     className={`rounded-full px-3 py-1 text-xs font-semibold ${
//                       restaurant.isActive
//                         ? 'bg-emerald-50 text-emerald-700'
//                         : 'bg-red-50 text-red-700'
//                     }`}
//                   >
//                     {restaurant.isActive ? 'Active' : 'Inactive'}
//                   </span>
//                 </div>
//               ))
//             )}
//           </div>
//         </section>

//         <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
//           <div className="border-b p-5">
//             <h2 className="font-bold text-slate-900">Recent Orders</h2>
//             <p className="text-xs text-slate-500">
//               Latest platform orders
//             </p>
//           </div>

//           <div className="divide-y">
//             {(data?.recentOrders || []).length === 0 ? (
//               <p className="p-6 text-sm text-slate-500">
//                 No orders available.
//               </p>
//             ) : (
//               data.recentOrders.map((order) => (
//                 <div
//                   key={order._id}
//                   className="flex items-center justify-between gap-3 p-5"
//                 >
//                   <div>
//                     <p className="font-semibold text-slate-800">
//                       {order.orderNumber || order._id}
//                     </p>
//                     <p className="text-xs text-slate-500">
//                       {order.restaurant?.name || 'Restaurant'} ·{' '}
//                       {order.customerName || 'Customer'}
//                     </p>
//                   </div>
//                   <div className="text-right">
//                     <p className="font-semibold">{money(order.total)}</p>
//                     <p className="text-xs capitalize text-slate-500">
//                       {order.status}
//                     </p>
//                   </div>
//                 </div>
//               ))
//             )}
//           </div>
//         </section>
//       </div>
//     </div>
//   );
// }
