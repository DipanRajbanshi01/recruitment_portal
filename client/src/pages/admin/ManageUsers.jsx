import { useState, useEffect } from 'react';
import { getAllUsers, deleteUser, banUser, unbanUser } from '../../api/userApi';
import { formatDate } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import toast from 'react-hot-toast';

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');

  const fetchUsers = (page = 1) => {
    setLoading(true);
    getAllUsers({ page, limit: 20, role: roleFilter || undefined, search: search || undefined })
      .then((res) => {
        setUsers(res.data.users || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1 });
      })
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers(1);
  }, [roleFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers(1);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user? This cannot be undone.')) return;
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success('User deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleBan = async (id) => {
    try {
      await banUser(id);
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, isBanned: true } : u)));
      toast.success('User banned');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleUnban = async (id) => {
    try {
      await unbanUser(id);
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, isBanned: false } : u)));
      toast.success('User unbanned');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  if (loading && users.length === 0) return <Loader />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manage users</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">View and manage all users</p>

        <div className="mt-6 flex flex-col sm:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email"
              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium">
              Search
            </button>
          </form>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
          >
            <option value="">All roles</option>
            <option value="seeker">Seeker</option>
            <option value="employer">Employer</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-700">
                <th className="text-left p-4 text-sm font-medium text-gray-900 dark:text-white">Name</th>
                <th className="text-left p-4 text-sm font-medium text-gray-900 dark:text-white">Email</th>
                <th className="text-left p-4 text-sm font-medium text-gray-900 dark:text-white">Role</th>
                <th className="text-left p-4 text-sm font-medium text-gray-900 dark:text-white">Joined</th>
                <th className="text-left p-4 text-sm font-medium text-gray-900 dark:text-white">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-gray-200 dark:border-gray-700 last:border-0">
                  <td className="p-4 text-sm text-gray-900 dark:text-white">{u.name}</td>
                  <td className="p-4 text-sm text-gray-500">{u.email}</td>
                  <td className="p-4">
                    <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700">{u.role}</span>
                    {u.isBanned && (
                      <span className="ml-1 text-xs px-2 py-0.5 rounded bg-red-100 text-red-800">Banned</span>
                    )}
                  </td>
                  <td className="p-4 text-sm text-gray-500">{formatDate(u.createdAt)}</td>
                  <td className="p-4">
                    {u.role !== 'admin' && (
                      <div className="flex gap-2">
                        {u.isBanned ? (
                          <button
                            type="button"
                            onClick={() => handleUnban(u._id)}
                            className="text-sm text-green-600 hover:underline"
                          >
                            Unban
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleBan(u._id)}
                            className="text-sm text-amber-600 hover:underline"
                          >
                            Ban
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(u._id)}
                          className="text-sm text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pagination.totalPages > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => fetchUsers(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="px-4 py-2 rounded-lg border disabled:opacity-50"
            >
              Previous
            </button>
            <span className="py-2 text-sm">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() => fetchUsers(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="px-4 py-2 rounded-lg border disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
