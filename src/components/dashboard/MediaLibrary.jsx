// src/components/dashboard/MediaLibrary.jsx
import { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { uploadMultipleImages, getImages, deleteImage } from '../../services/media';

const MediaLibrary = () => {
  const { token } = useContext(AuthContext);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getImages(token, { limit: 100 });

      if (response.success && response.data) {
        // Response format: { success: true, data: { images: [...], next_cursor, total } }
        const imagesList = response.data.images || [];
        setImages(imagesList);
        console.log(`Loaded ${imagesList.length} images from Cloudinary`);
      } else if (response.requiresBackend) {
        // Local backend not running
        setError(response.message || 'Local backend not running. Start it with: cd local-backend && npm start');
        setImages([]);
      } else {
        setError(response.message || 'Failed to load images');
        setImages([]);
      }
    } catch (error) {
      console.error('Error fetching images:', error);
      setError('Failed to load images: ' + error.message);
      setImages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      handleUpload(files);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = Array.from(e.dataTransfer.files).filter(file =>
      file.type.startsWith('image/')
    );

    if (files.length > 0) {
      handleUpload(files);
    }
  };

  const handleUpload = async (files) => {
    try {
      setUploading(true);
      setError('');

      const response = await uploadMultipleImages(token, files);

      if (response.success && response.data && response.data.uploads) {
        // Add uploaded images to local state (since listing endpoint isn't implemented)
        const newImages = response.data.uploads.map(upload => ({
          _id: upload.publicId,
          publicId: upload.publicId,
          url: upload.url,
          name: upload.originalFilename || 'Image',
          size: upload.bytes,
          format: upload.format,
          width: upload.width,
          height: upload.height,
          createdAt: upload.createdAt,
        }));

        setImages(prev => [...newImages, ...prev]);
        alert(`Successfully uploaded ${files.length} image${files.length > 1 ? 's' : ''}!`);
      } else {
        setError(response.message || 'Failed to upload images');
      }
    } catch (error) {
      setError('Failed to upload images: ' + error.message);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCopyUrl = (url) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(''), 2000);
  };

  const handleSelectImage = (publicId) => {
    setSelectedImages(prev => {
      if (prev.includes(publicId)) {
        return prev.filter(id => id !== publicId);
      } else {
        return [...prev, publicId];
      }
    });
  };

  const handleDeleteSelected = async () => {
    if (selectedImages.length === 0) {
      alert('Please select images to delete');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedImages.length} image${selectedImages.length > 1 ? 's' : ''}?`)) {
      return;
    }

    let successCount = 0;
    let failCount = 0;

    for (const publicId of selectedImages) {
      try {
        const response = await deleteImage(token, publicId);
        if (response.success) {
          successCount++;
          // Remove from local state
          setImages(prev => prev.filter(img => img.publicId !== publicId));
        } else {
          failCount++;
        }
      } catch (error) {
        failCount++;
      }
    }

    alert(`Deleted ${successCount} image${successCount > 1 ? 's' : ''}${failCount > 0 ? `, ${failCount} failed` : ''}`);
    setSelectedImages([]);
  };

  const filteredImages = images.filter(image => {
    if (!searchTerm) return true;
    return image.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
           image.url?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Media Library</h1>
          <p className="mt-2 text-gray-600">Upload and manage your product images</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Upload Area */}
        <div className="mb-8 gradient-border-subtle rounded-xl p-8 bg-white">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            id="file-upload"
          />

          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              dragActive
                ? 'border-primary-700 bg-primary-50'
                : 'border-gray-300 hover:border-primary-500'
            }`}
          >
            {uploading ? (
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mb-4"></div>
                <p className="text-gray-600">Uploading images...</p>
              </div>
            ) : (
              <>
                <svg
                  className="mx-auto h-12 w-12 text-gray-400 mb-4"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <p className="text-lg text-gray-700 mb-2">
                  <label htmlFor="file-upload" className="cursor-pointer text-primary-700 hover:text-primary-900 font-medium">
                    Click to upload
                  </label>
                  {' '}or drag and drop
                </p>
                <p className="text-sm text-gray-500">PNG, JPG, GIF up to 10MB</p>
              </>
            )}
          </div>
        </div>

        {/* Search and Actions */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="w-full sm:w-auto flex-1">
            <input
              type="text"
              placeholder="Search images..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          {selectedImages.length > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">
                {selectedImages.length} selected
              </span>
              <button
                onClick={() => setSelectedImages([])}
                className="text-sm text-gray-600 hover:text-gray-900 underline"
              >
                Clear
              </button>
              <button
                onClick={handleDeleteSelected}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete Selected
              </button>
            </div>
          )}
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <p className="text-gray-600">No images found</p>
            <p className="text-sm text-gray-500 mt-2">Upload images to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredImages.map((image) => (
              <div
                key={image.publicId || image._id || image.url}
                className={`gradient-border-subtle rounded-xl overflow-hidden bg-white group relative ${
                  selectedImages.includes(image.publicId || image._id) ? 'ring-2 ring-primary-700' : ''
                }`}
              >
                {/* Checkbox */}
                <div className="absolute top-2 left-2 z-10">
                  <input
                    type="checkbox"
                    checked={selectedImages.includes(image.publicId || image._id)}
                    onChange={() => handleSelectImage(image.publicId || image._id)}
                    className="h-5 w-5 rounded border-gray-300 text-primary-700 focus:ring-primary-500"
                  />
                </div>

                {/* Image */}
                <div className="aspect-square overflow-hidden bg-gray-100">
                  <img
                    src={image.url}
                    alt={image.name || 'Image'}
                    className="w-full h-full object-cover transition-transform group-hover:scale-110"
                  />
                </div>

                {/* Actions Overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={() => handleCopyUrl(image.url)}
                    className="p-2 bg-white rounded-lg hover:bg-gray-100 transition-colors"
                    title="Copy URL"
                  >
                    {copiedUrl === image.url ? (
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    )}
                  </button>
                  <a
                    href={image.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-white rounded-lg hover:bg-gray-100 transition-colors"
                    title="View Full Size"
                  >
                    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </a>
                </div>

                {/* Image Info */}
                <div className="p-2">
                  <p className="text-xs text-gray-600 truncate" title={image.name || image.url}>
                    {image.name || 'Image'}
                  </p>
                  {image.size && (
                    <p className="text-xs text-gray-400">
                      {(image.size / 1024).toFixed(1)} KB
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Image Count */}
        {!loading && filteredImages.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-600">
            Showing {filteredImages.length} of {images.length} images
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaLibrary;
