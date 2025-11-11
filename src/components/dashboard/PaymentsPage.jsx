import { useEffect, useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getAdminOrders } from '../../services/orders';

const PaymentsPage = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
    limit: 20,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  // Bulk select states
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  // Filter states
  const [filters, setFilters] = useState({
    search: '',
    paymentMethod: '', // ecocash, paynow, cash, card
    paymentStatus: '', // pending, paid, failed
    startDate: '',
    endDate: '',
  });

  // Stats
  const [stats, setStats] = useState({
    totalRevenue: 0,
    ecocashTotal: 0,
    paynowTotal: 0,
    cashTotal: 0,
    cardTotal: 0,
    pendingPayments: 0,
  });

  useEffect(() => {
    fetchOrders();
  }, [pagination.currentPage]);

  useEffect(() => {
    // Calculate stats whenever filtered orders change
    calculateStats(filteredOrders);
  }, [filteredOrders]);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        page: pagination.currentPage,
        limit: pagination.limit,
      };

      const response = await getAdminOrders(token, params);

      if (response.success && response.data) {
        const ordersData = response.data.orders || response.data;
        const paginationData = response.data.pagination || response.pagination || {};

        setOrders(ordersData);
        setFilteredOrders(ordersData);
        setPagination({
          currentPage: paginationData.page || 1,
          totalPages: paginationData.pages || 1,
          total: paginationData.total || ordersData.length,
          limit: paginationData.limit || 20,
        });
      } else {
        setError(response.message || 'Failed to fetch orders');
      }
    } catch (err) {
      console.error('Orders fetch error:', err);
      setError('Failed to fetch orders: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (ordersList) => {
    const stats = {
      totalRevenue: 0,
      ecocashTotal: 0,
      paynowTotal: 0,
      cashTotal: 0,
      cardTotal: 0,
      pendingPayments: 0,
    };

    ordersList.forEach(order => {
      const amount = order.pricing?.total || order.totalAmount || 0;
      const paymentMethod = (order.payment?.method || '').toLowerCase();
      const paymentStatus = (order.payment?.status || '').toLowerCase();

      // Only count paid orders for totals
      if (paymentStatus === 'paid' || paymentStatus === 'completed') {
        stats.totalRevenue += amount;

        switch (paymentMethod) {
          case 'ecocash':
            stats.ecocashTotal += amount;
            break;
          case 'paynow':
            stats.paynowTotal += amount;
            break;
          case 'cash':
            stats.cashTotal += amount;
            break;
          case 'card':
            stats.cardTotal += amount;
            break;
        }
      }

      if (paymentStatus === 'pending') {
        stats.pendingPayments += amount;
      }
    });

    setStats(stats);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const applyFilters = () => {
    let filtered = [...orders];

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(order =>
        order.orderNumber?.toLowerCase().includes(searchLower) ||
        order.user?.email?.toLowerCase().includes(searchLower) ||
        order.user?.username?.toLowerCase().includes(searchLower)
      );
    }

    // Payment method filter
    if (filters.paymentMethod) {
      filtered = filtered.filter(order =>
        (order.payment?.method || '').toLowerCase() === filters.paymentMethod.toLowerCase()
      );
    }

    // Payment status filter
    if (filters.paymentStatus) {
      filtered = filtered.filter(order =>
        (order.payment?.status || '').toLowerCase() === filters.paymentStatus.toLowerCase()
      );
    }

    // Date range filter
    if (filters.startDate) {
      filtered = filtered.filter(order =>
        new Date(order.createdAt) >= new Date(filters.startDate)
      );
    }

    if (filters.endDate) {
      filtered = filtered.filter(order =>
        new Date(order.createdAt) <= new Date(filters.endDate)
      );
    }

    setFilteredOrders(filtered);
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      paymentMethod: '',
      paymentStatus: '',
      startDate: '',
      endDate: '',
    });
    setFilteredOrders(orders);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPaymentMethodBadge = (method) => {
    const colors = {
      ecocash: 'bg-red-100 text-red-800',
      paynow: 'bg-blue-100 text-blue-800',
      cash: 'bg-green-100 text-green-800',
      card: 'bg-purple-100 text-purple-800',
    };
    return colors[method?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentStatusBadge = (status) => {
    const colors = {
      paid: 'bg-green-100 text-green-800',
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
    };
    return colors[status?.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, currentPage: newPage }));
    setSelectedOrders([]);
    setSelectAll(false);
  };

  const handleSelectAll = (e) => {
    setSelectAll(e.target.checked);
    if (e.target.checked) {
      setSelectedOrders(filteredOrders.map(order => order._id));
    } else {
      setSelectedOrders([]);
    }
  };

  const handleSelectOrder = (orderId) => {
    setSelectedOrders(prev => {
      if (prev.includes(orderId)) {
        return prev.filter(id => id !== orderId);
      } else {
        return [...prev, orderId];
      }
    });
  };

  const exportToCSV = () => {
    const dataToExport = selectedOrders.length > 0
      ? filteredOrders.filter(order => selectedOrders.includes(order._id))
      : filteredOrders;

    if (dataToExport.length === 0) {
      alert('No data to export');
      return;
    }

    // CSV headers
    const headers = [
      'Order Number',
      'Customer',
      'Email',
      'Amount',
      'Payment Method',
      'Payment Status',
      'Date'
    ];

    // CSV rows
    const rows = dataToExport.map(order => [
      order.orderNumber || '',
      order.user?.username || 'Guest',
      order.user?.email || '',
      (order.pricing?.total || order.totalAmount || 0).toFixed(2),
      order.payment?.method || 'N/A',
      order.payment?.status || 'Unknown',
      formatDate(order.createdAt)
    ]);

    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payments-export-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (loading && orders.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading payments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Payments & Transactions</h1>
        <button
          onClick={exportToCSV}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2 shadow-md"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          {selectedOrders.length > 0 ? `Export Selected (${selectedOrders.length})` : 'Export All'}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-econet rounded-2xl p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="glass-econet rounded-2xl p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">EcoCash</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(stats.ecocashTotal)}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center text-white font-bold">
              EC
            </div>
          </div>
        </div>

        <div className="glass-econet rounded-2xl p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Paynow</p>
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(stats.paynowTotal)}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold">
              PN
            </div>
          </div>
        </div>

        <div className="glass-econet rounded-2xl p-6 shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{formatCurrency(stats.pendingPayments)}</p>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-econet rounded-3xl p-6 shadow-lg">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Search order number..."
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />

          <select
            name="paymentMethod"
            value={filters.paymentMethod}
            onChange={handleFilterChange}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="">All Payment Methods</option>
            <option value="ecocash">EcoCash</option>
            <option value="paynow">Paynow</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
          </select>

          <select
            name="paymentStatus"
            value={filters.paymentStatus}
            onChange={handleFilterChange}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="">All Payment Status</option>
            <option value="paid">Paid</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>

          <input
            type="date"
            name="startDate"
            value={filters.startDate}
            onChange={handleFilterChange}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />

          <input
            type="date"
            name="endDate"
            value={filters.endDate}
            onChange={handleFilterChange}
            className="px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex gap-3 mt-4">
          <button
            onClick={applyFilters}
            className="px-6 py-2.5 bg-primary-700 text-white rounded-lg hover:bg-primary-800 shadow-md"
          >
            Apply Filters
          </button>
          <button
            onClick={resetFilters}
            className="px-6 py-2.5 bg-white border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 shadow-md"
          >
            Reset
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
          {error}
        </div>
      )}

      {/* Payments Table */}
      <div className="glass-econet rounded-3xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="table-header-gradient uppercase text-sm leading-normal">
                <th className="py-4 px-6 text-center font-semibold w-12">
                  <input
                    type="checkbox"
                    checked={selectAll}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                  />
                </th>
                <th className="py-4 px-6 text-left font-semibold">Order Number</th>
                <th className="py-4 px-6 text-left font-semibold">Customer</th>
                <th className="py-4 px-6 text-center font-semibold">Amount</th>
                <th className="py-4 px-6 text-center font-semibold">Payment Method</th>
                <th className="py-4 px-6 text-center font-semibold">Status</th>
                <th className="py-4 px-6 text-center font-semibold">Date</th>
                <th className="py-4 px-6 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm font-light">
              {filteredOrders.map((order) => (
                <tr key={order._id} className="border-b border-gray-200 hover:bg-gray-100">
                  <td className="py-3 px-6 text-center">
                    <input
                      type="checkbox"
                      checked={selectedOrders.includes(order._id)}
                      onChange={() => handleSelectOrder(order._id)}
                      className="w-4 h-4 rounded focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                    />
                  </td>
                  <td className="py-3 px-6 text-left">
                    <span className="font-mono font-medium">{order.orderNumber}</span>
                  </td>
                  <td className="py-3 px-6 text-left">
                    <div>
                      <div className="font-medium">{order.user?.username || 'Guest'}</div>
                      <div className="text-xs text-gray-500">{order.user?.email}</div>
                    </div>
                  </td>
                  <td className="py-3 px-6 text-center">
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(order.pricing?.total || order.totalAmount)}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase ${getPaymentMethodBadge(order.payment?.method)}`}>
                      {order.payment?.method || 'N/A'}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getPaymentStatusBadge(order.payment?.status)}`}>
                      {order.payment?.status || 'Unknown'}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-center text-xs">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="py-3 px-6 text-center">
                    <Link
                      to={`/dashboard/orders/${order._id}`}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredOrders.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-500">
            No payments found. Try adjusting your filters.
          </div>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="bg-white rounded-lg shadow-md">
          <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage === pagination.totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing page <span className="font-medium">{pagination.currentPage}</span> of{' '}
                  <span className="font-medium">{pagination.totalPages}</span>
                  {' '}({pagination.total} total transactions)
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pageNum;
                    if (pagination.totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.currentPage >= pagination.totalPages - 2) {
                      pageNum = pagination.totalPages - 4 + i;
                    } else {
                      pageNum = pagination.currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          pageNum === pagination.currentPage
                            ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="text-sm text-gray-600">
        Showing {filteredOrders.length} transactions on this page
      </div>
    </div>
  );
};

export default PaymentsPage;
