
import { useState } from 'react';
import {
  Link,
  NavLink,
  useNavigate,
} from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';
import { useCart } from '../context/CartContext.jsx';
import NotificationBell from '../components/notifications/NotificationList.jsx';


const ROLE_LINKS = {
  admin: [
    { to: '/admin', label: 'Dashboard', icon: 'dashboard', end: true },
    { to: '/admin/restaurants', label: 'Restaurants', icon: 'store' },
    { to: '/admin/users', label: 'Users', icon: 'users' },
    { to: '/manager/orders', label: 'Orders', icon: 'orders' },
    { to: '/manager/reports', label: 'Reports', icon: 'chart' },
    { to: '/manager/payments', label: 'Payments', icon: 'wallet' },
    { to: '/admin/activity', label: 'Activity', icon: 'activity' },
  ],

  manager: [
    { to: '/manager', label: 'Dashboard', icon: 'dashboard', end: true },
    { to: '/manager/orders', label: 'Orders', icon: 'orders' },
    { to: '/manager/menu', label: 'Menu', icon: 'menu' },
    { to: '/manager/tables', label: 'Tables', icon: 'store' },
    { to: '/manager/reports', label: 'Reports', icon: 'chart' },
    { to: '/manager/payments', label: 'Payments', icon: 'wallet' },
    { to: '/manager/settings', label: 'Settings', icon: 'settings' },
  ],

  waiter: [
    { to: '/waiter', label: 'Dashboard', icon: 'dashboard', end: true },
  ],

  cook: [
    { to: '/kitchen', label: 'Kitchen', icon: 'chef', end: true },
  ],

  delivery: [
    { to: '/delivery', label: 'Deliveries', icon: 'truck', end: true },
  ],

  customer: [
    { to: '/', label: 'Home', icon: 'home', end: true },
    { to: '/menu', label: 'Explore Menu', icon: 'menu' },
    { to: '/orders', label: 'My Orders', icon: 'orders' },
    { to: '/cart', label: 'My Cart', icon: 'cart' },
  ],
};


function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className: 'shrink-0',
  };

  const shapes = {
    dashboard: <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>,

    store: <>
      <path d="M3 10h18l-2-6H5l-2 6Z" />
      <path d="M5 10v10h14V10" />
      <path d="M9 20v-6h6v6" />
    </>,

    users: <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>,

    orders: <>
      <path d="M5 4h14v17H5z" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </>,

    menu: <>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </>,

    chart: <>
      <path d="M3 3v18h18" />
      <path d="m7 14 4-4 4 3 6-7" />
    </>,

    wallet: <>
      <rect x="3" y="5" width="18" height="15" rx="2" />
      <path d="M3 9h18M16 15h2" />
    </>,

    activity: <>
      <path d="M3 12h4l3-8 4 16 3-8h4" />
    </>,

    settings: <>
      <circle cx="12" cy="12" r="3" />
      <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z" />
    </>,

    chef: <>
      <path d="M6 12a5 5 0 1 1 9-3 4 4 0 1 1 3 7v5H6v-5a4 4 0 0 1 0-4Z" />
      <path d="M6 16h12" />
    </>,

    truck: <>
      <path d="M3 6h11v12H3z" />
      <path d="M14 10h4l3 4v4h-7z" />
      <circle cx="7" cy="19" r="2" />
      <circle cx="18" cy="19" r="2" />
    </>,

    home: <>
      <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z" />
    </>,

    cart: <>
      <circle cx="9" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
      <path d="M2 3h2l3 13h12l3-9H5" />
    </>,

    user: <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>,

    logout: <>
      <path d="M10 17l5-5-5-5M15 12H3" />
      <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
    </>,

    close: <>
      <path d="m18 6-12 12M6 6l12 12" />
    </>,

    chevron: <path d="m7 10 5 5 5-5" />,
  };

  return <svg {...common}>{shapes[name] || shapes.dashboard}</svg>;
}


function getInitials(name = 'User') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}


