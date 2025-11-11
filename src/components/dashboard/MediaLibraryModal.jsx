import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getImages } from '../../services/media';

const MediaLibraryModal = ({ isOpen, onClose, onSelect, multiSelect = false }) => {
  const { token } = useContext(AuthContext);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedImages, setSelectedImages] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchImages();
    }
  }, [isOpen]);

  const fetchImages = async (cursor = null) => {
    setLoading(true);
    setError(null);

    try {
      const params = { limit: 30 };
      if (cursor) {
        params.next_cursor = cursor;
      }

      const response = await getImages(token, params);

      if (response.success && response.data) {
        const newImages = response.data.images || [];
        setImages(prev => cursor ? [...prev, ...newImages] : newImages);
        setNextCursor(response.data.next_cursor || null);
      } else if (response.requiresBackend) {
        setError('Local backend not running. Please start it to browse media library.');
      } else {
        setError(response.message || 'Failed to load images');
      }
    } catch (err) {
      setError('Failed to load images: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageClick = (image) => {
    if (!multiSelect) {
      onSelect([image.url]);
      onClose();
      return;
    }

    setSelectedImages(prev => {
      const isSelected = prev.some(img => img.url === image.url);
      if (isSelected) {
        return prev.filter(img => img.url !== image.url);
      } else {
        return [...prev, image];
      }
    });
  };

  const handleConfirmSelection = () => {
    const urls = selectedImages.map(img => img.url);
    onSelect(urls);
    setSelectedImages([]);
    onClose();
  };

  const handleClose = () => {
    setSelectedImages([]);
    onClose();
  };

  const filteredImages = searchTerm
    ? images.filter(img =>
        img.public_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        img.url?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : images;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" onClick={handleClose}>
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div className="fixed inset-0 transition-opacity bg-gray-900 bg-opacity-75" aria-hidden="true"></div>

        {/* Center modal */}
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        {/* Modal panel */}
        <div
          className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-6xl sm:w-full"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-white px-6 py-5">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Media Library</h3>
                <p className="text-sm text-gray-500 mt-1">
                  {multiSelect ? 'Select multiple images' : 'Select an image'}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
              >
                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Search bar */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Search images..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Error message */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start">
                  <svg className="w-5 h-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm text-red-800">{error}</p>
                    {error.includes('backend not running') && (
                      <div className="mt-2 text-xs text-red-700">
                        <p className="font-medium mb-1">To start the local backend:</p>
                        <code className="block bg-red-100 p-2 rounded">
                          cd local-backend && npm install && npm start
                        </code>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Selection count */}
            {multiSelect && selectedImages.length > 0 && (
              <div className="mb-4 px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-lg">
                <p className="text-sm text-indigo-800">
                  <strong>{selectedImages.length}</strong> image{selectedImages.length !== 1 ? 's' : ''} selected
                </p>
              </div>
            )}

            {/* Images grid */}
            <div className="max-h-96 overflow-y-auto">
              {loading && images.length === 0 ? (
                <div className="flex items-center justify-center py-12">
                  <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
              ) : filteredImages.length === 0 ? (
                <div className="text-center py-12">
                  <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p className="text-gray-500">No images found</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-4">
                  {filteredImages.map((image, index) => {
                    const isSelected = selectedImages.some(img => img.url === image.url);
                    return (
                      <button
                        key={image.public_id || index}
                        onClick={() => handleImageClick(image)}
                        className={`relative group aspect-square rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                          isSelected
                            ? 'border-indigo-600 ring-2 ring-indigo-500 ring-opacity-50'
                            : 'border-gray-200 hover:border-indigo-400'
                        }`}
                      >
                        <img
                          src={image.url}
                          alt={image.public_id || 'Image'}
                          className="w-full h-full object-cover"
                        />
                        {/* Overlay on hover */}
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                          <svg
                            className={`w-8 h-8 text-white transform transition-all ${
                              isSelected ? 'scale-100 opacity-100' : 'scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100'
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                        {isSelected && (
                          <div className="absolute top-2 right-2 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Load more button */}
              {nextCursor && !loading && (
                <div className="text-center mt-4">
                  <button
                    onClick={() => fetchImages(nextCursor)}
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Load More
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-6 py-4 flex justify-between items-center">
            <button
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>

            {multiSelect && (
              <button
                onClick={handleConfirmSelection}
                disabled={selectedImages.length === 0}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                Select {selectedImages.length > 0 && `(${selectedImages.length})`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaLibraryModal;
