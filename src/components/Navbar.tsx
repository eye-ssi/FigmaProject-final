import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useCustomerAuth } from '@/context/CustomerAuthContext';
import { JacohLogo } from '@/components/JacohLogo';

const NAV_CATEGORIES = [
  { label: 'Shop', path: '/shop' },
  { label: 'Shampoo', path: '/shop?cat=Shampoo' },
  { label: 'Conditioner', path: '/shop?cat=Conditioner' },
  { label: 'Oils', path: '/shop?cat=Oils' },
  { label: 'Styling', path: '/shop?cat=Styling' },
  { label: 'Tools', path: '/shop?cat=Tools' },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { totalItems } = useCart();
  const { isAuthenticated, customer, logout } = useCustomerAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FAF7F2] border-b border-[#EBE5DF]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Left: Brand Logo */}
          <Link to="/" className="flex-shrink-0 group">
            <JacohLogo size={36} />
          </Link>

          {/* Center: Navigation Links */}
          {location.pathname !== '/login' && (
            <nav className="hidden md:flex items-center space-x-7">
              {NAV_CATEGORIES.map((item) => {
                const isActive =
                  item.path === '/shop'
                    ? location.pathname === '/' || location.pathname === '/shop' && !location.search
                    : location.search.includes(`cat=${item.label}`);

                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    className={`text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-[#B86544] font-semibold'
                        : 'text-[#221C1A]/80 hover:text-[#B86544]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right: Actions (Search, Cart Bag, Account Profile) */}
          <div className="flex items-center space-x-4">
            {/* Search Trigger */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-[#221C1A]/70 hover:text-[#B86544] transition-colors"
              title="Search products"
              aria-label="Search"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            {/* Shopping Bag */}
            <Link
              to="/cart"
              className="relative p-2 text-[#221C1A]/70 hover:text-[#B86544] transition-colors"
              title="Shopping Cart"
              aria-label="Cart"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-[#B86544] text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* User Account / Profile */}
            {isAuthenticated ? (
              <div className="relative group">
                <button
                  className="flex items-center gap-1.5 p-2 text-[#221C1A]/80 hover:text-[#B86544] transition-colors text-xs font-semibold"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="hidden lg:inline">{customer?.name.split(' ')[0]}</span>
                </button>
                <div className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-lg border border-stone-200 py-2 hidden group-hover:block animate-fade-in z-50">
                  <div className="px-4 py-2 border-b border-stone-100 text-xs">
                    <p className="font-bold text-[#221C1A]">{customer?.name}</p>
                    <p className="text-stone-400 truncate">{customer?.email}</p>
                  </div>
                  <Link to="/cart" className="block px-4 py-2 text-xs text-stone-700 hover:bg-[#FAF7F2]">
                    My Cart ({totalItems})
                  </Link>
                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="p-2 text-[#221C1A]/70 hover:text-[#B86544] transition-colors"
                title="Sign in"
                aria-label="Account"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#221C1A] hover:text-[#B86544]"
              aria-label="Menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

        </div>

        {/* Search Bar Dropdown */}
        {searchOpen && (
          <form onSubmit={handleSearchSubmit} className="py-3 pb-4 border-t border-[#EBE5DF] flex items-center gap-2">
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search shampoo, oils, styling, tools..."
              className="flex-1 px-4 py-2 bg-white border border-[#EBE5DF] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#B86544]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#B86544] text-white text-sm font-semibold rounded-xl hover:bg-[#a05537]"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="px-3 py-2 text-stone-400 hover:text-stone-600 text-sm"
            >
              Cancel
            </button>
          </form>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FAF7F2] border-b border-[#EBE5DF] px-4 pt-2 pb-6 space-y-2">
          {NAV_CATEGORIES.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-[#221C1A] hover:bg-stone-200/50"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-stone-200 flex items-center justify-between px-3">
            <Link
              to="/admin-login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs text-stone-500 hover:text-[#B86544]"
            >
              Admin Portal →
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
