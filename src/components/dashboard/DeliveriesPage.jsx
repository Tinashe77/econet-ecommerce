import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getDeliveryOrders, refreshAllDeliveries } from '../../services/delivery';
import { getAdminOrders } from '../../services/orders';
import DeliveryStatusBadge from './DeliveryStatusBadge';

const DeliveriesPage = () => {
  const { token } = useContext(AuthContext);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [refreshResults, setRefreshResults] = useState(null);

  const [filters, setFilters] = useState({
    status: '',
    page: 1,
    limit: 50,
  });

  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    inTransit: 0,
    delivered: 0,
    cancelled: 0,
  });

  useEffect(() => {
    if (token) {
      fetchDeliveries();
    }
  }, [token, filters]);

  const fetchDeliveries = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        page: filters.page,
        limit: filters.limit,
      };

      if (filters.status) {
        params.status = filters.status;
      }

      console.log('Fetching deliveries with params:', params);
      const response = await getDeliveryOrders(token, params);
      console.log('Deliveries response:', response);

      if (response.success !== false) {
        const orders = response.data?.orders || response.orders || response.data || [];
        setDeliveries(orders);

        // Calculate summary
        const stats = {
          total: orders.length,
          pending: orders.filter(o => o.deliveryStatus === 'PENDING' || o.deliveryStatus === 'ACCEPTED').length,
          inTransit: orders.filter(o => o.deliveryStatus === 'IN_TRANSIT' || o.deliveryStatus === 'PICKED_UP').length,
          delivered: orders.filter(o => o.deliveryStatus === 'DELIVERED').length,
          cancelled: orders.filter(o => o.deliveryStatus === 'CANCELLED' || o.deliveryStatus === 'REJECTED').length,
        };
        setSummary(stats);
      } else {
        setError(response.message || 'Failed to fetch deliveries');
      }
    } catch (err) {
      console.error('Fetch deliveries error:', err);
      setError('Failed to fetch deliveries: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshAll = async () => {
    if (!window.confirm('Refresh delivery statuses for all orders? This may take a few minutes.')) {
      return;
    }

    setRefreshing(true);
    setRefreshResults(null);
    setError(null);

    try {
      const response = await refreshAllDeliveries(token);
      console.log('Refresh all response:', response);

      if (response.success !== false) {
        setRefreshResults(response.data);
        alert(`Refresh complete!\n\nTotal: ${response.data.total}\nUpdated: ${response.data.updated}\nFailed: ${response.data.failed}`);
        // Refresh the list
        await fetchDeliveries();
      } else {
        setError(response.message || 'Failed to refresh deliveries');
      }
    } catch (err) {
      console.error('Refresh all error:', err);
      setError('Failed to refresh deliveries: ' + err.message);
    } finally {
      setRefreshing(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value, page: 1 }));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount, currency = 'USD') => {
    if (!amount) return 'N/A';
    return `${currency} ${parseFloat(amount).toFixed(2)}`;
  };

  if (loading && deliveries.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <svg className="animate-spin h-8 w-8 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">VAYA Delivery Management</h1>
        <button
          onClick={handleRefreshAll}
          disabled={refreshing}
          className="btn-rounded bg-primary-600 text-white hover:bg-primary-700 shadow-md inline-flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {refreshing ? (
            <>
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Refreshing...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh All Statuses
            </>
          )}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
        <div className="glass-econet rounded-3xl p-6 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Total Deliveries</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">{summary.total}</p>
            </div>
            <div className="bg-primary-100 p-3 rounded-2xl shadow-md">
              <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-econet rounded-3xl p-6 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Pending</p>
              <p className="text-3xl font-bold text-yellow-600 mt-2">{summary.pending}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-2xl shadow-md">
              <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-econet rounded-3xl p-6 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">In Transit</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">{summary.inTransit}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-2xl shadow-md">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-econet rounded-3xl p-6 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Delivered</p>
              <p className="text-3xl font-bold text-green-600 mt-2">{summary.delivered}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-2xl shadow-md">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-econet rounded-3xl p-6 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-xs font-semibold uppercase tracking-wide">Cancelled</p>
              <p className="text-3xl font-bold text-red-600 mt-2">{summary.cancelled}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-2xl shadow-md">
              <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Refresh Results */}
      {refreshResults && (
        <div className="glass-econet rounded-3xl p-6 mb-6 shadow-lg">
          <h2 className="text-lg font-bold text-primary-800 mb-4">Last Refresh Results</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Total Processed</p>
              <p className="text-2xl font-bold text-gray-900">{refreshResults.total}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Successfully Updated</p>
              <p className="text-2xl font-bold text-green-600">{refreshResults.updated}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Failed</p>
              <p className="text-2xl font-bold text-red-600">{refreshResults.failed}</p>
            </div>
          </div>

          {refreshResults.errors && refreshResults.errors.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">Errors:</p>
              <div className="space-y-2">
                {refreshResults.errors.map((err, index) => (
                  <div key={index} className="text-sm bg-red-50 border border-red-200 rounded-lg p-2">
                    <span className="font-mono">{err.orderNumber}</span>: {err.error}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="glass-econet rounded-3xl p-6 mb-6 shadow-lg">
        <h2 className="text-lg font-bold text-primary-800 mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">Delivery Status</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="IN_TRANSIT">In Transit</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="glass-econet rounded-3xl p-4 mb-6 border-l-4 border-red-500">
          <p className="text-red-800 font-semibold">{error}</p>
        </div>
      )}

      {/* Deliveries Table */}
      <div className="glass-econet rounded-3xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="table-header-gradient uppercase text-sm leading-normal">
                <th className="py-4 px-6 text-left font-semibold">Order Number</th>
                <th className="py-4 px-6 text-left font-semibold">Customer</th>
                <th className="py-4 px-6 text-center font-semibold">VAYA Order ID</th>
                <th className="py-4 px-6 text-center font-semibold">Delivery Status</th>
                <th className="py-4 px-6 text-center font-semibold">Delivery Fee</th>
                <th className="py-4 px-6 text-center font-semibold">Created</th>
                <th className="py-4 px-6 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700 text-sm bg-white">
              {deliveries.map((order) => (
                <tr key={order._id} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                  <td className="py-4 px-6 text-left">
                    <span className="font-mono font-semibold text-primary-700">{order.orderNumber}</span>
                  </td>
                  <td className="py-4 px-6 text-left">
                    <div>
                      <p className="font-semibold text-gray-900">{order.customer || 'N/A'}</p>
                      <p className="text-xs text-gray-500">{order.customerPhone || 'N/A'}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-center">
                    {order.vayaOrderId || order.delivery?.vayaOrderId ? (
                      <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{order.vayaOrderId || order.delivery.vayaOrderId}</span>
                    ) : (
                      <span className="text-gray-400 text-xs">Not requested</span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <DeliveryStatusBadge status={order.deliveryStatus || order.delivery?.vayaStatus || 'NOT_REQUESTED'} />
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="font-semibold">{formatCurrency(order.deliveryFee || order.delivery?.cost, order.currency)}</span>
                  </td>
                  <td className="py-4 px-6 text-center text-xs">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <Link
                      to={`/dashboard/orders/${order._id}`}
                      className="btn-rounded px-3 py-1.5 text-xs bg-primary-600 text-white hover:bg-primary-700 inline-block"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {deliveries.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-500 font-medium">
              No delivery orders found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveriesPage;
