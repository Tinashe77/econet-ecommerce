import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import { createProduct, updateProduct, getProduct } from '../../services/admin';
import { getCategories } from '../../services/categories';
import { uploadMultipleImages } from '../../services/media';
import MediaLibraryModal from './MediaLibraryModal';

const ProductForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    shortDescription: '',
    price: '',
    salePrice: '',
    sku: '',
    category: '',
    subCategory: '',
    brand: '',
    stockQuantity: '',
    lowStockThreshold: 10,
    reorderLevel: 5,
    trackInventory: true,
    weight: '',
    weightUnit: 'kg',
    length: '',
    width: '',
    height: '',
    dimensionUnit: 'cm',
    tags: '',
    featured: false,
    isActive: true,
    taxable: true,
    taxRate: 15,
  });
  
  const [images, setImages] = useState([]);
  const [uploadedImageUrls, setUploadedImageUrls] = useState([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [existingImages, setExistingImages] = useState([]);
  const [selectedLibraryImages, setSelectedLibraryImages] = useState([]);
  const [isMediaLibraryOpen, setIsMediaLibraryOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [specifications, setSpecifications] = useState([{ key: '', value: '' }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (token) {
      fetchCategories();
      if (isEditMode) {
        fetchProduct();
      }
    }
  }, [id, isEditMode, token]);

  const fetchCategories = async () => {
    setCategoriesLoading(true);
    try {
      console.log('Fetching categories...');
      const response = await getCategories(token, { status: 'active' });
      console.log('Categories response:', response);

      // Handle API response format: { success: true, data: { categories: [...], pagination: {...} } }
      if (response.success && response.data) {
        const categoriesData = response.data.categories || response.data;
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      } else if (response.categories) {
        // Fallback format: { categories: [...] }
        setCategories(response.categories);
      } else if (Array.isArray(response)) {
        // Direct array response
        setCategories(response);
      } else {
        console.warn('Unexpected categories response format:', response);
        setCategories([]);
      }
    } catch (err) {
      console.error('Failed to fetch categories', err);
      setCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  };

  const fetchProduct = async () => {
    setLoading(true);
    try {
      console.log('Fetching product with ID:', id);

      // Use admin API to fetch product (requires token)
      const response = await getProduct(token, id);
      console.log('Product response:', response);

      // Handle different response formats
      let product = null;

      if (response.success === false) {
        // API returned an error
        throw new Error(response.message || 'Product not found');
      }

      // Admin API returns: { success: true, data: {...} }
      if (response.success && response.data) {
        // Standard API response
        product = response.data;
      } else if (response._id) {
        // Direct product object
        product = response;
      }

      console.log('Extracted product:', product);

      if (product && product._id) {
        const categoryValue = product.category?._id || product.category || '';
        console.log('Setting category value:', categoryValue);
        console.log('Product category field:', product.category);
        console.log('Available categories count:', categories.length);

        setFormData({
          name: product.name || '',
          description: product.description || '',
          shortDescription: product.shortDescription || '',
          price: product.pricing?.sellingPrice || '',
          salePrice: product.pricing?.costPrice || '',
          sku: product.sku || '',
          category: categoryValue,
          subCategory: product.subCategory || '',
          brand: product.brand || '',
          stockQuantity: product.inventory?.totalStock || product.inventory?.availableStock || '',
          lowStockThreshold: product.inventory?.lowStockThreshold || 10,
          reorderLevel: product.inventory?.reorderLevel || 5,
          trackInventory: product.inventory?.trackInventory !== undefined ? product.inventory.trackInventory : true,
          weight: typeof product.weight === 'object' ? product.weight.value : product.weight || '',
          weightUnit: product.weight?.unit || 'kg',
          length: product.dimensions?.length || '',
          width: product.dimensions?.width || '',
          height: product.dimensions?.height || '',
          dimensionUnit: product.dimensions?.unit || 'cm',
          tags: Array.isArray(product.tags) ? product.tags.join(', ') : '',
          featured: product.featured || false,
          isActive: product.status === 'active',
          taxable: product.tax?.taxable !== undefined ? product.tax.taxable : true,
          taxRate: product.tax?.taxRate || 15,
        });

        // Handle images - they come as array of objects with url property
        const imageUrls = product.images?.map(img => typeof img === 'string' ? img : img.url) || [];
        setExistingImages(imageUrls);

        // Convert specifications object to array
        if (product.specifications) {
          const specsArray = Object.entries(product.specifications).map(([key, value]) => ({
            key,
            value: value.toString(),
          }));
          setSpecifications(specsArray.length > 0 ? specsArray : [{ key: '', value: '' }]);
        }
      } else {
        console.error('Product not found in response. Response structure:', response);
        setError('Product not found. Please check if the product ID is correct.');
      }
    } catch (err) {
      console.error('Failed to fetch product:', err);
      setError('Failed to fetch product: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleImageChange = async (e) => {
    const files = [...e.target.files];
    if (files.length === 0) return;

    setImages(files);
    setUploadingImages(true);

    const uploadToast = toast.loading(`Uploading ${files.length} image${files.length > 1 ? 's' : ''}...`);

    try {
      const response = await uploadMultipleImages(token, files);

      console.log('====================================');
      console.log('IMAGE UPLOAD RESPONSE');
      console.log('====================================');
      console.log('Full response:', response);
      console.log('Response.success:', response.success);
      console.log('Response.data:', response.data);
      console.log('Response.data.uploads:', response.data?.uploads);
      console.log('====================================');

      if (response.success && response.data && response.data.uploads) {
        const urls = response.data.uploads.map(upload => upload.url);
        console.log('Extracted URLs:', urls);
        setUploadedImageUrls(prev => [...prev, ...urls]);
        toast.success(`Successfully uploaded ${files.length} image${files.length > 1 ? 's' : ''}`, { id: uploadToast });
        console.log('Images uploaded successfully:', urls);
      } else {
        toast.error('Failed to upload images: ' + (response.message || 'Unknown error'), { id: uploadToast });
        console.error('Upload failed:', response);
      }
    } catch (error) {
      toast.error('Failed to upload images: ' + error.message, { id: uploadToast });
      console.error('Upload error:', error);
    } finally {
      setUploadingImages(false);
      // Clear the file input
      e.target.value = '';
    }
  };

  const handleMediaLibrarySelect = (urls) => {
    setSelectedLibraryImages(prev => [...prev, ...urls]);
    setIsMediaLibraryOpen(false);
  };

  const removeUploadedImage = (urlToRemove) => {
    setUploadedImageUrls(prev => prev.filter(url => url !== urlToRemove));
  };

  const removeLibraryImage = (urlToRemove) => {
    setSelectedLibraryImages(prev => prev.filter(url => url !== urlToRemove));
  };

  const removeExistingImage = (urlToRemove) => {
    setExistingImages(prev => prev.filter(url => url !== urlToRemove));
  };

  const handleSpecificationChange = (index, field, value) => {
    const newSpecs = [...specifications];
    newSpecs[index][field] = value;
    setSpecifications(newSpecs);
  };

  const addSpecification = () => {
    setSpecifications([...specifications, { key: '', value: '' }]);
  };

  const removeSpecification = (index) => {
    setSpecifications(specifications.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Show loading toast
    const loadingToast = toast.loading(
      isEditMode ? 'Updating product...' : 'Creating product...'
    );

    try {
      let response;

      console.log('Submitting product...', { isEditMode, productId: id, hasNewImages: images.length > 0 });

      // Convert specifications array to object
      const specsObject = {};
      specifications.forEach(spec => {
        if (spec.key && spec.value) {
          specsObject[spec.key] = spec.value;
        }
      });

      // Send category as ID (backend likely expects ObjectId)
      console.log('Category ID being sent:', formData.category);

      // Format data according to API expectations
      const apiData = {
        sku: formData.sku,
        name: formData.name,
        description: formData.description,
        category: formData.category,
        specifications: specsObject,
        pricing: {
          costPrice: formData.salePrice ? parseFloat(formData.salePrice) : parseFloat(formData.price) || 0,
          sellingPrice: parseFloat(formData.price) || 0,
          currency: 'USD'
        },
        tax: {
          taxable: formData.taxable,
          taxClass: 'standard',
          taxRate: parseFloat(formData.taxRate) || 15
        },
        weight: parseFloat(formData.weight) || 0,
        status: formData.isActive ? 'active' : 'inactive'
      };

      // Add optional fields only if they have values
      if (formData.shortDescription && formData.shortDescription.trim()) {
        apiData.shortDescription = formData.shortDescription.trim();
      }

      if (formData.subCategory && formData.subCategory.trim()) {
        apiData.subCategory = formData.subCategory.trim();
      }

      if (formData.brand && formData.brand.trim()) {
        apiData.brand = formData.brand.trim();
      }

      console.log('Formatted API data:', apiData);

      // Combine all image URLs from different sources
      const allImageUrls = [
        ...uploadedImageUrls,           // Images uploaded via file input
        ...selectedLibraryImages,       // Images selected from media library
        ...(isEditMode ? existingImages : [])  // Existing images (only in edit mode)
      ];

      console.log('====================================');
      console.log('IMAGE SOURCES DEBUG');
      console.log('====================================');
      console.log('Uploaded Image URLs:', uploadedImageUrls);
      console.log('Library Images:', selectedLibraryImages);
      console.log('Existing Images:', existingImages);
      console.log('Combined URLs:', allImageUrls);
      console.log('====================================');

      // Convert URLs to proper image objects (matching API spec exactly)
      if (allImageUrls.length > 0) {
        const imageObjects = allImageUrls.map((url, index) => ({
          url,
          alt: `${formData.name} - Image ${index + 1}`,
          isPrimary: index === 0
        }));
        apiData.images = imageObjects;
        console.log('Image objects created:', imageObjects);
      }

      console.log('Using JSON payload with', allImageUrls.length, 'images');
      console.log('Sending JSON data:', JSON.stringify(apiData, null, 2));

      if (isEditMode) {
        console.log('Updating product with ID:', id);
        response = await updateProduct(token, id, apiData);
      } else {
        console.log('Creating new product');
        response = await createProduct(token, apiData);
      }

      console.log('====================================');
      console.log('PRODUCT API RESPONSE');
      console.log('====================================');
      console.log('Full Response:', JSON.stringify(response, null, 2));
      console.log('Response Success:', response.success);
      console.log('Response Message:', response.message);
      console.log('Response Data:', response.data);
      console.log('====================================');

      if (response.success !== false) {
        console.log('Product saved successfully, navigating to products page');
        toast.success(
          isEditMode
            ? `Product "${formData.name}" updated successfully!`
            : `Product "${formData.name}" created successfully!`,
          { id: loadingToast }
        );
        navigate('/dashboard/products');
      } else {
        const errorMsg = response.message || 'Failed to save product';
        console.error('====================================');
        console.error('PRODUCT SAVE FAILED');
        console.error('====================================');
        console.error('Error Message:', errorMsg);
        console.error('Full Response:', response);
        console.error('Response Keys:', Object.keys(response));
        if (response.errors) {
          console.error('Validation Errors:', response.errors);
        }
        if (response.details) {
          console.error('Error Details:', response.details);
        }
        console.error('====================================');
        setError(errorMsg);
        toast.error(errorMsg, { id: loadingToast });
      }
    } catch (err) {
      console.error('====================================');
      console.error('PRODUCT SUBMIT ERROR (CAUGHT)');
      console.error('====================================');
      console.error('Error Object:', err);
      console.error('Error Message:', err.message);
      console.error('Error Stack:', err.stack);
      console.error('Error Name:', err.name);
      console.error('====================================');
      const errorMsg = err.message || 'Failed to save product. Please check your input.';
      setError(errorMsg);
      toast.error(errorMsg, { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode && !formData.name) {
    return <div className="text-center py-12">Loading product...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-800">
          {isEditMode ? 'Edit Product' : 'Add New Product'}
        </h1>
        <button
          type="button"
          onClick={() => navigate('/dashboard/products')}
          className="text-gray-600 hover:text-gray-800 font-medium"
        >
          ← Back to Products
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - Left Column (2/3 width) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Product Details Card */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Product Details</h2>
            <div className="space-y-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">Product Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-medium mb-2">SKU *</label>
            <input
              type="text"
              name="sku"
              value={formData.sku}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-gray-700 font-medium mb-2">Short Description</label>
            <input
              type="text"
              name="shortDescription"
              value={formData.shortDescription}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              maxLength={200}
            />
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-gray-700 font-medium mb-2">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={5}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-medium mb-2">Price *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-medium mb-2">Sale Price</label>
            <input
              type="number"
              name="salePrice"
              value={formData.salePrice}
              onChange={handleChange}
              step="0.01"
              min="0"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-medium mb-2">Stock Quantity *</label>
            <input
              type="number"
              name="stockQuantity"
              value={formData.stockQuantity}
              onChange={handleChange}
              min="0"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Low Stock Threshold</label>
            <input
              type="number"
              name="lowStockThreshold"
              value={formData.lowStockThreshold}
              onChange={handleChange}
              min="0"
              placeholder="10"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-xs text-gray-500 mt-1">Alert when stock falls below this level</p>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Reorder Level</label>
            <input
              type="number"
              name="reorderLevel"
              value={formData.reorderLevel}
              onChange={handleChange}
              min="0"
              placeholder="5"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-xs text-gray-500 mt-1">Trigger reorder when stock reaches this level</p>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
              disabled={categoriesLoading}
            >
              <option value="">
                {categoriesLoading ? 'Loading categories...' : 'Select a category'}
              </option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {categoriesLoading && (
              <p className="text-sm text-gray-500 mt-1">Fetching categories from server...</p>
            )}
            {!categoriesLoading && categories.length === 0 && (
              <p className="text-sm text-amber-600 mt-1">No active categories found. Please create categories first.</p>
            )}
          </div>
          
          <div>
            <label className="block text-gray-700 font-medium mb-2">Weight (kg)</label>
            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              step="0.01"
              min="0"
              placeholder="0.168"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Length (cm)</label>
              <input
                type="number"
                name="length"
                value={formData.length}
                onChange={handleChange}
                step="0.01"
                min="0"
                placeholder="14.6"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Width (cm)</label>
              <input
                type="number"
                name="width"
                value={formData.width}
                onChange={handleChange}
                step="0.01"
                min="0"
                placeholder="7.06"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Height (cm)</label>
              <input
                type="number"
                name="height"
                value={formData.height}
                onChange={handleChange}
                step="0.01"
                min="0"
                placeholder="0.76"
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Brand *</label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              placeholder="e.g., Samsung, Apple"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Sub Category</label>
            <input
              type="text"
              name="subCategory"
              value={formData.subCategory}
              onChange={handleChange}
              placeholder="e.g., Smartphones"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Tags (comma-separated)</label>
            <input
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="nokia, smartphone, budget"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Featured and Active Toggles */}
          <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <input
                type="checkbox"
                id="featured"
                name="featured"
                checked={formData.featured}
                onChange={handleChange}
                className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
              />
              <div>
                <label htmlFor="featured" className="font-medium text-gray-700 cursor-pointer">
                  Featured Product
                </label>
                <p className="text-sm text-gray-500">Display this product in featured sections</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <input
                type="checkbox"
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
              />
              <div>
                <label htmlFor="isActive" className="font-medium text-gray-700 cursor-pointer">
                  Active Product
                </label>
                <p className="text-sm text-gray-500">Show this product on the website</p>
              </div>
            </div>
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-gray-700 font-medium mb-3">Product Images</label>

            {/* Existing Images */}
            {existingImages.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Current Images:</p>
                <div className="flex gap-2 flex-wrap">
                  {existingImages.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img src={img} alt="" className="w-20 h-20 object-cover rounded border border-gray-300" />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(img)}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Selected Library Images */}
            {selectedLibraryImages.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">From Media Library:</p>
                <div className="flex gap-2 flex-wrap">
                  {selectedLibraryImages.map((img, idx) => (
                    <div key={idx} className="relative group">
                      <img src={img} alt="" className="w-20 h-20 object-cover rounded border border-indigo-300" />
                      <button
                        type="button"
                        onClick={() => removeLibraryImage(img)}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Uploaded Images */}
            {uploadedImageUrls.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Uploaded Images:</p>
                <div className="flex gap-2 flex-wrap">
                  {uploadedImageUrls.map((url, idx) => (
                    <div key={idx} className="relative group">
                      <img
                        src={url}
                        alt=""
                        className="w-20 h-20 object-cover rounded border border-green-300"
                      />
                      <button
                        type="button"
                        onClick={() => removeUploadedImage(url)}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setIsMediaLibraryOpen(true)}
                className="btn-rounded flex items-center gap-2 bg-primary-700 text-white hover:bg-primary-800 shadow-md"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Choose from Media Library
              </button>

              <label className={`btn-rounded flex items-center gap-2 bg-white border-2 border-primary-700 text-primary-700 hover:bg-primary-50 shadow-md ${uploadingImages ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                {uploadingImages ? (
                  <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                )}
                {uploadingImages ? 'Uploading...' : 'Upload New Images'}
                <input
                  type="file"
                  name="images"
                  multiple
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={uploadingImages}
                />
              </label>
            </div>
            <p className="text-xs text-gray-500 mt-2">Max 10 images, 5MB each. Library images are already hosted.</p>
          </div>
          
          <div className="md:col-span-2">
            <label className="block text-gray-700 font-medium mb-2">Specifications</label>
            {specifications.map((spec, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Key (e.g., Brand)"
                  value={spec.key}
                  onChange={(e) => handleSpecificationChange(index, 'key', e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Value (e.g., Nokia)"
                  value={spec.value}
                  onChange={(e) => handleSpecificationChange(index, 'value', e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => removeSpecification(index)}
                  className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Remove
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addSpecification}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Add Specification
            </button>
          </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{error}</p>
            </div>
          )}
        </div>

        {/* Right Sidebar - Actions */}
        <div className="lg:col-span-1 space-y-6">
          {/* Publish Card */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 sticky top-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200">Publish</h2>

            <div className="space-y-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-rounded px-6 py-3 text-white bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg font-semibold"
              >
                {loading ? 'Saving...' : isEditMode ? 'Update Product' : 'Publish Product'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/dashboard/products')}
                className="w-full btn-rounded px-6 py-3 text-gray-700 bg-white border-2 border-gray-300 hover:bg-gray-50 font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Media Library Modal */}
      <MediaLibraryModal
        isOpen={isMediaLibraryOpen}
        onClose={() => setIsMediaLibraryOpen(false)}
        onSelect={handleMediaLibrarySelect}
        multiSelect={true}
      />
    </div>
  );
};

export default ProductForm;