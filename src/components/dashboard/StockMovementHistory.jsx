import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getStockMovements } from '../../services/inventory';
import { getProductById } from '../../services/products';

const StockMovementHistory = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  const [product, setProduct] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    shopId: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchProduct();
    fetchMovements();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      const response = await getProductById(productId);
      if (response.success !== false) {
        const productData = response.data?.product || response.product || response;
        setProduct(productData);
      }
    } catch (err) {
      console.error('Failed to fetch product:', err);
    }
  };

  const fetchMovements = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {};

      if (filters.shopId) {
        params.shopId = filters.shopId;
      }

      if (filters.startDate) {
        params.startDate = filters.startDate;
      }

      if (filters.endDate) {
        params.endDate = filters.endDate;
      }

      console.log('Fetching stock movements for product:', productId, 'with params:', params);
      const response = await getStockMovements(token, productId, params);
      console.log('Movements response:', response);

      if (response.success !== false) {
        if (response.movements) {
          setMovements(response.movements);
        } else if (response.data?.movements) {
          setMovements(response.data.movements);
        } else if (Array.isArray(response.data)) {
          setMovements(response.data);
        } else {
          setMovements([]);
        }
      } else {
        setError(response.message || 'Failed to fetch stock movements');
      }
    } catch (err) {
      console.error('Fetch movements error:', err);
      setError('Failed to fetch stock movements: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = () => {
    fetchMovements();
  };

  const handleResetFilters = () => {
    setFilters({
      shopId: '',
      startDate: '',
      endDate: '',
    });
    setTimeout(() => fetchMovements(), 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getMovementTypeBadge = (type) => {
    switch (type) {
      case 'add':
        return <span className="px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">Added</span>;
      case 'remove':
        return <span className="px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">Removed</span>;
      case 'set':
        return <span className="px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">Set</span>;
      case 'transfer':
        return <span className="px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">Transfer</span>;
      default:
        return <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">{type}</span>;
    }
  };

  if (loading && movements.length === 0) {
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
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/dashboard/inventory')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Stock Movement History</h1>
          {product && (
            <p className="text-gray-600 mt-1">
              {product.name} ({product.sku})
            </p>
          )}
        </div>
      </div>

      {/* Product Info Card */}
      {product && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center gap-4">
            {product.images && product.images.length > 0 && (
              <img
                src={product.images[0].url}
                alt={product.name}
                className="w-20 h-20 object-cover rounded"
              />
            )}
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-800">{product.name}</h2>
              <p className="text-gray-600">SKU: {product.sku}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Current Stock</p>
              <p className="text-2xl font-bold text-indigo-600">
                {product.inventory?.availableStock || 0}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-end gap-2 md:col-span-2">
            <button
              onClick={handleApplyFilters}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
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

      {/* Movements Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr className="table-header-gradient uppercase text-sm leading-normal">
                <th className="py-4 px-6 text-left font-semibold">Date</th>
                <th className="py-4 px-6 text-left font-semibold">Type</th>
                <th className="py-4 px-6 text-center font-semibold">Quantity</th>
                <th className="py-4 px-6 text-left font-semibold">Shop</th>
                <th className="py-4 px-6 text-left font-semibold">Reason</th>
                <th className="py-4 px-6 text-left font-semibold">Reference</th>
                <th className="py-4 px-6 text-left font-semibold">User</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm font-light">
              {movements.map((movement, index) => (
                <tr key={movement._id || index} className="border-b border-gray-200 hover:bg-gray-100">
                  <td className="py-3 px-6 text-left whitespace-nowrap">
                    {formatDate(movement.createdAt || movement.date)}
                  </td>
                  <td className="py-3 px-6 text-left">
                    {getMovementTypeBadge(movement.type)}
                  </td>
                  <td className="py-3 px-6 text-center">
                    <span className={`font-semibold ${
                      movement.type === 'add' ? 'text-green-600' :
                      movement.type === 'remove' ? 'text-red-600' :
                      'text-blue-600'
                    }`}>
                      {movement.type === 'add' ? '+' : movement.type === 'remove' ? '-' : ''}
                      {movement.quantity}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-left">
                    {movement.shop?.name || movement.fromShop?.name || 'N/A'}
                    {movement.toShop && (
                      <span className="text-gray-500"> � {movement.toShop.name}</span>
                    )}
                  </td>
                  <td className="py-3 px-6 text-left">
                    {movement.reason || 'N/A'}
                  </td>
                  <td className="py-3 px-6 text-left">
                    {movement.referenceNumber ? (
                      <span className="font-mono text-xs">{movement.referenceNumber}</span>
                    ) : (
                      <span className="text-gray-400">N/A</span>
                    )}
                  </td>
                  <td className="py-3 px-6 text-left">
                    {movement.user?.name || movement.user?.email || 'System'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {movements.length === 0 && !loading && (
            <div className="text-center py-12 text-gray-500">
              No stock movements found for this product.
            </div>
          )}
        </div>
      </div>

      {movements.length > 0 && (
        <div className="mt-4 text-gray-600">
          Total movements: {movements.length}
        </div>
      )}
    </div>
  );
};

export default StockMovementHistory;
