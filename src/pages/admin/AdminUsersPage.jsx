import { useCallback, useEffect, useState } from 'react';
import { Eye, Loader2, ShieldCheck, Users } from 'lucide-react';
import { fetchAdminUser, fetchAdminUsers, updateAdminUserRole } from '../../lib/adminApi';
import { formatProductPrice } from '../../lib/productsApi';
import { useAuth } from '../../context/AuthContext';
import {
  DetailRow,
  EmptyState,
  ErrorBanner,
  FilterSelect,
  IconButton,
  LoadingState,
  Modal,
  PageHeader,
  Pagination,
  SearchInput,
  StatusBadge,
  formatDate,
} from '../../components/admin/ui';

const PAGE_SIZE = 15;

const ROLE_OPTIONS = [
  { value: '', label: 'All roles' },
  { value: 'customer', label: 'Customers' },
  { value: 'admin', label: 'Admins' },
];

function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [meta, setMeta] = useState(null);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminUsers({ page, limit: PAGE_SIZE, search, role });
      setUsers(data.users || []);
      setMeta(data.pagination || null);
    } catch (err) {
      setError(err.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, [page, search, role]);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 250);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleRole = async (userId, nextRole) => {
    setBusyId(userId);
    setError('');
    try {
      await updateAdminUserRole(userId, nextRole);
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Unable to update user role.');
    } finally {
      setBusyId(null);
    }
  };

  const viewUser = async (userId) => {
    setDetailLoading(true);
    setError('');
    try {
      const data = await fetchAdminUser(userId);
      setDetail(data.user);
    } catch (err) {
      setError(err.message || 'Unable to load this customer.');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Accounts"
        title="Users"
        description="Review customer activity, inspect order history, and control admin access."
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search by name or email..."
        />
        <FilterSelect
          label="Role"
          value={role}
          onChange={(value) => {
            setRole(value);
            setPage(1);
          }}
          options={ROLE_OPTIONS}
        />
      </div>

      {error && <ErrorBanner message={error} />}

      {loading ? (
        <LoadingState label="Loading users" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-400">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total spent</th>
                  <th className="px-4 py-3">In cart</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-5 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user.id} className="text-sm text-gray-600 hover:bg-gray-50/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-500">
                          {(user.firstName?.[0] || '?').toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900">
                            {user.firstName} {user.lastName}
                            {user.id === currentUser?.id && (
                              <span className="ml-2 text-[10px] font-semibold text-indigo-500">
                                (you)
                              </span>
                            )}
                          </p>
                          <p className="truncate text-xs text-gray-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{user.phone || '—'}</td>
                    <td className="px-4 py-3">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3">{user.orderCount}</td>
                    <td className="px-4 py-3 font-semibold text-gray-800">
                      {formatProductPrice(user.totalSpent)}
                    </td>
                    <td className="px-4 py-3">{user.cartItems}</td>
                    <td className="px-4 py-3">
                      {user.id === currentUser?.id ? (
                        <StatusBadge value="admin" />
                      ) : (
                        <select
                          value={user.role}
                          disabled={busyId === user.id}
                          onChange={(event) => handleRole(user.id, event.target.value)}
                          className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold outline-none focus:border-indigo-400 disabled:opacity-50"
                        >
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end">
                        <IconButton label="View customer" onClick={() => viewUser(user.id)}>
                          <Eye />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {users.length === 0 && (
            <EmptyState
              icon={Users}
              title="No users match these filters"
              description="Try clearing the search or switching the role filter."
            />
          )}

          <Pagination pagination={meta} onPageChange={setPage} />
        </div>
      )}

      {detailLoading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/30">
          <Loader2 className="size-7 animate-spin text-white" />
        </div>
      )}

      {detail && <UserDetail user={detail} onClose={() => setDetail(null)} />}
    </div>
  );
}

function UserDetail({ user, onClose }) {
  return (
    <Modal
      eyebrow={user.role === 'admin' ? 'Administrator' : 'Customer'}
      title={`${user.firstName} ${user.lastName}`}
      subtitle={user.email}
      onClose={onClose}
    >
      <div className="space-y-5">
        <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
          <div className="mb-2 flex items-center gap-2">
            <ShieldCheck className="size-4 text-indigo-500" />
            <h3 className="text-sm font-bold text-gray-800">Account</h3>
          </div>
          <DetailRow label="Phone" value={user.phone} />
          <DetailRow label="Role" value={<StatusBadge value={user.role} />} />
          <DetailRow label="Joined" value={formatDate(user.createdAt, true)} />
          <DetailRow label="Lifetime spend (paid)" value={formatProductPrice(user.lifetimeSpend)} />
          <DetailRow
            label="Active cart"
            value={
              user.cart
                ? `${user.cart.itemCount} items · ${formatProductPrice(user.cart.subtotal)}`
                : 'No cart'
            }
          />
        </div>

        <div>
          <h3 className="mb-2 text-sm font-bold text-gray-800">
            Recent orders ({user.orders.length})
          </h3>
          <div className="divide-y divide-gray-100 rounded-2xl border border-gray-100">
            {user.orders.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-400">No orders yet.</p>
            ) : (
              user.orders.map((order) => (
                <div key={order.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-gray-800">{order.orderNumber}</p>
                    <p className="text-xs text-gray-400">
                      {order.itemCount} items · {formatDate(order.placedAt)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-gray-800">
                      {formatProductPrice(order.total)}
                    </p>
                    <StatusBadge value={order.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-sm font-bold text-gray-800">
            Saved addresses ({user.addresses.length})
          </h3>
          <div className="space-y-2">
            {user.addresses.length === 0 ? (
              <p className="rounded-2xl border border-gray-100 py-8 text-center text-sm text-gray-400">
                No saved addresses.
              </p>
            ) : (
              user.addresses.map((address) => (
                <div key={address.id} className="rounded-2xl border border-gray-100 px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-gray-800">{address.fullName}</p>
                    {address.isDefault && <StatusBadge value="default" tone="indigo" />}
                  </div>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {address.street}, {address.city}, {address.county}
                  </p>
                  <p className="text-xs text-gray-400">{address.phone}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default AdminUsersPage;
