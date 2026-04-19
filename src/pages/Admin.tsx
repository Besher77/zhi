import { useState, useEffect, useMemo, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'wouter';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  LayoutDashboard, ShoppingBag, Users, LogOut, Menu, X,
  TrendingUp, Clock, CheckCircle, XCircle, Truck, Package,
  Trash2, ChevronDown, Search, Filter, Eye, Coffee, Tags,
  TicketPercent, Images, UserPlus, Pencil, ShieldBan, Star,
} from 'lucide-react';
import { ProductsAdminTab } from '@/components/features/ProductsAdminTab';
import { CategoriesAdminTab } from '@/components/features/CategoriesAdminTab';
import { CouponsAdminTab } from '@/components/features/CouponsAdminTab';
import { HeroBannersAdminTab } from '@/components/features/HeroBannersAdminTab';
import { DeliveryOptionsAdminTab } from '@/components/features/DeliveryOptionsAdminTab';
import { RatingsAdminTab } from '@/components/features/RatingsAdminTab';
import { AdminReportFilters } from '@/components/features/AdminReportFilters';
import { Spinner } from '@/components/ui/spinner';
import type { OrderStatus, AdminOrder, AdminUser } from '@/types/admin';
import { useAdminOrdersQuery, useAdminOrdersMutations } from '@/hooks/use-admin-orders';
import { useAdminUsersQuery, useAdminUsersMutations } from '@/hooks/use-admin-users';
import {
  defaultDashboardReportFilter,
  filterOrdersForDashboard,
  type DashboardReportFilter,
} from '@/lib/admin-dashboard-filters';

const ORDER_STATUSES: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const STATUS_STYLE: Record<OrderStatus, { color: string; icon: ReactNode }> = {
  pending:    { color: 'bg-yellow-50 text-yellow-700 border-yellow-200',   icon: <Clock size={11} /> },
  processing: { color: 'bg-blue-50 text-blue-700 border-blue-200',         icon: <Package size={11} /> },
  shipped:    { color: 'bg-purple-50 text-purple-700 border-purple-200',   icon: <Truck size={11} /> },
  delivered:  { color: 'bg-green-50 text-green-700 border-green-200',      icon: <CheckCircle size={11} /> },
  cancelled:  { color: 'bg-red-50 text-red-700 border-red-200',            icon: <XCircle size={11} /> },
};

function orderStatusT(t: (k: string) => string, status: OrderStatus): string {
  const map: Record<OrderStatus, string> = {
    pending: t('admin.orderStatus.pending'),
    processing: t('admin.orderStatus.processing'),
    shipped: t('admin.orderStatus.shipped'),
    delivered: t('admin.orderStatus.delivered'),
    cancelled: t('admin.orderStatus.cancelled'),
  };
  return map[status];
}

