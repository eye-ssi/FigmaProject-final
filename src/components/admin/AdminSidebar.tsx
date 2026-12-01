import { Link, useLocation } from 'react-router-dom';
import { JacohTulipIcon } from '@/components/JacohLogo';

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

const navItems: NavItem[] = [
  { label: 'Dashboard',    href: '/admin/dashboard',     icon: '📊' },
  { label: 'Products',     href: '/admin/products',      icon: '📦' },
  { label: 'Inventory',    href: '/admin/inventory',     icon: '🗃️' },
  { label: 'Transactions', href: '/admin/transactions',  icon: '🧾' },
  { label: 'Customers',    href: '/admin/customers',     icon: '👥' },
  { label: 'Reports',      href: '/admin/reports',       icon: '📈' },
  { label: 'Users',        href: '/admin/users',         icon: '👤' },
  { label: 'Settings',     href: '/admin/settings',      icon: '⚙️' },
  { label: 'Logout',       href: '/admin/logout',        icon: '🚪' },
];

export function AdminSidebar() {
  const { pathname } = useLocation();

  return (
    <aside className="w-64 bg-white border-r border-[#EBE5DF] min-h-screen flex flex-col flex-shrink-0">
      {/* Header / Logo */}
      <div className="px-6 py-5 border-b border-[#EBE5DF] flex items-center gap-3">
        <JacohTulipIcon size={28} />
        <div>
          <p className="text-[#221C1A] font-serif font-bold text-lg tracking-tight leading-none">
            Strand &amp; Co.
          </p>
          <p className="text-[9px] text-[#B86544] mt-0.5 uppercase tracking-widest font-bold">
            JACOH ADMIN
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 flex flex-col gap-0.5">
        {navItems.map((item) => {
          const isActive = pathname.includes(item.href);
          return (
            <Link
              key={item.href}
              to={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold mx-3 rounded-xl transition-all ${
                isActive
                  ? 'bg-[#B86544] text-white shadow-xs'
                  : 'text-stone-600 hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="text-sm leading-none">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Store Link */}
      <div className="p-4 border-t border-[#EBE5DF]">
        <Link
          to="/"
          className="block text-center text-xs font-semibold text-[#B86544] hover:underline"
        >
          ← Return to Storefront
        </Link>
      </div>
    </aside>
  );
}

export default AdminSidebar;
