import { useState, useEffect } from 'react';

const ProductDetailModal = ({ product, isOpen, onClose }) => {
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    setActiveImage(0);
  }, [product]);

  if (!isOpen || !product) return null;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: product.pricing?.currency || 'USD',
    }).format(amount);
  };

  const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0];
  const imageUrl = typeof primaryImage === 'string' ? primaryImage : primaryImage?.url;

  // Extract key specifications for display
  const displaySpec = product.specifications?.Display || product.specifications?.Screen || '';
  const storageSpec = product.specifications?.Storage || product.specifications?.Capacity || '';
  const cameraSpec = product.specifications?.Camera || product.specifications?.['Camera Resolution'] || '';
  const chipSpec = product.specifications?.Processor || product.specifications?.Chip || product.specifications?.CPU || '';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" onClick={onClose}>
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div className="fixed inset-0 transition-opacity bg-gray-900 bg-opacity-75" aria-hidden="true"></div>

        {/* Center modal */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        {/* Modal panel */}
        <div
          className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="p-8">
            {/* Header */}
            <div className="text-center mb-6">
              <h2 className="text-4xl font-bold text-gray-900 mb-2">
                {product.name}
              </h2>
              {product.shortDescription && (
                <p className="text-lg text-gray-600">
                  {product.shortDescription}
                </p>
              )}
            </div>

            {/* Product Image */}
            <div className="bg-gray-50 rounded-2xl p-8 mb-6 border border-gray-200">
              <div className="relative">
                <img
                  src={imageUrl || '/placeholder-product.png'}
                  alt={product.name}
                  className="w-full h-64 object-contain rounded-lg"
                  onError={(e) => {
                    e.target.src = '/placeholder-product.png';
                  }}
                />

                {/* Image thumbnails if multiple images */}
                {product.images?.length > 1 && (
                  <div className="flex justify-center gap-2 mt-4">
                    {product.images.slice(0, 5).map((img, idx) => {
                      const thumbUrl = typeof img === 'string' ? img : img.url;
                      return (
                        <button
                          key={idx}
                          onClick={() => setActiveImage(idx)}
                          className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                            activeImage === idx ? 'border-primary-600 scale-110' : 'border-gray-300'
                          }`}
                        >
                          <img
                            src={thumbUrl}
                            alt={`${product.name} ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Price Section */}
            <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-2xl p-6 mb-6 text-center border border-primary-200">
              <div className="text-4xl font-bold text-primary-800 mb-2">
                {formatCurrency(product.pricing?.sellingPrice || 0)}
              </div>
              {product.pricing?.costPrice && product.pricing.costPrice < product.pricing.sellingPrice && (
                <div className="text-sm text-gray-600">
                  Was: <span className="line-through">{formatCurrency(product.pricing.costPrice)}</span>
                </div>
              )}
              <div className="text-gray-700 mt-2">
                <span className="inline-block px-3 py-1 bg-white border border-primary-200 rounded-full text-sm font-medium">
                  {product.inventory?.availableStock || 0} in stock
                </span>
              </div>
            </div>

            {/* Specifications Grid */}
            {(displaySpec || storageSpec || cameraSpec || chipSpec) && (
              <div className="grid grid-cols-2 gap-4 mb-6">
                {displaySpec && (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
                    <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">Display</div>
                    <div className="text-lg font-bold text-gray-900">{displaySpec}</div>
                  </div>
                )}
                {storageSpec && (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
                    <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">Storage</div>
                    <div className="text-lg font-bold text-gray-900">{storageSpec}</div>
                  </div>
                )}
                {cameraSpec && (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
                    <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">Camera</div>
                    <div className="text-lg font-bold text-gray-900">{cameraSpec}</div>
                  </div>
                )}
                {chipSpec && (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
                    <div className="text-xs uppercase tracking-wider text-gray-500 mb-1">Chip</div>
                    <div className="text-lg font-bold text-gray-900">{chipSpec}</div>
                  </div>
                )}
              </div>
            )}

            {/* Promotion/Features Section */}
            {product.description && (
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                <h3 className="text-xl font-bold text-primary-700 mb-3">Product Details</h3>
                <div className="text-gray-700 text-sm leading-relaxed">
                  {product.description}
                </div>

                {/* Additional Specs */}
                {product.specifications && Object.keys(product.specifications).length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h4 className="font-semibold text-gray-800 mb-2">Specifications:</h4>
                    <ul className="space-y-1">
                      {Object.entries(product.specifications).slice(0, 6).map(([key, value]) => (
                        <li key={key} className="flex items-start text-sm">
                          <span className="text-primary-600 mr-2">•</span>
                          <span className="text-gray-600">
                            <strong>{key}:</strong> {value}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium border border-primary-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Product Meta Info */}
            <div className="mt-6 flex items-center justify-between text-xs text-gray-600">
              <span className="font-medium">SKU: {product.sku}</span>
              {product.featured && (
                <span className="px-2 py-1 bg-yellow-100 text-yellow-700 border border-yellow-300 rounded-full font-medium">
                  ⭐ Featured
                </span>
              )}
              <span className={`px-2 py-1 rounded-full font-medium ${
                product.status === 'active'
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : 'bg-gray-200 text-gray-700 border border-gray-300'
              }`}>
                {product.status === 'active' ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;
