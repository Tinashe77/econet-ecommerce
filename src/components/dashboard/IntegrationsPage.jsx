import { useEffect, useState, useContext } from 'react';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import { getFailedIntegrations, getIntegrationStats, retryZimraFiscalization, retryErpSync, retryVayaDelivery, retryPaymentFlow } from '../../services/integrations';

const IntegrationsPage = () => {
  const { token } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [failedIntegrations, setFailedIntegrations] = useState({
    zimraFailures: [],
    erpFailures: [],
    vayaFailures: [],
  });
  const [totals, setTotals] = useState({ zimra: 0, erp: 0, vaya: 0 });
  const [activeTab, setActiveTab] = useState('zimra');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retrying, setRetrying] = useState(null);

  const [filters, setFilters] = useState({
    type: '',
    startDate: '',
    endDate: '',
    page: 1,
    limit: 50,
  });

  useEffect(() => {
    fetchStats();
    fetchFailedIntegrations();
  }, []);

  const fetchStats = async () => {
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const response = await getIntegrationStats(token, params);

      if (response.success !== false) {
        setStats(response.data || response);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const fetchFailedIntegrations = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        page: filters.page,
        limit: filters.limit,
      };

      if (filters.type) params.type = filters.type;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const response = await getFailedIntegrations(token, params);

      if (response.success !== false) {
        const data = response.data || response;
        setFailedIntegrations({
          zimraFailures: data.zimraFailures || [],
          erpFailures: data.erpFailures || [],
          vayaFailures: data.vayaFailures || [],
        });
        setTotals(data.totals || { zimra: 0, erp: 0, vaya: 0 });
      } else {
        setError(response.message || 'Failed to fetch integrations');
      }
    } catch (err) {
      console.error('Fetch failed integrations error:', err);
      setError('Failed to fetch failed integrations: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async (type, id) => {
    const loadingToast = toast.loading(`Retrying ${type.toUpperCase()}...`);
    setRetrying(`${type}-${id}`);

    try {
      let response;

      switch (type) {
        case 'zimra':
          response = await retryZimraFiscalization(token, id);
          break;
        case 'erp':
          response = await retryErpSync(token, id);
          break;
        case 'vaya':
          response = await retryVayaDelivery(token, id);
          break;
        default:
          throw new Error('Invalid integration type');
      }

      if (response.success !== false) {
        toast.success(`${type.toUpperCase()} retry successful!`, { id: loadingToast });
        fetchFailedIntegrations();
        fetchStats();
      } else {
        toast.error(`Retry failed: ${response.message}`, { id: loadingToast });
      }
    } catch (err) {
      console.error('Retry error:', err);
      toast.error(`Retry failed: ${err.message}`, { id: loadingToast });
    } finally {
      setRetrying(null);
    }
  };

  const handleRetryAll = async (orderId) => {
    const loadingToast = toast.loading('Retrying complete payment flow...');
    setRetrying(`flow-${orderId}`);

    try {
      const response = await retryPaymentFlow(token, orderId);

      if (response.success !== false) {
        const data = response.data || response;
        if (data.requiresRetry) {
          toast.warning(`Payment flow partially completed. Failed steps: ${data.retrySteps.join(', ')}`, { id: loadingToast, duration: 5000 });
        } else {
          toast.success('Payment flow completed successfully!', { id: loadingToast });
        }
        fetchFailedIntegrations();
        fetchStats();
      } else {
        toast.error(`Retry failed: ${response.message}`, { id: loadingToast });
      }
    } catch (err) {
      console.error('Retry flow error:', err);
      toast.error(`Retry failed: ${err.message}`, { id: loadingToast });
    } finally {
      setRetrying(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  const formatCurrency = (amount) => {
    return `$${parseFloat(amount || 0).toFixed(2)}`;
  };

  const getCurrentData = () => {
    switch (activeTab) {
      case 'zimra':
        return failedIntegrations.zimraFailures || [];
      case 'erp':
        return failedIntegrations.erpFailures || [];
      case 'vaya':
        return failedIntegrations.vayaFailures || [];
      default:
        return [];
    }
  };

  const renderFailedItem = (item, type) => (
    <tr key={item._id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
      <td className="py-4 px-6 text-left">
        <span className="font-mono font-semibold text-gray-900">{item.orderNumber}</span>
      </td>
      <td className="py-4 px-6 text-left">
        <span className="text-gray-600">{item.invoice?.invoiceNumber || item.invoiceNumber || 'N/A'}</span>
      </td>
      <td className="py-4 px-6 text-left">
        <span className="text-gray-600 text-sm">{formatDate(item.createdAt)}</span>
      </td>
      <td className="py-4 px-6 text-right">
        <span className="font-semibold text-gray-900">{formatCurrency(item.pricing?.totalAmount || item.pricing?.total)}</span>
      </td>
      <td className="py-4 px-6 text-center">
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
          Failed
        </span>
      </td>
      <td className="py-4 px-6 text-center">
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => handleRetry(type, item._id)}
            disabled={retrying === `${type}-${item._id}`}
            className="px-4 py-2 text-white bg-primary-600 rounded-2xl hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-all hover:shadow-lg"
          >
            {retrying === `${type}-${item._id}` ? 'Retrying...' : `Retry ${type.toUpperCase()}`}
          </button>
          <button
            onClick={() => handleRetryAll(item._id)}
            disabled={retrying === `flow-${item._id}`}
            className="px-4 py-2 text-white bg-green-600 rounded-2xl hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium transition-all hover:shadow-lg"
          >
            {retrying === `flow-${item._id}` ? 'Retrying...' : 'Retry All'}
          </button>
        </div>
      </td>
    </tr>
  );

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center py-12">
        <svg className="animate-spin h-10 w-10 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Integration Monitoring</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Last updated: {new Date().toLocaleTimeString()}</span>
          <button
            onClick={() => {
              fetchStats();
              fetchFailedIntegrations();
            }}
            className="px-4 py-2 bg-white border-2 border-primary-300 text-primary-700 rounded-2xl hover:bg-primary-50 transition-all flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* ZIMRA Stats */}
          <div className="relative rounded-3xl p-6 overflow-hidden bg-gradient-to-br from-blue-50 via-white to-blue-50 border border-blue-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-200">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100/30 to-transparent rounded-full -mr-16 -mt-16"></div>
            <div className="relative flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold bg-gradient-to-r from-blue-700 to-blue-900 bg-clip-text text-transparent">ZIMRA Fiscalization</h3>
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-full shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <div className="relative space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-sm font-medium">Total Orders:</span>
                <span className="text-2xl font-bold text-gray-900">{stats.zimra?.total || 0}</span>
              </div>
              <div className="flex justify-between items-center bg-green-50 -mx-3 px-3 py-2 rounded-xl">
                <span className="text-green-700 text-sm font-semibold">Fiscalized:</span>
                <span className="text-xl font-bold text-green-700">{stats.zimra?.fiscalized || 0}</span>
              </div>
              <div className="flex justify-between items-center bg-yellow-50 -mx-3 px-3 py-2 rounded-xl">
                <span className="text-yellow-700 text-sm font-semibold">Pending:</span>
                <span className="text-xl font-bold text-yellow-700">{stats.zimra?.pending || 0}</span>
              </div>
              <div className="flex justify-between items-center bg-red-50 -mx-3 px-3 py-2 rounded-xl">
                <span className="text-red-700 text-sm font-semibold">Failed:</span>
                <span className="text-xl font-bold text-red-700">{stats.zimra?.failed || 0}</span>
              </div>
            </div>
          </div>

          {/* ERP Stats */}
          <div className="relative rounded-3xl p-6 overflow-hidden bg-gradient-to-br from-purple-50 via-white to-purple-50 border border-purple-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-purple-200">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-100/30 to-transparent rounded-full -mr-16 -mt-16"></div>
            <div className="relative flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold bg-gradient-to-r from-purple-700 to-purple-900 bg-clip-text text-transparent">ERP Sync</h3>
              <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-full shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                </svg>
              </div>
            </div>
            <div className="relative space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-sm font-medium">Total Orders:</span>
                <span className="text-2xl font-bold text-gray-900">{stats.erp?.total || 0}</span>
              </div>
              <div className="flex justify-between items-center bg-green-50 -mx-3 px-3 py-2 rounded-xl">
                <span className="text-green-700 text-sm font-semibold">Synced:</span>
                <span className="text-xl font-bold text-green-700">{stats.erp?.synced || 0}</span>
              </div>
              <div className="flex justify-between items-center bg-yellow-50 -mx-3 px-3 py-2 rounded-xl">
                <span className="text-yellow-700 text-sm font-semibold">Pending:</span>
                <span className="text-xl font-bold text-yellow-700">{stats.erp?.pending || 0}</span>
              </div>
              <div className="flex justify-between items-center bg-red-50 -mx-3 px-3 py-2 rounded-xl">
                <span className="text-red-700 text-sm font-semibold">Failed:</span>
                <span className="text-xl font-bold text-red-700">{stats.erp?.failed || 0}</span>
              </div>
            </div>
          </div>

          {/* VAYA Stats */}
          <div className="relative rounded-3xl p-6 overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-emerald-50 border border-emerald-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-100/30 to-transparent rounded-full -mr-16 -mt-16"></div>
            <div className="relative flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold bg-gradient-to-r from-emerald-700 to-emerald-900 bg-clip-text text-transparent">VAYA Delivery</h3>
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-3 rounded-full shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
                </svg>
              </div>
            </div>
            <div className="relative space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-sm font-medium">Total Deliveries:</span>
                <span className="text-2xl font-bold text-gray-900">{stats.vaya?.total || 0}</span>
              </div>
              <div className="flex justify-between items-center bg-green-50 -mx-3 px-3 py-2 rounded-xl">
                <span className="text-green-700 text-sm font-semibold">Delivered:</span>
                <span className="text-xl font-bold text-green-700">{stats.vaya?.delivered || 0}</span>
              </div>
              <div className="flex justify-between items-center bg-yellow-50 -mx-3 px-3 py-2 rounded-xl">
                <span className="text-yellow-700 text-sm font-semibold">In Transit:</span>
                <span className="text-xl font-bold text-yellow-700">{stats.vaya?.in_transit || 0}</span>
              </div>
              <div className="flex justify-between items-center bg-red-50 -mx-3 px-3 py-2 rounded-xl">
                <span className="text-red-700 text-sm font-semibold">Failed:</span>
                <span className="text-xl font-bold text-red-700">{stats.vaya?.failed || 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="glass-econet rounded-3xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Date Range Filter</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
            />
          </div>
          <div className="flex items-end gap-2 md:col-span-2">
            <button
              onClick={() => {
                fetchStats();
                fetchFailedIntegrations();
              }}
              className="btn-rounded bg-gradient-to-r from-primary-600 to-primary-700 text-white px-8 py-3 hover:shadow-xl transition-all"
            >
              Apply Filters
            </button>
            <button
              onClick={() => {
                setFilters({
                  type: '',
                  startDate: '',
                  endDate: '',
                  page: 1,
                  limit: 50,
                });
                fetchStats();
                fetchFailedIntegrations();
              }}
              className="btn-rounded bg-white border-2 border-gray-300 text-gray-700 px-6 py-3 hover:bg-gray-50 transition-all"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-800 font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Failed Integrations Tabs */}
      <div className="glass-econet rounded-3xl overflow-hidden">
        <div className="border-b-2 border-gray-200">
          <nav className="flex">
            {['zimra', 'erp', 'vaya'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-6 py-4 text-sm font-bold uppercase tracking-wide transition-all ${
                  activeTab === tab
                    ? 'border-b-4 border-primary-600 text-primary-700 bg-primary-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {tab.toUpperCase()} <span className="ml-2 px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">({totals[tab] || 0})</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="table-header-gradient text-sm uppercase tracking-wide">
                <th className="py-4 px-6 text-left font-semibold">Order Number</th>
                <th className="py-4 px-6 text-left font-semibold">Invoice</th>
                <th className="py-4 px-6 text-left font-semibold">Created At</th>
                <th className="py-4 px-6 text-right font-semibold">Amount</th>
                <th className="py-4 px-6 text-center font-semibold">Status</th>
                <th className="py-4 px-6 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="text-gray-700">
              {getCurrentData().map((item) => renderFailedItem(item, activeTab))}
            </tbody>
          </table>

          {getCurrentData().length === 0 && !loading && (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-gray-500 text-lg font-medium">No failed {activeTab.toUpperCase()} integrations found.</p>
              <p className="text-gray-400 text-sm mt-2">All integrations are running smoothly!</p>
            </div>
          )}

          {loading && (
            <div className="text-center py-12">
              <svg className="animate-spin h-10 w-10 mx-auto text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-gray-500 mt-4">Loading failed integrations...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntegrationsPage;