function StatCard({ label, value, sub, icon, accent }: { label: string; value: string | number; sub?: string; icon: React.ReactNode; accent: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-sm border border-border p-6 flex items-start gap-4"
    >
      <div className={`w-11 h-11 rounded-sm flex items-center justify-center ${accent}`}>
        {icon}
      </div>
      <div>
        <p className="text-[11px] uppercase tracking-[0.15em] text-muted-foreground mb-1">{label}</p>
        <p className="text-2xl font-serif text-primary font-bold">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

function OrdersTab({ reportFilter }: { reportFilter: DashboardReportFilter }) {
  const { user, isAdmin, authReady } = useAuth();
  const { t, lang } = useLanguage();
  const dateLocale = lang === 'ar' ? 'ar-SA' : 'en-GB';
  const sar = t('admin.common.sar');
  const adminDataEnabled = authReady && !!user && isAdmin;
  const { data: orders = [], isLoading, isError, error } = useAdminOrdersQuery(adminDataEnabled);
  const { updateStatus, remove } = useAdminOrdersMutations();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');
  const [openStatusId, setOpenStatusId] = useState<string | null>(null);
  const [viewOrder, setViewOrder] = useState<AdminOrder | null>(null);

  const q = search.trim().toLowerCase();
  const inReport = filterOrdersForDashboard(orders, reportFilter);
  const filtered = inReport.filter((o) => {
    const matchSearch =
      !q ||
      o.customerName.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q) ||
      o.orderNumber.toLowerCase().includes(q);
    const matchStatus = filterStatus === 'all' || o.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleStatus = async (id: string, status: OrderStatus) => {
    try {
      await updateStatus.mutateAsync({ id, status });
      setOpenStatusId(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to update status');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('admin.orders.deleteConfirm'))) return;
    try {
      await remove.mutateAsync(id);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to delete order');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 min-w-0">
          <Search size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('admin.orders.searchPlaceholder')}
            className="w-full ps-9 pe-4 py-2.5 border border-border rounded-sm text-sm bg-white focus:outline-none focus:border-accent/60 transition-colors"
          />
        </div>
        <div className="relative w-full sm:w-auto sm:min-w-[180px]">
          <Filter size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as OrderStatus | 'all')}
            className="w-full ps-9 pe-8 py-2.5 border border-border rounded-sm text-sm bg-white focus:outline-none appearance-none cursor-pointer"
          >
            <option value="all">{t('admin.orders.allStatuses')}</option>
            {ORDER_STATUSES.map(s => (
              <option key={s} value={s}>{orderStatusT(t, s)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-sm border border-border overflow-hidden">
        <div className="overflow-x-auto min-w-0">
          <table className="w-full text-sm min-w-[720px]">
            <thead>
              <tr className="border-b border-border bg-background">
                <th className="text-start py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">{t('admin.orders.colOrder')}</th>
                <th className="text-start py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">{t('admin.orders.colCustomer')}</th>
                <th className="text-start py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold hidden md:table-cell">{t('admin.orders.colDate')}</th>
                <th className="text-start py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">{t('admin.orders.colTotal')}</th>
                <th className="text-start py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">{t('admin.orders.colStatus')}</th>
                <th className="text-center py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">{t('admin.orders.colActions')}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-muted-foreground text-sm">
                    <span className="inline-flex items-center gap-2 justify-center">
                      <Spinner className="size-5 text-accent" />
                      {t('admin.orders.loading')}
                    </span>
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-destructive text-sm">
                    {t('admin.orders.loadError')}
                    {error instanceof Error ? ` ${error.message}` : ''}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-muted-foreground text-sm">{t('admin.orders.noOrders')}</td></tr>
              ) : filtered.map((order, i) => {
                const cfg = STATUS_STYLE[order.status];
                return (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="border-b border-border/60 last:border-0 hover:bg-background/50 transition-colors"
                  >
                    <td className="py-4 px-5">
                      <span className="font-semibold text-sm text-foreground">{order.orderNumber}</span>
                      <p className="font-mono text-[10px] text-muted-foreground truncate max-w-[140px]">{order.id}</p>
                    </td>
                    <td className="py-4 px-5">
                      <p className="font-medium text-foreground text-sm">{order.customerName}</p>
                      <p className="text-xs text-muted-foreground">{order.email}</p>
                    </td>
                    <td className="py-4 px-5 hidden md:table-cell">
                      <span className="text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString(dateLocale, { day: '2-digit', month: 'short', year: 'numeric' })}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <span className="font-semibold text-primary">{sar} {order.total}</span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="relative inline-block">
                        <button
                          onClick={() => setOpenStatusId(openStatusId === order.id ? null : order.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-[11px] font-medium ${cfg.color} hover:opacity-80 transition-opacity`}
                        >
                          {cfg.icon}
                          {orderStatusT(t, order.status)}
                          <ChevronDown size={10} />
                        </button>
                        <AnimatePresence>
                          {openStatusId === order.id && (
                            <motion.div
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              className="absolute top-full start-0 mt-1 bg-white border border-border rounded-sm shadow-lg z-20 w-40 overflow-hidden"
                            >
                              {ORDER_STATUSES.map(s => (
                                <button
                                  key={s}
                                  type="button"
                                  disabled={updateStatus.isPending}
                                  onClick={() => void handleStatus(order.id, s)}
                                  className="w-full text-start px-3 py-2 text-xs hover:bg-background transition-colors flex items-center gap-2 disabled:opacity-50"
                                >
                                  {STATUS_STYLE[s].icon}
                                  {orderStatusT(t, s)}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setViewOrder(order)}
                          className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-sm hover:bg-background"
                          title={t('admin.orders.viewDetailsTitle')}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => void handleDelete(order.id)}
                          disabled={remove.isPending}
                          className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors rounded-sm hover:bg-red-50 disabled:opacity-40"
                          title={t('admin.orders.deleteOrderTitle')}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-3 px-1">
        {filtered.length === 1
          ? t('admin.orders.countOrdersOne')
          : t('admin.orders.countOrders').replace('{count}', String(filtered.length))}
      </p>

      <AnimatePresence>
        {viewOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setViewOrder(null)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative bg-white rounded-sm shadow-2xl w-full max-w-md mx-4 overflow-hidden z-10"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <div>
                  <h3 className="font-serif text-lg text-primary">{viewOrder.orderNumber}</h3>
                  <p className="text-[10px] font-mono text-muted-foreground">{viewOrder.id}</p>
                  <p className="text-xs text-muted-foreground">{new Date(viewOrder.createdAt).toLocaleDateString(dateLocale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <button onClick={() => setViewOrder(null)} className="text-muted-foreground hover:text-foreground">
                  <X size={18} />
                </button>
              </div>
              <div className="px-6 py-4 space-y-4">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{t('admin.orders.modalCustomer')}</p>
                  <p className="font-medium text-sm">{viewOrder.customerName}</p>
                  <p className="text-xs text-muted-foreground">{viewOrder.email}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">{t('admin.orders.modalItems')}</p>
                  <div className="space-y-1.5">
                    {viewOrder.items.map((item, i) => (
                      <div key={i} className="flex justify-between gap-2 text-sm">
                        <span className="min-w-0">{item.productName} × {item.qty}</span>
                        <span className="text-accent font-medium shrink-0">{sar} {item.lineTotal}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border mt-3 pt-3 flex justify-between font-semibold gap-2">
                    <span>{t('admin.orders.modalTotal')}</span>
                    <span className="text-primary">{sar} {viewOrder.total}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-6">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{t('admin.orders.modalPayment')}</p>
                    <p className="text-sm">{viewOrder.paymentMethod}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{t('admin.orders.modalStatus')}</p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border text-[11px] font-medium ${STATUS_STYLE[viewOrder.status].color}`}>
                      {STATUS_STYLE[viewOrder.status].icon}
                      {orderStatusT(t, viewOrder.status)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function UsersTab() {
  const { user: currentUser, isAdmin, authReady } = useAuth();
  const { t, lang } = useLanguage();
  const dateLocale = lang === 'ar' ? 'ar-SA' : 'en-GB';
  const adminDataEnabled = authReady && !!currentUser && isAdmin;
  const { data: users = [], isLoading, isError, error } = useAdminUsersQuery(adminDataEnabled);
  const { updateRole, remove, setBlocked, updateProfile, createUser } =
    useAdminUsersMutations();
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [cEmail, setCEmail] = useState('');
  const [cPassword, setCPassword] = useState('');
  const [cName, setCName] = useState('');
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [editNameValue, setEditNameValue] = useState('');

  const q = search.trim().toLowerCase();
  const filtered = users.filter(
    (u) =>
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.id.toLowerCase().includes(q),
  );

  const handleDelete = async (id: string) => {
    if (id === currentUser?.id) {
      alert(t('admin.users.cannotDeleteAdmin'));
      return;
    }
    if (!confirm(`${t('admin.users.deleteConfirm')}\n\n${t('admin.users.deleteUserRpcHint')}`)) return;
    try {
      await remove.mutateAsync(id);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to delete user');
    }
  };

  const handleRoleChange = async (id: string, role: 'admin' | 'user') => {
    try {
      await updateRole.mutateAsync({ id, role });
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to update role');
    }
  };

  const handleToggleBlock = async (row: AdminUser) => {
    if (row.id === currentUser?.id) {
      alert(t('admin.users.cannotBlockSelf'));
      return;
    }
    if (row.role === 'admin') return;
    const next = !row.isBlocked;
    if (next && !confirm(t('admin.users.blockConfirm'))) return;
    if (!next && !confirm(t('admin.users.unblockConfirm'))) return;
    try {
      await setBlocked.mutateAsync({ id: row.id, blocked: next });
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to update block status');
    }
  };

  const openEdit = (row: AdminUser) => {
    setEditUser(row);
    setEditNameValue(row.name);
  };

  const submitEditName = async () => {
    if (!editUser) return;
    try {
      await updateProfile.mutateAsync({ id: editUser.id, fullName: editNameValue });
      setEditUser(null);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to save name');
    }
  };

  const submitCreate = async () => {
    try {
      await createUser.mutateAsync({
        email: cEmail.trim(),
        password: cPassword,
        fullName: cName.trim(),
      });
      setCreateOpen(false);
      setCEmail('');
      setCPassword('');
      setCName('');
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to create user');
    }
  };

  const colSpan = 5;

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-full sm:max-w-sm">
          <Search size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('admin.users.searchPlaceholder')}
            className="w-full ps-9 pe-4 py-2.5 border border-border rounded-sm text-sm bg-white focus:outline-none focus:border-accent/60 transition-colors"
          />
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm border border-border bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity shrink-0"
        >
          <UserPlus size={16} />
          {t('admin.users.addUser')}
        </button>
      </div>

      <div className="bg-white rounded-sm border border-border overflow-hidden">
        <div className="overflow-x-auto min-w-0">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-border bg-background">
                <th className="text-start py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">{t('admin.users.colUser')}</th>
                <th className="text-start py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold hidden md:table-cell">{t('admin.users.colJoined')}</th>
                <th className="text-start py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">{t('admin.users.colStatus')}</th>
                <th className="text-start py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">{t('admin.users.colRole')}</th>
                <th className="text-center py-3.5 px-4 sm:px-5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">{t('admin.users.colActions')}</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && users.length === 0 ? (
                <tr>
                  <td colSpan={colSpan} className="text-center py-12 text-muted-foreground text-sm">
                    <span className="inline-flex items-center gap-2 justify-center">
                      <Spinner className="size-5 text-accent" />
                      {t('admin.users.loading')}
                    </span>
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td colSpan={colSpan} className="text-center py-12 text-destructive text-sm">
                    {t('admin.users.loadError')}
                    {error instanceof Error ? ` ${error.message}` : ''}
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={colSpan} className="text-center py-12 text-muted-foreground text-sm">{t('admin.users.noUsers')}</td></tr>
              ) : filtered.map((row, i) => (
                <motion.tr
                  key={row.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className={`border-b border-border/60 last:border-0 hover:bg-background/50 transition-colors ${row.isBlocked ? 'bg-red-50/40' : ''}`}
                >
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-serif font-bold text-sm flex-shrink-0">
                        {row.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-foreground text-sm">{row.name}</p>
                        <p className="text-xs text-muted-foreground">{row.email}</p>
                        <p className="text-[10px] font-mono text-muted-foreground truncate max-w-[200px]">{row.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-5 hidden md:table-cell">
                    <span className="text-xs text-muted-foreground">
                      {new Date(row.createdAt).toLocaleDateString(dateLocale, { day: '2-digit', month: 'short', year: 'numeric' })}
                    </span>
                  </td>
                  <td className="py-4 px-5">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-sm border text-[10px] font-semibold ${
                      row.isBlocked
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-green-50 text-green-800 border-green-200'
                    }`}>
                      {row.isBlocked ? t('admin.users.blocked') : t('admin.users.active')}
                    </span>
                  </td>
                  <td className="py-4 px-5">
                    <label className="sr-only" htmlFor={`role-${row.id}`}>{t('admin.users.roleChangeTitle')}</label>
                    <select
                      id={`role-${row.id}`}
                      value={row.role}
                      title={t('admin.users.roleChangeTitle')}
                      disabled={row.id === currentUser?.id || updateRole.isPending}
                      onChange={(e) => {
                        const role = e.target.value as 'admin' | 'user';
                        void handleRoleChange(row.id, role);
                      }}
                      className={`text-[11px] font-semibold rounded-sm border py-1.5 px-2 bg-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        row.role === 'admin'
                          ? 'border-primary/20 text-primary bg-primary/10'
                          : 'border-border text-foreground bg-secondary/40'
                      }`}
                    >
                      <option value="user">{t('admin.users.roleCustomer')}</option>
                      <option value="admin">{t('admin.users.roleAdmin')}</option>
                    </select>
                  </td>
                  <td className="py-4 px-5 text-center">
                    <div className="flex items-center justify-center gap-1 flex-wrap">
                      <button
                        type="button"
                        onClick={() => openEdit(row)}
                        disabled={updateProfile.isPending}
                        className="p-1.5 text-muted-foreground hover:text-primary transition-colors rounded-sm hover:bg-background"
                        title={t('admin.users.editNameTitle')}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleToggleBlock(row)}
                        disabled={
                          row.role === 'admin' ||
                          row.id === currentUser?.id ||
                          setBlocked.isPending
                        }
                        className="p-1.5 text-muted-foreground hover:text-amber-700 transition-colors rounded-sm hover:bg-amber-50 disabled:opacity-30 disabled:cursor-not-allowed"
                        title={row.isBlocked ? t('admin.users.unblockUser') : t('admin.users.blockUser')}
                      >
                        <ShieldBan size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(row.id)}
                        disabled={row.role === 'admin' || row.id === currentUser?.id || remove.isPending}
                        className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors rounded-sm hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed"
                        title={t('admin.users.deleteUserTitle')}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mt-3 px-1">
        {filtered.length === 1
          ? t('admin.users.countUsersOne')
          : t('admin.users.countUsers').replace('{count}', String(filtered.length))}
      </p>

      <AnimatePresence>
        {createOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setCreateOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative bg-white rounded-sm shadow-2xl w-full max-w-md mx-4 p-6 z-10 border border-border"
            >
              <div className="flex items-start justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-serif text-lg text-primary">{t('admin.users.createUserTitle')}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{t('admin.users.createUserHint')}</p>
                </div>
                <button type="button" onClick={() => setCreateOpen(false)} className="text-muted-foreground hover:text-foreground p-1">
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-1">{t('admin.users.createUserEmail')}</label>
                  <input
                    type="email"
                    value={cEmail}
                    onChange={e => setCEmail(e.target.value)}
                    className="w-full border border-border rounded-sm px-3 py-2 text-sm"
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-1">{t('admin.users.createUserPassword')}</label>
                  <input
                    type="password"
                    value={cPassword}
                    onChange={e => setCPassword(e.target.value)}
                    className="w-full border border-border rounded-sm px-3 py-2 text-sm"
                    autoComplete="new-password"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-wider text-muted-foreground block mb-1">{t('admin.users.createUserFullName')}</label>
                  <input
                    value={cName}
                    onChange={e => setCName(e.target.value)}
                    className="w-full border border-border rounded-sm px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 text-sm border border-border rounded-sm hover:bg-background"
                >
                  {t('admin.common.cancel')}
                </button>
                <button
                  type="button"
                  disabled={createUser.isPending}
                  onClick={() => void submitCreate()}
                  className="px-4 py-2 text-sm rounded-sm bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {t('admin.users.createUserSubmit')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setEditUser(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative bg-white rounded-sm shadow-2xl w-full max-w-md mx-4 p-6 z-10 border border-border"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-lg text-primary">{t('admin.users.editNameTitle')}</h3>
                <button type="button" onClick={() => setEditUser(null)} className="text-muted-foreground hover:text-foreground p-1">
                  <X size={18} />
                </button>
              </div>
              <p className="text-xs text-muted-foreground mb-1 font-mono truncate">{editUser.email}</p>
              <input
                value={editNameValue}
                onChange={e => setEditNameValue(e.target.value)}
                className="w-full border border-border rounded-sm px-3 py-2 text-sm mb-4"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditUser(null)}
                  className="px-4 py-2 text-sm border border-border rounded-sm hover:bg-background"
                >
                  {t('admin.common.cancel')}
                </button>
                <button
                  type="button"
                  disabled={updateProfile.isPending}
                  onClick={() => void submitEditName()}
                  className="px-4 py-2 text-sm rounded-sm bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {t('admin.users.saveName')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, isAdmin, logout, authReady } = useAuth();
  const adminDataEnabled = authReady && !!user && isAdmin;
  const { data: adminOrders = [] } = useAdminOrdersQuery(adminDataEnabled);
  const { data: adminUsers = [] } = useAdminUsersQuery(adminDataEnabled);
  const { t, lang, setLang } = useLanguage();
  const isRtl = lang === 'ar';
  const dateLocale = lang === 'ar' ? 'ar-SA' : 'en-GB';
  const sar = t('admin.common.sar');
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'orders' | 'ratings' | 'categories' | 'products' | 'hero' | 'coupons' | 'delivery' | 'users'
  >('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reportFilter, setReportFilter] = useState<DashboardReportFilter>(
    defaultDashboardReportFilter,
  );

  useEffect(() => {
    if (!authReady) return;
    if (!user || !isAdmin) navigate('/');
  }, [user, isAdmin, authReady, navigate]);

  const filteredOrders = useMemo(
    () => filterOrdersForDashboard(adminOrders, reportFilter),
    [adminOrders, reportFilter],
  );

  const stats = useMemo(
    () => ({
      total: filteredOrders.length,
      revenue: filteredOrders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.total, 0),
      pending: filteredOrders.filter((o) => o.status === 'pending').length,
      delivered: filteredOrders.filter((o) => o.status === 'delivered').length,
    }),
    [filteredOrders],
  );

  const reportNonCancelled = useMemo(
    () => filteredOrders.filter((o) => o.status !== 'cancelled'),
    [filteredOrders],
  );

  const reportAvgOrder = useMemo(() => {
    if (!reportNonCancelled.length) return 0;
    return (
      reportNonCancelled.reduce((s, o) => s + o.total, 0) /
      reportNonCancelled.length
    );
  }, [reportNonCancelled]);

  if (!authReady || !user || !isAdmin) return null;

  const navItems = [
    { id: 'overview' as const, label: t('admin.nav.overview'), icon: <LayoutDashboard size={16} /> },
    { id: 'orders' as const, label: t('admin.nav.orders'), icon: <ShoppingBag size={16} />, count: stats.pending },
    { id: 'ratings' as const, label: t('admin.nav.ratings'), icon: <Star size={16} /> },
    { id: 'categories' as const, label: t('admin.nav.categories'), icon: <Tags size={16} /> },
    { id: 'products' as const, label: t('admin.nav.products'), icon: <Coffee size={16} /> },
    { id: 'hero' as const, label: t('admin.nav.hero'), icon: <Images size={16} /> },
    { id: 'coupons' as const, label: t('admin.nav.coupons'), icon: <TicketPercent size={16} /> },
    { id: 'delivery' as const, label: t('admin.nav.delivery'), icon: <Truck size={16} /> },
    { id: 'users' as const, label: t('admin.nav.users'), icon: <Users size={16} /> },
  ];

  const Sidebar = () => (
    <aside className="flex flex-col h-full bg-primary text-primary-foreground w-56 min-w-0">
      <div className="px-6 py-6 border-b border-white/10">
        <span className="font-serif text-2xl tracking-[0.3em] text-white">ZHI</span>
        <p className="text-[10px] text-white/50 tracking-[0.15em] uppercase mt-1">{t('admin.panelSubtitle')}</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm transition-all duration-200 ${
              activeTab === item.id
                ? 'bg-white/15 text-white font-medium'
                : 'text-white/60 hover:text-white hover:bg-white/8'
            }`}
          >
            {item.icon}
            {item.label}
            {item.count ? (
              <span className="ms-auto bg-accent text-white text-[10px] px-1.5 py-0.5 rounded-sm font-bold">
                {item.count}
              </span>
            ) : null}
          </button>
        ))}
      </nav>
      <div className="px-3 py-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-3 mb-3">
          <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-white font-serif font-bold text-sm">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white truncate">{user.name}</p>
            <p className="text-[10px] text-white/50 truncate">{user.email?.trim() || user.phone || ''}</p>
          </div>
        </div>
        <button
          onClick={async () => { await logout(); navigate('/'); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm text-white/60 hover:text-white hover:bg-white/8 transition-all duration-200"
        >
          <LogOut size={16} />
          {t('admin.signOut')}
        </button>
        <button
          onClick={() => navigate('/')}
          className="w-full mt-1 flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm text-white/60 hover:text-white hover:bg-white/8 transition-all duration-200"
        >
          <ShoppingBag size={16} />
          {t('admin.backToStore')}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="h-screen bg-background flex overflow-hidden font-sans min-h-0" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="hidden lg:flex flex-shrink-0">
        <Sidebar />
      </div>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: isRtl ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? '100%' : '-100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className={`fixed top-0 h-full z-50 flex lg:hidden ${isRtl ? 'right-0' : 'left-0'}`}
            >
              <Sidebar />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white border-b border-border px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center gap-3 sm:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-muted-foreground hover:text-foreground p-1 -ms-1"
            aria-label={t('admin.menu')}
          >
            <Menu size={20} />
          </button>
          <div className="flex-1 min-w-[160px]">
            <h1 className="font-serif text-lg sm:text-xl text-primary">
              {activeTab === 'overview'
                ? t('admin.titles.overview')
                : activeTab === 'orders'
                  ? t('admin.titles.orders')
                  : activeTab === 'ratings'
                    ? t('admin.titles.ratings')
                    : activeTab === 'categories'
                      ? t('admin.titles.categories')
                      : activeTab === 'products'
                        ? t('admin.titles.products')
                        : activeTab === 'hero'
                          ? t('admin.titles.hero')
                          : activeTab === 'coupons'
                            ? t('admin.titles.coupons')
                            : activeTab === 'delivery'
                              ? t('admin.titles.delivery')
                              : t('admin.titles.users')}
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {new Date().toLocaleDateString(dateLocale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div className="flex rounded-sm border border-border overflow-hidden text-xs font-medium shrink-0">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 transition-colors ${lang === 'en' ? 'bg-primary text-primary-foreground' : 'bg-white text-muted-foreground hover:bg-muted'}`}
            >
              {t('admin.langEn')}
            </button>
            <button
              type="button"
              onClick={() => setLang('ar')}
              className={`px-3 py-1.5 transition-colors ${lang === 'ar' ? 'bg-primary text-primary-foreground' : 'bg-white text-muted-foreground hover:bg-muted'}`}
            >
              {t('admin.langAr')}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 min-h-0">
          {(activeTab === 'overview' || activeTab === 'orders') && (
            <div className="mb-6">
              <AdminReportFilters
                value={reportFilter}
                onChange={setReportFilter}
                t={t}
              />
            </div>
          )}
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  <StatCard label={t('admin.stats.totalOrders')} value={stats.total} sub={t('admin.stats.filteredRange')} icon={<ShoppingBag size={18} className="text-primary" />} accent="bg-primary/10" />
                  <StatCard label={t('admin.stats.revenue')} value={`${sar} ${stats.revenue.toLocaleString(dateLocale)}`} sub={t('admin.stats.filteredRange')} icon={<TrendingUp size={18} className="text-green-600" />} accent="bg-green-50" />
                  <StatCard label={t('admin.stats.pending')} value={stats.pending} sub={t('admin.stats.filteredRange')} icon={<Clock size={18} className="text-yellow-600" />} accent="bg-yellow-50" />
                  <StatCard label={t('admin.stats.customers')} value={adminUsers.filter(u => u.role === 'user').length} sub={t('admin.stats.registered')} icon={<Users size={18} className="text-accent" />} accent="bg-accent/10" />
                </div>

                <div className="bg-white rounded-sm border border-border p-4 sm:p-5">
                  <h3 className="font-serif text-base text-primary mb-4">{t('admin.reports.title')}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{t('admin.reports.ordersCount')}</p>
                      <p className="text-xl font-serif font-bold text-primary">{filteredOrders.length}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{t('admin.reports.revenueNet')}</p>
                      <p className="text-xl font-serif font-bold text-primary">{sar} {reportNonCancelled.reduce((s, o) => s + o.total, 0).toLocaleString(dateLocale)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">{t('admin.reports.avgOrder')}</p>
                      <p className="text-xl font-serif font-bold text-primary">{sar} {Math.round(reportAvgOrder).toLocaleString(dateLocale)}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 min-w-0">
                  <div className="bg-white rounded-sm border border-border min-w-0">
                    <div className="px-4 sm:px-5 py-4 border-b border-border flex items-center justify-between gap-2 flex-wrap">
                      <h3 className="font-serif text-base text-primary">{t('admin.overview.recentOrders')}</h3>
                      <button type="button" onClick={() => setActiveTab('orders')} className="text-xs text-accent hover:text-accent/80 tracking-wider">{t('admin.overview.viewAll')}</button>
                    </div>
                    <div className="divide-y divide-border/60">
                      {filteredOrders.slice(0, 5).map(order => {
                        const cfg = STATUS_STYLE[order.status];
                        return (
                          <div key={order.id} className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{order.customerName}</p>
                              <p className="text-[10px] text-muted-foreground truncate">{order.orderNumber}</p>
                              <p className="text-[10px] text-muted-foreground/80 font-mono truncate">{order.id}</p>
                            </div>
                            <div className="text-end shrink-0">
                              <p className="text-sm font-semibold text-primary">{sar} {order.total}</p>
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border text-[10px] font-medium ${cfg.color}`}>
                                {cfg.icon}{orderStatusT(t, order.status)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white rounded-sm border border-border min-w-0">
                    <div className="px-4 sm:px-5 py-4 border-b border-border flex items-center justify-between">
                      <h3 className="font-serif text-base text-primary">{t('admin.overview.orderStatusBreakdown')}</h3>
                    </div>
                    <div className="p-4 sm:p-5 space-y-3">
                      {ORDER_STATUSES.map(status => {
                        const cfg = STATUS_STYLE[status];
                        const count = filteredOrders.filter(o => o.status === status).length;
                        const pct = filteredOrders.length ? Math.round((count / filteredOrders.length) * 100) : 0;
                        return (
                          <div key={status}>
                            <div className="flex justify-between gap-2 text-xs mb-1.5">
                              <span className="text-muted-foreground inline-flex items-center gap-1 min-w-0">
                                <span className="shrink-0">{cfg.icon}</span>
                                <span className="truncate">{orderStatusT(t, status)}</span>
                              </span>
                              <span className="font-medium text-foreground shrink-0">{count} ({pct}%)</span>
                            </div>
                            <div className="w-full bg-border/50 rounded-full h-1.5">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${pct}%` }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className={`h-1.5 rounded-full ${
                                  status === 'delivered' ? 'bg-green-500' :
                                  status === 'shipped' ? 'bg-purple-500' :
                                  status === 'processing' ? 'bg-blue-500' :
                                  status === 'pending' ? 'bg-yellow-500' : 'bg-red-400'
                                }`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'orders' && (
              <motion.div key="orders" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <OrdersTab reportFilter={reportFilter} />
              </motion.div>
            )}

            {activeTab === 'ratings' && (
              <motion.div key="ratings" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <RatingsAdminTab />
              </motion.div>
            )}

            {activeTab === 'categories' && (
              <motion.div key="categories" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <CategoriesAdminTab />
              </motion.div>
            )}

            {activeTab === 'products' && (
              <motion.div key="products" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <ProductsAdminTab />
              </motion.div>
            )}

            {activeTab === 'hero' && (
              <motion.div key="hero" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <HeroBannersAdminTab />
              </motion.div>
            )}

            {activeTab === 'coupons' && (
              <motion.div key="coupons" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <CouponsAdminTab />
              </motion.div>
            )}

            {activeTab === 'delivery' && (
              <motion.div key="delivery" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <DeliveryOptionsAdminTab />
              </motion.div>
            )}

            {activeTab === 'users' && (
              <motion.div key="users" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <UsersTab />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
