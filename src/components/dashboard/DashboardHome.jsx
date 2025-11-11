import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getDashboardOverview, getAdminOrders } from '../../services/admin';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const StatCard = ({ title, value, detail, icon, color, gradientFrom, gradientTo, iconBg }) => {
  const getGradientClasses = () => {
    if (color.bg.includes('primary')) return 'from-blue-50 via-white to-indigo-50 border-blue-100 hover:border-blue-200';
    if (color.bg.includes('purple')) return 'from-purple-50 via-white to-purple-50 border-purple-100 hover:border-purple-200';
    if (color.bg.includes('green')) return 'from-emerald-50 via-white to-green-50 border-emerald-100 hover:border-emerald-200';
    if (color.bg.includes('orange')) return 'from-orange-50 via-white to-amber-50 border-orange-100 hover:border-orange-200';
    return 'from-slate-50 via-white to-gray-50 border-slate-100 hover:border-slate-200';
  };

  const getAccentGradient = () => {
    if (color.bg.includes('primary')) return 'from-blue-100/30';
    if (color.bg.includes('purple')) return 'from-purple-100/30';
    if (color.bg.includes('green')) return 'from-emerald-100/30';
    if (color.bg.includes('orange')) return 'from-orange-100/30';
    return 'from-slate-100/30';
  };

  const getIconBg = () => {
    if (color.bg.includes('primary')) return 'from-blue-500 to-indigo-600';
    if (color.bg.includes('purple')) return 'from-purple-500 to-purple-600';
    if (color.bg.includes('green')) return 'from-emerald-500 to-green-600';
    if (color.bg.includes('orange')) return 'from-orange-500 to-amber-600';
    return 'from-slate-500 to-gray-600';
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl md:rounded-3xl p-4 md:p-6 bg-gradient-to-br ${getGradientClasses()} border shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 group`}>
      <div className={`absolute top-0 right-0 w-16 h-16 md:w-24 md:h-24 bg-gradient-to-br ${getAccentGradient()} to-transparent rounded-full -mr-8 -mt-8 md:-mr-12 md:-mt-12`}></div>
      <div className="relative flex flex-col items-center text-center space-y-2 md:space-y-3">
        <div className={`w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br ${getIconBg()} rounded-xl md:rounded-2xl flex items-center justify-center transition-all shadow-lg group-hover:scale-110`}>
          <div className="scale-90 md:scale-100">
            {icon}
          </div>
        </div>
        <div className="flex-1">
          <p className="text-[10px] md:text-xs font-bold uppercase tracking-wide mb-1 md:mb-1.5 text-gray-700">{title}</p>
          <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900 mb-1 md:mb-1.5">{value}</h3>
          {detail && <p className="text-[10px] md:text-xs text-gray-600 font-medium">{detail}</p>}
        </div>
      </div>
    </div>
  );
};

const DashboardHome = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token, user } = useContext(AuthContext);

  useEffect(() => {
    if (token) {
      fetchDashboardData();
    } else {
      setError('No authentication token available');
      setLoading(false);
    }
  }, [token]);

  const calculateProductSales = async () => {
    try {
      const ordersResponse = await getAdminOrders(token, {
        limit: 1000
      });

      if (!ordersResponse.success) {
        return {};
      }

      let orders = [];
      if (ordersResponse.data) {
        orders = ordersResponse.data.orders || ordersResponse.data;
      } else if (ordersResponse.orders) {
        orders = ordersResponse.orders;
      }

      if (!Array.isArray(orders)) {
        return {};
      }

      const productSales = {};
      const successfulStatuses = ['completed', 'delivered', 'payment_received'];

      orders.forEach(order => {
        const isSuccessful = successfulStatuses.includes(order.status?.toLowerCase());

        if (isSuccessful && order.items && Array.isArray(order.items)) {
          order.items.forEach(item => {
            let productId =
              item.product?._id ||
              item.product?.id ||
              item.productId ||
              (typeof item.product === 'string' ? item.product : null);

            if (productId) {
              productId = String(productId);

              if (!productSales[productId]) {
                productSales[productId] = {
                  count: 0,
                  productData: typeof item.product === 'object' ? item.product : null,
                  productName: item.name || item.product?.name || 'Unknown'
                };
              }
              const quantity = item.quantity || 1;
              productSales[productId].count += quantity;
            }
          });
        }
      });

      return productSales;
    } catch (err) {
      return {};
    }
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDashboardOverview(token);

      if (response.success) {
        // Calculate actual sales from completed orders
        const productSales = await calculateProductSales();

        // Merge sales data with top products
        if (response.data.topProducts && Array.isArray(response.data.topProducts)) {
          response.data.topProducts = response.data.topProducts.map(product => {
            // Convert product ID to string for consistent comparison
            const productId = String(product._id || product.id);
            const salesData = productSales[productId];

            return {
              ...product,
              salesCount: salesData?.count || 0,
              sold_count: salesData?.count || 0
            };
          });

          // Sort by sales count descending
          response.data.topProducts.sort((a, b) =>
            (b.salesCount || 0) - (a.salesCount || 0)
          );
        }

        setDashboardData(response.data);
      } else {
        setError(response.message || 'Failed to fetch dashboard data');
      }
    } catch (err) {
      setError('Failed to fetch dashboard data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount, currency) => {
    const curr = currency || dashboardData?.summary?.currency || 'USD';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: curr
    }).format(amount || 0);
  };

  // Helper function to extract customer name from order data
  const getCustomerName = (order) => {
    // Check for guest customer first
    if (order.guestCustomer) {
      const firstName = order.guestCustomer.firstName || '';
      const lastName = order.guestCustomer.lastName || '';
      return `${firstName} ${lastName}`.trim() || order.guestCustomer.email || 'Guest Customer';
    }

    // Check for registered user
    if (order.user) {
      const firstName = order.user.firstName || '';
      const lastName = order.user.lastName || '';
      return `${firstName} ${lastName}`.trim() || order.user.email || 'Unknown';
    }

    // Fallback to other possible structures
    if (order.customerInfo) {
      const firstName = order.customerInfo.firstName || '';
      const lastName = order.customerInfo.lastName || '';
      return `${firstName} ${lastName}`.trim() || order.customerInfo.email || 'Unknown';
    }

    return 'Unknown';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-center mb-4">
          <svg className="w-6 h-6 text-red-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <h3 className="text-lg font-semibold text-red-800">Error Loading Dashboard</h3>
        </div>
        <p className="text-red-700 mb-4">{error}</p>
        <div className="flex gap-4">
          <button 
            onClick={fetchDashboardData} 
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  const summary = dashboardData?.summary || {};

  // Default values if API doesn't return data
  const defaultSummary = {
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalCustomers: 0,
    activeProducts: 0,
    lowStockProducts: 0
  };

  const finalSummary = { ...defaultSummary, ...summary };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Welcome Header */}
      <div className="glass-econet rounded-2xl md:rounded-3xl p-4 md:p-8 relative overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-48 h-48 md:w-72 md:h-72 bg-primary-100 rounded-full -mr-24 -mt-24 md:-mr-36 md:-mt-36 opacity-20"></div>
        <div className="relative z-10 text-center">
          <h1 className="text-xl md:text-3xl font-bold text-primary-800 mb-1 md:mb-2">
            Welcome back, {user?.firstName || 'Admin'}! 👋
          </h1>
          <p className="text-sm md:text-base text-gray-700">
            Here's what's happening with your store today.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(finalSummary.totalRevenue, finalSummary.currency)}
          detail={`Currency: ${finalSummary.currency || 'USD'}`}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          color={{bg: 'bg-primary-50'}}
        />

        <StatCard
          title="Total Orders"
          value={finalSummary.totalOrders || '0'}
          detail={`${finalSummary.pendingOrders || 0} pending`}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          }
          color={{bg: 'bg-purple-50', bgHover: 'bg-purple-100'}}
        />

        <StatCard
          title="Total Customers"
          value={finalSummary.totalCustomers || '0'}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
          color={{bg: 'bg-green-50', bgHover: 'bg-green-100'}}
        />

        <StatCard
          title="Active Products"
          value={finalSummary.activeProducts || '0'}
          detail={`${finalSummary.lowStockProducts || 0} low stock`}
          icon={
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          }
          color={{bg: 'bg-orange-50', bgHover: 'bg-orange-100'}}
        />
      </div>

      {/* Charts and Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Payment Success Rate Chart */}
        <div className="glass-econet rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-lg hover:shadow-2xl transition-all duration-300">
          <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4 text-center">Payment Success Rate</h3>
          {dashboardData?.payments ? (
            <>
              <ResponsiveContainer width="100%" height={200} className="md:h-[250px]">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Successful', value: dashboardData.payments.completed || 0 },
                      { name: 'Failed', value: dashboardData.payments.failed || 0 }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#10b981" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '12px'
                    }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    wrapperStyle={{ fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-3 md:mt-4 grid grid-cols-2 gap-2 md:gap-4">
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl md:rounded-2xl p-3 md:p-4 text-center border border-green-200">
                  <p className="text-[10px] md:text-xs font-semibold text-green-700 uppercase mb-1">Success Rate</p>
                  <p className="text-xl md:text-2xl font-bold text-green-800">
                    {((dashboardData.payments.completed / (dashboardData.payments.completed + dashboardData.payments.failed)) * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl md:rounded-2xl p-3 md:p-4 text-center border border-gray-200">
                  <p className="text-[10px] md:text-xs font-semibold text-gray-700 uppercase mb-1">Total Payments</p>
                  <p className="text-xl md:text-2xl font-bold text-gray-800">
                    {dashboardData.payments.completed + dashboardData.payments.failed}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-48 md:h-64 text-gray-500">
              <div className="text-center">
                <svg className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 md:mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm">No payment data available</p>
              </div>
            </div>
          )}
        </div>

        {/* Product Inventory */}
        <div className="glass-econet rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-lg hover:shadow-2xl transition-all duration-300">
          <h3 className="text-base md:text-lg font-bold text-gray-900 mb-3 md:mb-4 text-center">Product Inventory</h3>
          {dashboardData?.topProducts?.length > 0 ? (
            <div className="space-y-2 md:space-y-3">
              {dashboardData.topProducts.slice(0, 5).map((product, index) => (
                <div key={product._id || product.id || index} className="flex items-center justify-between p-3 md:p-4 bg-gradient-to-r from-white to-blue-50 rounded-xl md:rounded-2xl border border-blue-100 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
                  <div className="flex items-center flex-1 min-w-0">
                    <span className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-primary-600 to-primary-800 text-white rounded-full flex items-center justify-center text-xs md:text-sm font-bold mr-2 md:mr-4 flex-shrink-0 shadow-md">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs md:text-sm font-medium text-gray-900 truncate">{product.name}</p>
                      <p className="text-[10px] md:text-xs text-gray-500">{formatCurrency(product.pricing?.sellingPrice, product.pricing?.currency)}</p>
                    </div>
                  </div>
                  <div className="text-right ml-2 md:ml-3 flex-shrink-0">
                    <p className="text-xs md:text-sm font-semibold text-primary-700">
                      {product.inventory?.availableStock || 0} in stock
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-500">
              <div className="text-center">
                <svg className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 md:mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <p className="text-sm">No product data available</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="glass-econet rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-lg hover:shadow-2xl transition-all duration-300">
        <div className="flex items-center justify-between mb-3 md:mb-4">
          <h3 className="text-base md:text-lg font-bold text-gray-900">Recent Orders</h3>
          <Link
            to="/dashboard/orders"
            className="btn-rounded text-xs md:text-sm text-white bg-primary-700 hover:bg-primary-800 shadow-md px-3 md:px-4 py-1.5 md:py-2"
          >
            View All →
          </Link>
        </div>

        {dashboardData?.recentOrders?.length > 0 ? (
          <div className="overflow-x-auto rounded-xl md:rounded-2xl -mx-4 md:mx-0">
            <div className="inline-block min-w-full align-middle">
              <table className="w-full text-xs md:text-sm text-left">
                <thead className="table-header-gradient">
                  <tr>
                    <th scope="col" className="px-3 md:px-6 py-3 md:py-4 font-semibold uppercase text-[10px] md:text-xs whitespace-nowrap">Order ID</th>
                    <th scope="col" className="px-3 md:px-6 py-3 md:py-4 font-semibold uppercase text-[10px] md:text-xs whitespace-nowrap">Customer</th>
                    <th scope="col" className="px-3 md:px-6 py-3 md:py-4 font-semibold uppercase text-[10px] md:text-xs whitespace-nowrap">Total</th>
                    <th scope="col" className="px-3 md:px-6 py-3 md:py-4 font-semibold uppercase text-[10px] md:text-xs whitespace-nowrap">Status</th>
                    <th scope="col" className="px-3 md:px-6 py-3 md:py-4 font-semibold uppercase text-[10px] md:text-xs whitespace-nowrap">Date</th>
                    <th scope="col" className="px-3 md:px-6 py-3 md:py-4 font-semibold uppercase text-[10px] md:text-xs whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentOrders.map((order) => (
                    <tr key={order._id || order.id} className="bg-white border-b border-gray-100 hover:bg-blue-50 transition-colors">
                      <td className="px-3 md:px-6 py-3 md:py-4 font-semibold text-gray-900 whitespace-nowrap">
                        #{order.orderNumber || order._id?.substring(0, 8) || 'N/A'}
                      </td>
                      <td className="px-3 md:px-6 py-3 md:py-4 max-w-[120px] md:max-w-none">
                        <div className="truncate">
                          <p className="font-semibold text-gray-900 text-xs md:text-sm">{getCustomerName(order)}</p>
                          <p className="text-[10px] md:text-xs text-gray-500 truncate">
                            {order.guestCustomer?.email || order.user?.email || order.customerInfo?.email || ''}
                          </p>
                        </div>
                      </td>
                      <td className="px-3 md:px-6 py-3 md:py-4 font-bold text-primary-700 whitespace-nowrap">
                        {formatCurrency(order.pricing?.total || order.total || 0, order.pricing?.currency)}
                      </td>
                      <td className="px-3 md:px-6 py-3 md:py-4">
                        <span className={`inline-flex px-2 md:px-3 py-1 md:py-1.5 text-[10px] md:text-xs font-bold rounded-full whitespace-nowrap ${
                          order.status === 'completed' ? 'bg-green-100 text-green-700 border border-green-200' :
                          order.status === 'pending' ? 'bg-yellow-100 text-yellow-700 border border-yellow-200' :
                          order.status === 'processing' ? 'bg-blue-100 text-blue-700 border border-blue-200' :
                          order.status === 'cancelled' ? 'bg-red-100 text-red-700 border border-red-200' :
                          'bg-gray-100 text-gray-700 border border-gray-200'
                        }`}>
                          {order.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-3 md:px-6 py-3 md:py-4 text-gray-600 whitespace-nowrap">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-3 md:px-6 py-3 md:py-4">
                        <Link
                          to={`/dashboard/orders/${order._id || order.id}`}
                          className="btn-rounded inline-block px-2 md:px-4 py-1 md:py-1.5 text-[10px] md:text-xs text-primary-700 bg-primary-50 hover:bg-primary-100 border border-primary-200 whitespace-nowrap"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-32 text-gray-500">
            <div className="text-center">
              <svg className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 md:mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <p className="text-sm">No recent orders</p>
            </div>
          </div>
        )}
      </div>

      {/* Debug Information (Remove in production) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="bg-gray-100 rounded-xl p-4 border border-gray-200">
          <details>
            <summary className="cursor-pointer font-medium text-gray-700 mb-2">
              Debug Information (Development Only)
            </summary>
            <pre className="text-xs text-gray-600 overflow-auto">
              {JSON.stringify({ 
                hasToken: !!token, 
                hasUser: !!user, 
                hasDashboardData: !!dashboardData,
                dashboardData: dashboardData 
              }, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
};

export default DashboardHome;