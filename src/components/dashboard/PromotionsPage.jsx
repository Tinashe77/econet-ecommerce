import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  getPromotions,
  deletePromotion,
  togglePromotionStatus,
  bulkUpdatePromotions,
  getPromotionsDashboard,
} from '../../services/promotions';

const PromotionsPage = () => {
  const [promotions, setPromotions] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useContext(AuthContext);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPromotions, setSelectedPromotions] = useState([]);

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    type: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  useEffect(() => {
    fetchDashboard();
    fetchPromotions();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await getPromotionsDashboard(token);
      if (response.success && response.data) {
        setDashboard(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard:', err);
    }
  };

  const fetchPromotions = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = { ...filters };
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === null) {
          delete params[key];
        }
      });

      const response = await getPromotions(token, params);

      if (response.success && response.data) {
        setPromotions(Array.isArray(response.data) ? response.data : response.data.promotions || []);
      } else {
        setError(response.message || 'Failed to fetch promotions');
      }
    } catch (err) {
      setError('Failed to fetch promotions: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this promotion?')) return;

    try {
      const response = await deletePromotion(token, id);
      if (response.success !== false) {
        fetchPromotions();
        fetchDashboard();
      } else {
        alert(response.message || 'Failed to delete promotion');
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const response = await togglePromotionStatus(token, id);
      if (response.success !== false) {
        fetchPromotions();
        fetchDashboard();
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleBulkUpdate = async (updates) => {
    if (selectedPromotions.length === 0) {
      alert('Please select promotions to update');
      return;
    }

    try {
      const response = await bulkUpdatePromotions(token, selectedPromotions, updates);
      if (response.success !== false) {
        setSelectedPromotions([]);
        fetchPromotions();
        fetchDashboard();
      }
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPromotions();
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      status: '',
      type: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
    setTimeout(() => fetchPromotions(), 100);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  };

  if (loading && !promotions.length) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading promotions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Promotions</h1>
          <p className="text-gray-600 mt-1">Manage promotional codes and discounts</p>
        </div>
        <Link
          to="/dashboard/promotions/new"
          className="px-4 py-2 bg-primary-700 text-white rounded-lg hover:bg-primary-800 transition-colors"
        >
          Create Promotion
        </Link>
      </div>

      {/* Dashboard Summary */}
      {dashboard?.summary && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="gradient-border-subtle rounded-xl bg-white p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Active</p>
                <p className="text-2xl font-bold text-green-600">{dashboard.summary.activePromotions}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="gradient-border-subtle rounded-xl bg-white p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Expired</p>
                <p className="text-2xl font-bold text-gray-600">{dashboard.summary.expiredPromotions}</p>
              </div>
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="gradient-border-subtle rounded-xl bg-white p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Depleted</p>
                <p className="text-2xl font-bold text-orange-600">{dashboard.summary.depletedPromotions}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="gradient-border-subtle rounded-xl bg-white p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Usage</p>
                <p className="text-2xl font-bold text-primary-700">{dashboard.summary.totalUsage}</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="gradient-border-subtle rounded-xl bg-white p-6 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Discount Given</p>
                <p className="text-2xl font-bold text-accent-600">{formatCurrency(dashboard.summary.totalDiscountGiven)}</p>
              </div>
              <div className="w-12 h-12 bg-accent-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </button>

        {selectedPromotions.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={() => handleBulkUpdate({ status: 'active' })}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Activate Selected ({selectedPromotions.length})
            </button>
            <button
              onClick={() => handleBulkUpdate({ status: 'inactive' })}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Deactivate Selected
            </button>
          </div>
        )}
      </div>

      {showFilters && (
        <div className="gradient-border-subtle rounded-xl bg-white p-6">
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search by code or name..."
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            />
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="expired">Expired</option>
            </select>
            <select
              name="type"
              value={filters.type}
              onChange={handleFilterChange}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Types</option>
              <option value="percentage">Percentage</option>
              <option value="fixed_amount">Fixed Amount</option>
            </select>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-6 py-2 bg-primary-700 text-white rounded-lg hover:bg-primary-800"
              >
                Filter
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
          {error}
        </div>
      )}

      {/* Promotions Table */}
      <div className="gradient-border-subtle rounded-xl bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="table-header-gradient">
                <th className="px-6 py-4 text-left">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedPromotions(promotions.map(p => p._id));
                      } else {
                        setSelectedPromotions([]);
                      }
                    }}
                    checked={selectedPromotions.length === promotions.length && promotions.length > 0}
                    className="w-4 h-4 rounded"
                  />
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase">Code</th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase">Name</th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase">Type</th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase">Discount</th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase">Validity</th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase">Usage</th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {promotions.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-8 text-center text-gray-500">
                    No promotions found
                  </td>
                </tr>
              ) : (
                promotions.map((promo) => (
                  <tr key={promo._id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedPromotions.includes(promo._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedPromotions([...selectedPromotions, promo._id]);
                          } else {
                            setSelectedPromotions(selectedPromotions.filter(id => id !== promo._id));
                          }
                        }}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-sm font-semibold text-primary-700">
                        {promo.code}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{promo.name}</div>
                      {promo.description && (
                        <div className="text-xs text-gray-500 line-clamp-1">{promo.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700 capitalize">
                        {promo.type?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-gray-900">
                        {promo.type === 'percentage'
                          ? `${promo.discount?.percentage}%`
                          : formatCurrency(promo.discount?.amount)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs text-gray-600">
                        {formatDate(promo.validity?.startDate)} -<br />
                        {formatDate(promo.validity?.endDate)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <span className="font-semibold text-gray-900">
                          {promo.usageLimit?.currentUsage || 0}
                        </span>
                        {promo.usageLimit?.totalLimit && (
                          <span className="text-gray-500"> / {promo.usageLimit.totalLimit}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          promo.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : promo.status === 'expired'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {promo.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Link
                          to={`/dashboard/promotions/${promo._id}`}
                          className="text-primary-700 hover:text-primary-900 text-sm font-medium"
                        >
                          View
                        </Link>
                        <Link
                          to={`/dashboard/promotions/edit/${promo._id}`}
                          className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleToggleStatus(promo._id)}
                          className="text-orange-600 hover:text-orange-900 text-sm font-medium"
                        >
                          {promo.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          onClick={() => handleDelete(promo._id)}
                          className="text-red-600 hover:text-red-900 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PromotionsPage;
