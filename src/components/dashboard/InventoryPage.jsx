import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getInventoryOverview } from '../../services/inventory';
import { getShops } from '../../services/shops';

const InventoryPage = () => {
  const [inventory, setInventory] = useState([]);
  const [summary, setSummary] = useState({
    lowStock: 0,
    outOfStock: 0,
  });
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useContext(AuthContext);

  const [filters, setFilters] = useState({
    shopId: '',
    status: '',
    page: 1,
    limit: 50,
  });

  useEffect(() => {
    fetchShops();
    fetchInventory();
  }, []);

  const fetchShops = async () => {
    try {
      const response = await getShops(token);
      if (response.success !== false) {
        if (Array.isArray(response.data)) {
          setShops(response.data);
        } else if (response.data?.shops) {
          setShops(response.data.shops);
        } else if (response.shops) {
          setShops(response.shops);
        }
      }
    } catch (err) {
      console.error('Failed to fetch shops:', err);
    }
  };

  const fetchInventory = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        page: filters.page,
        limit: filters.limit,
      };

      if (filters.shopId) {
        params.shopId = filters.shopId;
      }

      if (filters.status) {
        params.status = filters.status;
      }

      console.log('Fetching inventory with params:', params);
      const response = await getInventoryOverview(token, params);
      console.log('Inventory response:', response);

      if (response.success !== false) {
        // Handle actual API response structure
        if (response.inventory) {
          // Set summary data
          setSummary({
            lowStock: response.inventory.lowStock || 0,
            outOfStock: response.inventory.outOfStock || 0,
          });

          // Set inventory items (lowStockProducts array)
          if (response.inventory.lowStockProducts) {
            setInventory(response.inventory.lowStockProducts);
          } else if (Array.isArray(response.inventory)) {
            setInventory(response.inventory);
          } else {
            setInventory([]);
          }
        } else if (response.data?.inventory) {
          // Handle documented structure if backend changes
          setInventory(response.data.inventory);
          if (response.data.summary) {
            setSummary(response.data.summary);
          }
        } else {
          setInventory([]);
        }
      } else {
        setError(response.message || 'Failed to fetch inventory');
      }
    } catch (err) {
      console.error('Fetch inventory error:', err);
      setError('Failed to fetch inventory: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleFilterApply = () => {
    fetchInventory();
  };

  const handleResetFilters = () => {
    setFilters({
      shopId: '',
      status: '',
      page: 1,
      limit: 50,
    });
    setTimeout(() => fetchInventory(), 0);
  };

  const getStockStatusBadge = (product) => {
    const availableStock = product.inventory?.availableStock || 0;
    const lowStockThreshold = product.inventory?.lowStockThreshold || 10;

    if (availableStock === 0) {
      return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">Out of Stock</span>;
    } else if (availableStock <= lowStockThreshold) {
      return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 border border-yellow-200">Low Stock</span>;
    } else {
      return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-200">In Stock</span>;
    }
  };

  if (loading && inventory.length === 0) {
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
        <h1 className="text-3xl font-bold text-gray-800">Inventory Management</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-yellow-50 via-white to-amber-50 border border-yellow-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-yellow-200">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-yellow-100/40 to-transparent rounded-full -mr-12 -mt-12"></div>
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-yellow-700 text-xs font-bold uppercase tracking-wide">Low Stock</p>
              <p className="text-4xl font-extrabold bg-gradient-to-r from-yellow-600 to-amber-600 bg-clip-text text-transparent mt-2">{summary.lowStock}</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-400 to-amber-500 p-3 rounded-2xl shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-red-50 via-white to-rose-50 border border-red-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-red-200">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-red-100/40 to-transparent rounded-full -mr-12 -mt-12"></div>
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-red-700 text-xs font-bold uppercase tracking-wide">Out of Stock</p>
              <p className="text-4xl font-extrabold bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent mt-2">{summary.outOfStock}</p>
            </div>
            <div className="bg-gradient-to-br from-red-500 to-rose-600 p-3 rounded-2xl shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-blue-50 via-white to-indigo-50 border border-blue-100 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-200">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-100/40 to-transparent rounded-full -mr-12 -mt-12"></div>
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-blue-700 text-xs font-bold uppercase tracking-wide">Total Products</p>
              <p className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mt-2">{inventory.length}</p>
            </div>
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-2xl shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-slate-50 via-white to-gray-50 border border-slate-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 hover:border-slate-300">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-slate-100/40 to-transparent rounded-full -mr-12 -mt-12"></div>
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-slate-700 text-xs font-bold uppercase tracking-wide">Actions Needed</p>
              <p className="text-4xl font-extrabold bg-gradient-to-r from-slate-700 to-gray-800 bg-clip-text text-transparent mt-2">{summary.lowStock + summary.outOfStock}</p>
            </div>
            <div className="bg-gradient-to-br from-slate-500 to-gray-600 p-3 rounded-2xl shadow-lg">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-econet rounded-3xl p-6 mb-6 shadow-lg">
        <h2 className="text-lg font-bold text-primary-800 mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">Shop</label>
            <select
              name="shopId"
              value={filters.shopId}
              onChange={handleFilterChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            >
              <option value="">All Shops</option>
              {shops.map((shop) => (
                <option key={shop._id} value={shop._id}>
                  {shop.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">Status</label>
            <select
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
            >
              <option value="">All Status</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
              <option value="in_stock">In Stock</option>
            </select>
          </div>

          <div className="flex items-end gap-2">
            <button
              onClick={handleFilterApply}
              className="btn-rounded px-6 bg-primary-600 text-white hover:bg-primary-700 shadow-md"
            >
              Apply
            </button>
            <button
              onClick={handleResetFilters}
              className="btn-rounded px-6 bg-gray-200 text-gray-700 hover:bg-gray-300 shadow-md"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="glass-econet rounded-3xl p-4 mb-6 border-l-4 border-red-500">
          <p className="text-red-800 font-semibold">{error}</p>
        </div>
      )}

      {/* Inventory Table */}
      <div className="glass-econet rounded-3xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="table-header-gradient uppercase text-sm leading-normal">
                <th className="py-4 px-6 text-left font-semibold">Product</th>
                <th className="py-4 px-6 text-left font-semibold">SKU</th>
                <th className="py-4 px-6 text-center font-semibold">Available</th>
                <th className="py-4 px-6 text-center font-semibold">Reserved</th>
                <th className="py-4 px-6 text-center font-semibold">Total</th>
                <th className="py-4 px-6 text-center font-semibold">Reorder Level</th>
                <th className="py-4 px-6 text-center font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="text-gray-700 text-sm bg-white">
              {inventory.map((product) => (
                <tr key={product._id} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                  <td className="py-4 px-6 text-left">
                    <div className="flex items-center gap-3">
                      {product.images && product.images.length > 0 && (
                        <img
                          src={product.images[0].url}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded-lg shadow-sm"
                        />
                      )}
                      <span className="font-semibold text-gray-900">{product.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-left">
                    <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{product.sku}</span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="font-bold text-gray-900">{product.inventory?.availableStock || 0}</span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="text-gray-600">{product.inventory?.reservedStock || 0}</span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="font-semibold text-gray-900">{product.inventory?.totalStock || 0}</span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <span className="text-gray-600">{product.inventory?.reorderLevel || 0}</span>
                  </td>
                  <td className="py-4 px-6 text-center">
                    {getStockStatusBadge(product)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {inventory.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-500">
              No inventory items found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;
