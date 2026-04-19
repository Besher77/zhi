import { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '../contexts/AuthContext';
import { Search, User, ShoppingCart, Menu, X, LogOut, LayoutDashboard, ChevronDown, Package, MapPin, CreditCard, UserCircle } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
export function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const { totalItems, openCart } = useCart();
  const { user, isAdmin, logout, openAuthDialog } = useAuth();
  const [, navigate] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const textColor = isScrolled ? 'text-foreground' : 'text-white/90';
  const hoverColor = 'hover:text-accent';

  return (
    <nav
      className={`fixed w-full z-40 transition-all duration-400 ${
        isScrolled ? 'bg-background/95 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-5'
      }`}
      data-testid="navbar"
    >
      <div className="container mx-auto px-4 md:px-8 flex items-center justify-between">

        <button
          className={`md:hidden ${textColor} ${hoverColor} transition-colors`}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          data-testid="mobile-menu-button"
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className="hidden md:flex items-center gap-7">
          {(['home', 'shop', 'product', 'pages', 'blog'] as const).map(item => (
            <Link
              key={item}
              href="/"
              className={`text-[11px] uppercase tracking-[0.15em] font-medium transition-colors duration-200 ${textColor} ${hoverColor}`}
              data-testid={`nav-link-${item}`}
            >
              {t(`nav.${item}`)}
            </Link>
          ))}
        </div>

        <div className="absolute left-1/2 transform -translate-x-1/2">
          <Link
            href="/"
            className={`font-serif text-2xl font-bold tracking-[0.3em] transition-colors ${isScrolled ? 'text-primary' : 'text-white'}`}
            data-testid="nav-logo"
          >
            ZHI
          </Link>
        </div>

        <div className="flex items-center gap-4 md:gap-5">
          <div className="hidden lg:flex items-center relative">
            <input
              type="search"
              placeholder={t('nav.searchPlaceholder')}
              className={`bg-transparent border-b text-[12px] py-1 px-2 pr-7 rtl:pr-2 rtl:pl-7 focus:outline-none transition-all w-36 xl:w-52 placeholder:text-current/50 ${
                isScrolled
                  ? 'border-foreground/20 text-foreground focus:border-accent'
                  : 'border-white/30 text-white focus:border-white'
              }`}
              data-testid="search-input"
            />
            <Search size={14} className={`absolute right-1 rtl:left-1 rtl:right-auto ${isScrolled ? 'text-muted-foreground' : 'text-white/60'}`} />
          </div>

          <button
            onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
            className={`text-[11px] font-semibold tracking-wider transition-colors ${hoverColor} px-1 ${textColor}`}
            data-testid="language-switcher"
          >
            {lang === 'en' ? 'عربي' : 'EN'}
          </button>

          {user ? (
            <div className="relative hidden sm:block" ref={userMenuRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className={`flex items-center gap-1.5 transition-colors ${hoverColor} ${textColor}`}
                data-testid="account-button"
              >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${isScrolled ? 'bg-primary text-white' : 'bg-white/20 text-white'}`}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <ChevronDown size={12} className={`transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 rtl:left-0 rtl:right-auto top-full mt-2 w-56 bg-background border border-border rounded-sm shadow-lg overflow-hidden z-50"
                  >
                    <div className="px-4 py-3 border-b border-border/60 bg-card">
                      <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {user.email?.trim() || user.phone || ''}
                      </p>
                    </div>
                    {isAdmin && (
                      <button
                        onClick={() => { setUserMenuOpen(false); navigate('/admin'); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-card hover:text-accent transition-colors"
                      >
                        <LayoutDashboard size={15} />
                        Admin Dashboard
                      </button>
                    )}
                    <Link
                      href="/my-orders"
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-card hover:text-accent transition-colors border-t border-border/60"
                    >
                      <Package size={15} />
                      {t('nav.myOrders')}
                    </Link>
                    <Link
                      href="/my-addresses"
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-card hover:text-accent transition-colors"
                    >
                      <MapPin size={15} />
                      {t('nav.myAddresses')}
                    </Link>
                    <Link
                      href="/my-payment-methods"
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-card hover:text-accent transition-colors"
                    >
                      <CreditCard size={15} />
                      {t('nav.myPayments')}
                    </Link>
                    <button
                      onClick={() => { void logout(); setUserMenuOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-card hover:text-destructive transition-colors border-t border-border/60"
                    >
                      <LogOut size={15} />
                      {lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={() => openAuthDialog('login')}
              className={`transition-colors ${hoverColor} hidden sm:block ${textColor}`}
              data-testid="account-button"
            >
              <User size={18} />
            </button>
          )}

          <button
            className={`relative transition-colors ${hoverColor} ${textColor}`}
            onClick={openCart}
            data-testid="cart-button"
          >
            <ShoppingCart size={18} />
            <AnimatePresence>
              {totalItems > 0 && (
                <motion.span
                  key={totalItems}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-2 -right-2 rtl:-left-2 rtl:right-auto bg-accent text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-bold"
                  data-testid="cart-count"
                >
                  {totalItems > 9 ? '9+' : totalItems}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden absolute top-full left-0 w-full bg-background border-t border-border shadow-lg py-4 px-6 flex flex-col gap-1"
            data-testid="mobile-menu"
          >
            {(['home', 'shop', 'product', 'pages', 'blog'] as const).map(item => (
              <Link
                key={item}
                href="/"
                className="text-sm py-2.5 border-b border-border/50 hover:text-accent transition-colors tracking-wider uppercase last:border-0"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t(`nav.${item}`)}
              </Link>
            ))}
            {user ? (
              <>
                {isAdmin && (
                  <button
                    onClick={() => { setIsMobileMenuOpen(false); navigate('/admin'); }}
                    className="text-sm py-2.5 border-b border-border/50 hover:text-accent transition-colors tracking-wider uppercase text-left"
                  >
                    Admin Dashboard
                  </button>
                )}
                <Link
                  href="/my-orders"
                  className="text-sm py-2.5 border-b border-border/50 hover:text-accent transition-colors tracking-wider uppercase block"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t('nav.myOrders')}
                </Link>
                <Link
                  href="/profile"
                  className="text-sm py-2.5 border-b border-border/50 hover:text-accent transition-colors tracking-wider uppercase block"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t('nav.myProfile')}
                </Link>
                <Link
                  href="/my-addresses"
                  className="text-sm py-2.5 border-b border-border/50 hover:text-accent transition-colors tracking-wider uppercase block"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t('nav.myAddresses')}
                </Link>
                <Link
                  href="/my-payment-methods"
                  className="text-sm py-2.5 border-b border-border/50 hover:text-accent transition-colors tracking-wider uppercase block"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t('nav.myPayments')}
                </Link>
                <button
                  onClick={() => { void logout(); setIsMobileMenuOpen(false); }}
                  className="text-sm py-2.5 hover:text-accent transition-colors tracking-wider uppercase text-left"
                >
                  {lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
                </button>
              </>
            ) : (
              <button
                onClick={() => { openAuthDialog(); setIsMobileMenuOpen(false); }}
                className="text-sm py-2.5 hover:text-accent transition-colors tracking-wider uppercase text-left"
              >
                {lang === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
