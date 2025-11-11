import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getReturns } from '../../services/returns';

const ReturnsPage = () => {
  const { token } = useContext(AuthContext);
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 1,
    currentPage: 1,
  });

  const [filters, setFilters] = useState({
    status: '',
    page: 1,
    limit: 50,
  });

  useEffect(() => {
    fetchReturns();
  }, []);

  const fetchReturns = async () => {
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

      console.log('Fetching returns...');
      const response = await getReturns(token, params);
      console.log('Returns response:', response);

      if (response.success !== false) {
        // API returns: { success, total, page, limit, pages, returns: [] }
        if (response.returns) {
          setReturns(response.returns);
          setPagination({
            total: response.total || 0,
            pages: response.pages || 1,
            currentPage: response.page || 1,
          });
        } else if (response.data?.returns) {
          setReturns(response.data.returns);
          setPagination({
            total: response.data.total || 0,
            pages: response.data.pages || 1,
            currentPage: response.data.page || 1,
          });
        } else {
          setReturns([]);
        }
      } else {
        setError(response.message || 'Failed to fetch returns');
      }
    } catch (err) {
      console.error('Fetch returns error:', err);
      setError('Failed to fetch returns: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = () => {
    fetchReturns();
  };

  const handleResetFilters = () => {
    setFilters({
      status: '',
      page: 1,
      limit: 50,
    });
    setTimeout(() => fetchReturns(), 0);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      requested: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Requested' },
      approved: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Approved' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected' },
      received: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Received' },
      inspected: { bg: 'bg-indigo-100', text: 'text-indigo-800', label: 'Inspected' },
      refunded: { bg: 'bg-green-100', text: 'text-green-800', label: 'Refunded' },
      completed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Completed' },
    };

    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };

    return (
      <span className={`px-2 py-1 rounded-full text-xs ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    return `$${parseFloat(amount || 0).toFixed(2)}`;
  };

  if (loading && returns.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Returns Management</h1>
      </div>

      {/* Filters */}
      <div className="gradient-border-subtle rounded-xl p-6 mb-6 bg-white">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">All Status</option>
              <option value="requested">Requested</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="received">Received</option>
              <option value="inspected">Inspected</option>
              <option value="refunded">Refunded</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex items-end gap-2 md:col-span-3">
            <button
              onClick={handleApplyFilters}
              className="px-6 py-2 text-white rounded-lg transition-colors"
              style={{ backgroundColor: '#2e358b' }}
              onMouseEnter={(e) => e.target.style.backgroundColor = '#1e2560'}
              onMouseLeave={(e) => e.target.style.backgroundColor = '#2e358b'}
            >
              Apply
            </button>
            <button
              onClick={handleResetFilters}
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Returns Table */}
      <div className="gradient-border-subtle rounded-xl overflow-hidden bg-white">
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="table-header-gradient uppercase text-sm leading-normal">
                <th className="py-4 px-6 text-left font-semibold">Return ID</th>
                <th className="py-4 px-6 text-left font-semibold">Order Number</th>
                <th className="py-4 px-6 text-left font-semibold">Customer</th>
                <th className="py-4 px-6 text-left font-semibold">Reason</th>
                <th className="py-4 px-6 text-right font-semibold">Amount</th>
                <th className="py-4 px-6 text-center font-semibold">Status</th>
                <th className="py-4 px-6 text-left font-semibold">Request Date</th>
                <th className="py-4 px-6 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm font-light">
              {returns.map((returnItem) => (
                <tr key={returnItem._id} className="border-b border-gray-200 hover:bg-gray-100">
                  <td className="py-3 px-6 text-left">
                    <span className="font-mono text-xs">{returnItem.returnNumber || returnItem._id}</span>
                  </td>
                  <td className="py-3 px-6 text-left">
                    <span className="font-medium">{returnItem.order?.orderNumber || 'N/A'}</span>
                  </td>
                  <td className="py-3 px-6 text-left">
                    {returnItem.customer?.name || returnItem.customer?.email || 'N/A'}
                  </td>
                  <td className="py-3 px-6 text-left">
                    <span className="line-clamp-2">{returnItem.reason}</span>
                  </td>
                  <td className="py-3 px-6 text-right">
                    {formatCurrency(returnItem.refundAmount || returnItem.order?.totalAmount)}
                  </td>
                  <td className="py-3 px-6 text-center">
                    {getStatusBadge(returnItem.status)}
                  </td>
                  <td className="py-3 px-6 text-left">
                    {formatDate(returnItem.createdAt)}
                  </td>
                  <td className="py-3 px-6 text-center">
                    <Link
                      to={`/dashboard/returns/${returnItem._id}`}
                      className="font-medium hover:underline"
                      style={{ color: '#2e358b' }}
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {returns.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-500">
              No returns found.
            </div>
          )}
        </div>
      </div>

      {/* Pagination Info */}
      {returns.length > 0 && (
        <div className="mt-4 text-gray-600">
          Showing {returns.length} of {pagination.total} returns (Page {pagination.currentPage} of {pagination.pages})
        </div>
      )}
    </div>
  );
};

export default ReturnsPage;
