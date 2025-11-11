import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { adjustStock } from '../../services/inventory';

const StockAdjustmentModal = ({ product, shops, onClose, onSuccess }) => {
  const { token } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    shopId: '',
    quantity: '',
    type: 'add',
    reason: '',
    referenceNumber: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const adjustmentData = {
        shopId: formData.shopId,
        quantity: parseInt(formData.quantity),
        type: formData.type,
        reason: formData.reason,
        referenceNumber: formData.referenceNumber,
      };

      console.log('Adjusting stock:', { productId: product._id, data: adjustmentData });
      const response = await adjustStock(token, product._id, adjustmentData);
      console.log('Adjustment response:', response);

      if (response.success !== false) {
        alert('Stock adjusted successfully!');
        onSuccess();
      } else {
        setError(response.message || 'Failed to adjust stock');
      }
    } catch (err) {
      console.error('Adjustment error:', err);
      setError('Failed to adjust stock: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="glass-econet rounded-3xl shadow-2xl w-full max-w-md p-8 border-2 border-white">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-primary-800">Adjust Stock</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mb-6 p-4 bg-white bg-opacity-70 rounded-2xl border border-primary-200">
          <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Product</p>
          <p className="font-bold text-gray-900 text-lg">{product.name}</p>
          <p className="text-xs text-gray-500 mt-1">SKU: {product.sku}</p>
          <p className="text-sm text-gray-700 mt-3">
            Current Stock: <span className="font-bold text-primary-700">{product.inventory?.availableStock || 0}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5">
            <div>
              <label className="block text-gray-700 font-semibold mb-2 uppercase tracking-wide text-sm">
                Shop *
              </label>
              <select
                name="shopId"
                value={formData.shopId}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                required
              >
                <option value="">Select a shop</option>
                {shops.map((shop) => (
                  <option key={shop._id} value={shop._id}>
                    {shop.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2 uppercase tracking-wide text-sm">
                Adjustment Type *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                required
              >
                <option value="add">Add Stock</option>
                <option value="remove">Remove Stock</option>
                <option value="set">Set to Specific Quantity</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2 uppercase tracking-wide text-sm">
                Quantity *
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="1"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                required
              />
              <p className="text-sm text-gray-600 mt-2">
                {formData.type === 'set'
                  ? 'Stock will be set to this amount'
                  : formData.type === 'add'
                  ? 'Stock will be increased by this amount'
                  : 'Stock will be decreased by this amount'}
              </p>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2 uppercase tracking-wide text-sm">
                Reason *
              </label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleChange}
                rows={3}
                placeholder="e.g., New stock received, Damaged items, Stock count correction"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2 uppercase tracking-wide text-sm">
                Reference Number
              </label>
              <input
                type="text"
                name="referenceNumber"
                value={formData.referenceNumber}
                onChange={handleChange}
                placeholder="e.g., PO-12345, INV-789"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
              />
            </div>
          </div>

          {error && (
            <div className="mt-5 p-4 bg-red-50 border-2 border-red-200 rounded-2xl">
              <p className="text-red-700 text-sm font-semibold">{error}</p>
            </div>
          )}

          <div className="mt-8 flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="btn-rounded flex-1 text-white bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
            >
              {loading ? 'Adjusting...' : 'Adjust Stock'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-rounded px-6 text-gray-700 bg-gray-200 hover:bg-gray-300 shadow-md"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StockAdjustmentModal;