export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const role = user?.role;
  const links = role ? ROLE_LINKS[role] || [] : [];

  const roleName = role
    ? role.charAt(0).toUpperCase() + role.slice(1)
    : 'Guest';

  const homePath = {
    admin: '/admin',
    manager: '/manager',
    waiter: '/waiter',
    cook: '/kitchen',
    delivery: '/delivery',
    customer: '/',
  };

  const closeMenus = () => {
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const handleLogout = async () => {
    closeMenus();

    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  };

  const linkClass = ({ isActive }) =>
    `group relative flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-amber-400/10 text-amber-300'
        : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#111827]/95 text-white shadow-xl shadow-black/10 backdrop-blur-xl">

      <div className="mx-auto flex h-[76px] max-w-[1600px] items-center gap-5 px-4 sm:px-6 xl:px-8">

        {/* BRAND */}
        <Link
          to={homePath[role] || '/'}
          onClick={closeMenus}
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 text-xl font-black text-slate-950 shadow-lg shadow-amber-500/20">
            R
          </div>

          <div className="leading-tight">
            <div className="text-[19px] font-black tracking-[1.5px]">
              RUCHIR<span className="text-amber-400">.</span>
            </div>
            <div className="mt-1 text-[9px] font-semibold uppercase tracking-[2.2px] text-slate-400">
              Restaurant Management
            </div>
          </div>
        </Link>

        {/* DESKTOP ROLE NAVIGATION */}
        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 overflow-x-auto scrollbar-hide xl:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={Boolean(link.end)}
              className={linkClass}
            >
              <Icon name={link.icon} size={17} />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* RIGHT ACTIONS */}
        <div className="ml-auto hidden shrink-0 items-center gap-3 xl:flex">

          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:text-white"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/10 transition hover:-translate-y-0.5 hover:from-amber-300 hover:to-orange-300"
              >
                Get Started
              </Link>
            </>
          ) : (
            <>
              {/* Notification */}
              <div className="flex items-center justify-center border-r border-white/10 pr-3">
                <NotificationBell />
              </div>

              {/* Profile */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((value) => !value)}
                  className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] px-3 py-2 transition hover:border-amber-400/30 hover:bg-white/[0.08]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-300/30 bg-amber-400/10 text-sm font-bold text-amber-300">
                    {getInitials(user.name)}
                  </div>

                  <div className="max-w-[125px] text-left">
                    <p className="truncate text-xs font-bold text-white">
                      {user.name}
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                      {roleName}
                    </p>
                  </div>

                  <Icon name="chevron" size={15} />
                </button>

                {profileOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close profile menu"
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setProfileOpen(false)}
                    />

                    <div className="absolute right-0 top-[58px] z-50 w-72 overflow-hidden rounded-2xl border border-slate-700 bg-[#172235] shadow-2xl shadow-black/30">
                      <div className="bg-gradient-to-br from-amber-400/10 to-transparent p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-400/15 text-lg font-bold text-amber-300">
                            {getInitials(user.name)}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-bold text-white">
                              {user.name}
                            </p>
                            <p className="truncate text-xs text-slate-400">
                              {user.email}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 inline-flex rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          {roleName} Account
                        </div>
                      </div>

                      <div className="border-t border-white/[0.08] p-2">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-400/10"
                        >
                          <Icon name="logout" size={18} />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        {/* MOBILE TOGGLE */}
        <button
          type="button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          className="ml-auto rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-white transition hover:bg-white/10 xl:hidden"
        >
          <Icon name={mobileOpen ? 'close' : 'menu'} size={23} />
        </button>
      </div>

      {/* MOBILE NAVIGATION DRAWER */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#111827] px-4 pb-5 pt-4 shadow-2xl xl:hidden">

          {user && (
            <div className="mb-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-400/10 font-bold text-amber-300">
                {getInitials(user.name)}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-white">
                  {user.name}
                </p>
                <p className="mt-0.5 text-xs font-medium text-amber-400">
                  {roleName}
                </p>
              </div>

              <NotificationBell />
            </div>
          )}

          <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={Boolean(link.end)}
                onClick={closeMenus}
                className={({ isActive }) =>
                  `flex min-h-[48px] items-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition ${
                    isActive
                      ? 'border-amber-400/30 bg-amber-400/10 text-amber-300'
                      : 'border-white/[0.07] bg-white/[0.03] text-slate-300 hover:bg-white/[0.08] hover:text-white'
                  }`
                }
              >
                <Icon name={link.icon} size={17} />
                <span>{link.label}</span>

                {link.to === '/cart' && itemCount > 0 && (
                  <span className="ml-auto rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                    {itemCount}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {!user ? (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={closeMenus}
                className="rounded-xl border border-white/10 py-3 text-center text-sm font-semibold text-white"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={closeMenus}
                className="rounded-xl bg-amber-400 py-3 text-center text-sm font-bold text-slate-950"
              >
                Register
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-400/5 py-3 text-sm font-bold text-red-400 transition hover:bg-red-400/10"
            >
              <Icon name="logout" size={18} />
              Sign Out
            </button>
          )}

          <p className="mt-5 text-center text-[10px] font-medium uppercase tracking-[2px] text-slate-600">
            Ruchir Restaurant Management System
          </p>
        </div>
      )}
    </header>
  );
}
