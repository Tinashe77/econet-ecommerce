// src/components/dashboard/PromotionDetailPage.jsx
import { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getPromotion, getPromotionStats, deletePromotion, togglePromotionStatus } from '../../services/promotions';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const PromotionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [promotion, setPromotion] = useState(null);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  useEffect(() => {
    fetchPromotionData();
  }, [id]);

  const fetchPromotionData = async () => {
    try {
      setLoading(true);
      const [promotionResponse, statsResponse] = await Promise.all([
        getPromotion(token, id),
        getPromotionStats(token, id),
      ]);

      if (promotionResponse.success && promotionResponse.data) {
        setPromotion(promotionResponse.data.promotion);
      }

      if (statsResponse.success && statsResponse.data) {
        setStats(statsResponse.data);
      }
    } catch (error) {
      setError('Failed to load promotion details');
      console.error('Error fetching promotion data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!window.confirm(`Are you sure you want to ${promotion.isActive ? 'deactivate' : 'activate'} this promotion?`)) {
      return;
    }

    try {
      setIsToggling(true);
      const response = await togglePromotionStatus(token, id);
      if (response.success) {
        await fetchPromotionData();
      } else {
        alert(response.message || 'Failed to toggle promotion status');
      }
    } catch (error) {
      alert('Failed to toggle promotion status');
    } finally {
      setIsToggling(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this promotion? This action cannot be undone.')) {
      return;
    }

    try {
      setIsDeleting(true);
      const response = await deletePromotion(token, id);
      if (response.success) {
        navigate('/dashboard/promotions');
      } else {
        alert(response.message || 'Failed to delete promotion');
      }
    } catch (error) {
      alert('Failed to delete promotion');
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      active: 'bg-green-100 text-green-800',
      expired: 'bg-red-100 text-red-800',
      scheduled: 'bg-blue-100 text-blue-800',
      depleted: 'bg-gray-100 text-gray-800',
      inactive: 'bg-gray-100 text-gray-800',
    };
    return badges[status] || badges.inactive;
  };

  const getDiscountDisplay = () => {
    if (!promotion) return '';

    switch (promotion.type) {
      case 'percentage':
        return `${promotion.discountValue}%`;
      case 'fixed':
        return `$${(promotion.discountValue / 100).toFixed(2)}`;
      case 'buyXgetY':
        return `Buy ${promotion.buyQuantity} Get ${promotion.getQuantity}`;
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading promotion details...</p>
        </div>
      </div>
    );
  }

  if (error || !promotion) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
            {error || 'Promotion not found'}
          </div>
          <button
            onClick={() => navigate('/dashboard/promotions')}
            className="mt-4 text-primary-700 hover:text-primary-900"
          >
            Back to Promotions
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard/promotions')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Promotions
          </button>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{promotion.name}</h1>
              <p className="mt-2 text-gray-600">Code: <span className="font-mono font-semibold">{promotion.code}</span></p>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(promotion.status)}`}>
                {promotion.status?.charAt(0).toUpperCase() + promotion.status?.slice(1)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mb-8 flex items-center space-x-4">
          <button
            onClick={() => navigate(`/dashboard/promotions/edit/${id}`)}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Edit Promotion
          </button>
          <button
            onClick={handleToggleStatus}
            disabled={isToggling}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            {isToggling ? 'Processing...' : promotion.isActive ? 'Deactivate' : 'Activate'}
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>

        {/* Statistics Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="gradient-border-subtle rounded-xl p-6 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Usage</p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">{stats.usageCount || 0}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              {promotion.usageLimit && (
                <p className="mt-2 text-sm text-gray-500">
                  Limit: {promotion.usageLimit}
                </p>
              )}
            </div>

            <div className="gradient-border-subtle rounded-xl p-6 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Discount</p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">
                    ${((stats.totalDiscountGiven || 0) / 100).toFixed(2)}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="gradient-border-subtle rounded-xl p-6 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Unique Users</p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">{stats.uniqueUsers || 0}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="gradient-border-subtle rounded-xl p-6 bg-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">
                    {stats.conversionRate ? `${stats.conversionRate.toFixed(1)}%` : '0%'}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Promotion Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Basic Information */}
          <div className="gradient-border-subtle rounded-xl p-6 bg-white">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Promotion Details</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm font-medium text-gray-600">Type</dt>
                <dd className="mt-1 text-sm text-gray-900 capitalize">{promotion.type?.replace(/([A-Z])/g, ' $1').trim()}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Discount</dt>
                <dd className="mt-1 text-sm text-gray-900">{getDiscountDisplay()}</dd>
              </div>
              {promotion.description && (
                <div>
                  <dt className="text-sm font-medium text-gray-600">Description</dt>
                  <dd className="mt-1 text-sm text-gray-900">{promotion.description}</dd>
                </div>
              )}
              <div>
                <dt className="text-sm font-medium text-gray-600">Valid Period</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {promotion.startDate ? new Date(promotion.startDate).toLocaleDateString() : 'No start date'}
                  {' - '}
                  {promotion.endDate ? new Date(promotion.endDate).toLocaleDateString() : 'No end date'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Conditions & Limits */}
          <div className="gradient-border-subtle rounded-xl p-6 bg-white">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Conditions & Limits</h2>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm font-medium text-gray-600">Usage Limit</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {promotion.usageLimit || 'Unlimited'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Usage Limit Per User</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {promotion.usageLimitPerUser || 'Unlimited'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Minimum Purchase</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {promotion.minimumPurchaseAmount
                    ? `$${(promotion.minimumPurchaseAmount / 100).toFixed(2)}`
                    : 'No minimum'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Applicable Products</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {promotion.applicableProducts?.length > 0
                    ? `${promotion.applicableProducts.length} products`
                    : 'All products'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-600">Applicable Categories</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {promotion.applicableCategories?.length > 0
                    ? `${promotion.applicableCategories.length} categories`
                    : 'All categories'}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Usage by Date Chart */}
        {stats?.usageByDate && stats.usageByDate.length > 0 && (
          <div className="gradient-border-subtle rounded-xl p-6 bg-white mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Usage Over Time</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.usageByDate}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                />
                <YAxis />
                <Tooltip
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  formatter={(value) => [value, 'Uses']}
                />
                <Legend />
                <Bar dataKey="count" name="Usage Count" fill="#2e358b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recent Usage */}
        {stats?.recentUsage && stats.recentUsage.length > 0 && (
          <div className="gradient-border-subtle rounded-xl p-6 bg-white">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Usage</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="table-header-gradient">
                    <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                      Order ID
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">
                      Discount Applied
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {stats.recentUsage.map((usage, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(usage.usedAt || usage.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {usage.user?.name || usage.user?.email || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                        {usage.orderId || usage.order || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${((usage.discountAmount || 0) / 100).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Banner Display */}
        {promotion.displayBanner && promotion.bannerText && (
          <div className="mt-8 gradient-border-subtle rounded-xl p-6 bg-white">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Banner Preview</h2>
            <div className="bg-gradient-to-r from-primary-700 to-primary-900 text-white p-4 rounded-lg text-center">
              {promotion.bannerText}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PromotionDetailPage;
