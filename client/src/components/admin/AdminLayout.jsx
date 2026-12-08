
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const links = [
  { label: 'Dashboard', path: '/admin', icon: '▦' },
  { label: 'Restaurants', path: '/admin/restaurants', icon: '▤' },
  { label: 'Users', path: '/admin/users', icon: '♙' },
  { label: 'Activity Logs', path: '/admin/activity', icon: '◷' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <aside className="w-full bg-slate-950 text-white lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col">
        <div className="border-b border-white/10 px-6 py-6">
          <h1 className="text-xl font-bold tracking-wide">
            TABLE & THYME
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Super Admin Panel
          </p>
        </div>

        <nav className="flex gap-2 overflow-x-auto p-4 lg:flex-1 lg:flex-col">
          {links.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden border-t border-white/10 p-5 lg:block">
          <p className="truncate text-sm font-semibold">
            {user?.name || 'Administrator'}
          </p>
          <p className="truncate text-xs text-slate-400">
            {user?.email || 'Admin account'}
          </p>
          <button
            onClick={handleLogout}
            className="mt-4 w-full rounded-lg border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 lg:ml-64">
        <header className="flex items-center justify-between border-b bg-white px-5 py-4 sm:px-8">
          <div>
            <p className="text-xs text-slate-500">Platform management</p>
            <h2 className="font-semibold text-slate-900">
              Administration
            </h2>
          </div>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            SUPER ADMIN
          </span>
        </header>

        <div className="p-5 sm:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
