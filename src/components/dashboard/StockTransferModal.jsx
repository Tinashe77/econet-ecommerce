import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { transferStock } from '../../services/inventory';

const StockTransferModal = ({ product, shops, onClose, onSuccess }) => {
  const { token } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    fromShopId: '',
    toShopId: '',
    quantity: '',
    reason: '',
    referenceNumber: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.fromShopId === formData.toShopId) {
      setError('Source and destination shops must be different');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const transferData = {
        productId: product._id,
        fromShopId: formData.fromShopId,
        toShopId: formData.toShopId,
        quantity: parseInt(formData.quantity),
        reason: formData.reason,
        referenceNumber: formData.referenceNumber,
      };

      console.log('Transferring stock:', transferData);
      const response = await transferStock(token, transferData);
      console.log('Transfer response:', response);

      if (response.success !== false) {
        alert('Stock transferred successfully!');
        onSuccess();
      } else {
        setError(response.message || 'Failed to transfer stock');
      }
    } catch (err) {
      console.error('Transfer error:', err);
      setError('Failed to transfer stock: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="glass-econet rounded-3xl shadow-2xl w-full max-w-md p-8 border-2 border-white">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-primary-800">Transfer Stock</h2>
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
            Available Stock: <span className="font-bold text-primary-700">{product.inventory?.availableStock || 0}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5">
            <div>
              <label className="block text-gray-700 font-semibold mb-2 uppercase tracking-wide text-sm">
                From Shop *
              </label>
              <select
                name="fromShopId"
                value={formData.fromShopId}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                required
              >
                <option value="">Select source shop</option>
                {shops.map((shop) => (
                  <option key={shop._id} value={shop._id}>
                    {shop.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-center">
              <div className="bg-primary-100 p-3 rounded-full shadow-md">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2 uppercase tracking-wide text-sm">
                To Shop *
              </label>
              <select
                name="toShopId"
                value={formData.toShopId}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                required
              >
                <option value="">Select destination shop</option>
                {shops.map((shop) => (
                  <option key={shop._id} value={shop._id}>
                    {shop.name}
                  </option>
                ))}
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
                max={product.inventory?.availableStock || 0}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                required
              />
              <p className="text-sm text-gray-600 mt-2">
                Maximum available: <span className="font-semibold">{product.inventory?.availableStock || 0}</span> units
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
                placeholder="e.g., Stock rebalancing, Fulfilling order, Regional demand"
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
                placeholder="e.g., TRF-12345"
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
              {loading ? 'Transferring...' : 'Transfer Stock'}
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

export default StockTransferModal;
