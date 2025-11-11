// src/components/dashboard/PromotionForm.jsx
import { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import { createPromotion, updatePromotion, getPromotion } from '../../services/promotions';
import { getProducts } from '../../services/admin';
import { getCategories } from '../../services/categories';

const PromotionForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    type: 'percentage',
    discountValue: '',
    startDate: '',
    endDate: '',
    totalLimit: '',
    perUserLimit: '',
    minOrderAmount: '',
    maxDiscountAmount: '',
    applicableProducts: [],
    applicableCategories: [],
    isPublic: true,
    isFeatured: false,
    badge: '',
    bannerImage: '',
    status: 'active',
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    if (isEditMode) {
      fetchPromotion();
    }
  }, [id]);

  const fetchProducts = async () => {
    try {
      const response = await getProducts(token, { status: 'active' });
      if (response.success && response.data) {
        setProducts(response.data.products || []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await getCategories(token);
      if (Array.isArray(response)) {
        setCategories(response);
      } else if (response.data?.categories) {
        setCategories(response.data.categories);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchPromotion = async () => {
    try {
      setLoading(true);
      const response = await getPromotion(token, id);

      if (response.success && response.data && response.data.promotion) {
        const promo = response.data.promotion;

        // Extract discount value based on type
        let discountValue = '';
        if (promo.type === 'percentage' && promo.discount?.percentage) {
          discountValue = promo.discount.percentage;
        } else if (promo.type === 'fixed_amount' && promo.discount?.amount) {
          discountValue = promo.discount.amount;
        }

        setFormData({
          code: promo.code || '',
          name: promo.name || '',
          description: promo.description || '',
          type: promo.type || 'percentage',
          discountValue: discountValue,
          startDate: promo.validity?.startDate ? new Date(promo.validity.startDate).toISOString().slice(0, 16) : '',
          endDate: promo.validity?.endDate ? new Date(promo.validity.endDate).toISOString().slice(0, 16) : '',
          totalLimit: promo.usageLimit?.totalLimit || '',
          perUserLimit: promo.usageLimit?.perUserLimit || '',
          minOrderAmount: promo.conditions?.minOrderAmount || '',
          maxDiscountAmount: promo.conditions?.maxDiscountAmount || '',
          applicableProducts: promo.conditions?.applicableProducts?.map(p => typeof p === 'object' ? p._id : p) || [],
          applicableCategories: promo.conditions?.applicableCategories || [],
          isPublic: promo.display?.isPublic !== undefined ? promo.display.isPublic : true,
          isFeatured: promo.display?.isFeatured || false,
          badge: promo.display?.badge || '',
          bannerImage: promo.display?.bannerImage || '',
          status: promo.status || 'active',
        });
      }
    } catch (error) {
      toast.error('Failed to load promotion: ' + error.message);
      console.error('Error fetching promotion:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleMultiSelect = (e, field) => {
    const options = Array.from(e.target.selectedOptions, option => option.value);
    setFormData(prev => ({
      ...prev,
      [field]: options,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const loadingToast = toast.loading(isEditMode ? 'Updating promotion...' : 'Creating promotion...');

    try {
      // Build API payload according to specification
      const payload = {
        code: formData.code.trim(),
        name: formData.name.trim(),
        description: formData.description.trim(),
        type: formData.type,
        discount: {},
        validity: {
          startDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
          endDate: formData.endDate ? new Date(formData.endDate).toISOString() : null,
          timezone: 'Africa/Harare'
        },
        usageLimit: {},
        conditions: {},
        display: {
          isPublic: formData.isPublic,
          isFeatured: formData.isFeatured,
        },
        status: formData.status,
      };

      // Set discount based on type
      if (formData.type === 'percentage') {
        payload.discount.percentage = parseFloat(formData.discountValue);
        payload.discount.currency = 'USD';
      } else if (formData.type === 'fixed_amount') {
        payload.discount.amount = parseFloat(formData.discountValue);
        payload.discount.currency = 'USD';
      }

      // Add usage limits if provided
      if (formData.totalLimit) {
        payload.usageLimit.totalLimit = parseInt(formData.totalLimit);
      }
      if (formData.perUserLimit) {
        payload.usageLimit.perUserLimit = parseInt(formData.perUserLimit);
      }

      // Add conditions if provided
      if (formData.minOrderAmount) {
        payload.conditions.minOrderAmount = parseFloat(formData.minOrderAmount);
      }
      if (formData.maxDiscountAmount) {
        payload.conditions.maxDiscountAmount = parseFloat(formData.maxDiscountAmount);
      }
      if (formData.applicableCategories.length > 0) {
        payload.conditions.applicableCategories = formData.applicableCategories;
      }
      if (formData.applicableProducts.length > 0) {
        payload.conditions.applicableProducts = formData.applicableProducts;
      }

      // Add display options if provided
      if (formData.badge) {
        payload.display.badge = formData.badge.trim();
      }
      if (formData.bannerImage) {
        payload.display.bannerImage = formData.bannerImage.trim();
      }

      console.log('Submitting promotion payload:', payload);

      const response = isEditMode
        ? await updatePromotion(token, id, payload)
        : await createPromotion(token, payload);

      console.log('Promotion response:', response);

      if (response.success) {
        toast.success(
          isEditMode ? 'Promotion updated successfully!' : 'Promotion created successfully!',
          { id: loadingToast }
        );
        navigate('/dashboard/promotions');
      } else {
        toast.error(response.error || response.message || 'Failed to save promotion', { id: loadingToast });
      }
    } catch (error) {
      toast.error(error.message || 'Failed to save promotion', { id: loadingToast });
      console.error('Error saving promotion:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading promotion...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/dashboard/promotions')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Promotions
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditMode ? 'Edit Promotion' : 'Create Promotion'}
          </h1>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Promotion Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="code"
                  value={formData.code}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="e.g., BLACKFRIDAY2024"
                />
                <p className="mt-1 text-sm text-gray-500">Uppercase, no spaces recommended</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Promotion Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="e.g., Black Friday Sale 2024"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Describe the promotion..."
                />
              </div>
            </div>
          </div>

          {/* Discount Configuration */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Discount Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Discount Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="percentage">Percentage Discount</option>
                  <option value="fixed_amount">Fixed Amount Discount</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Discount Value <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="discountValue"
                  value={formData.discountValue}
                  onChange={handleChange}
                  required
                  min="0"
                  step={formData.type === 'percentage' ? '0.01' : '0.01'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder={formData.type === 'percentage' ? 'e.g., 25' : 'e.g., 10.00'}
                />
                <p className="mt-1 text-sm text-gray-500">
                  {formData.type === 'percentage' ? 'Enter percentage (1-100)' : 'Enter amount in USD'}
                </p>
              </div>
            </div>
          </div>

          {/* Validity Period */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Validity Period <span className="text-red-500">*</span></h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Date
                </label>
                <input
                  type="datetime-local"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Date
                </label>
                <input
                  type="datetime-local"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Usage Limits */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Usage Limits</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total Usage Limit
                </label>
                <input
                  type="number"
                  name="totalLimit"
                  value={formData.totalLimit}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Unlimited"
                />
                <p className="mt-1 text-sm text-gray-500">Leave empty for unlimited</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Usage Limit Per User
                </label>
                <input
                  type="number"
                  name="perUserLimit"
                  value={formData.perUserLimit}
                  onChange={handleChange}
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Unlimited"
                />
                <p className="mt-1 text-sm text-gray-500">Leave empty for unlimited</p>
              </div>
            </div>
          </div>

          {/* Conditions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Conditions (Optional)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Order Amount
                </label>
                <input
                  type="number"
                  name="minOrderAmount"
                  value={formData.minOrderAmount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="No minimum"
                />
                <p className="mt-1 text-sm text-gray-500">Amount in USD</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Maximum Discount Amount
                </label>
                <input
                  type="number"
                  name="maxDiscountAmount"
                  value={formData.maxDiscountAmount}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="No maximum"
                />
                <p className="mt-1 text-sm text-gray-500">Maximum discount cap in USD</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Applicable Products
                </label>
                <select
                  multiple
                  name="applicableProducts"
                  value={formData.applicableProducts}
                  onChange={(e) => handleMultiSelect(e, 'applicableProducts')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 h-40"
                >
                  {products.map((product) => (
                    <option key={product._id} value={product._id}>
                      {product.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-sm text-gray-500">Hold Ctrl/Cmd to select multiple. Leave empty for all products.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Applicable Categories
                </label>
                <select
                  multiple
                  name="applicableCategories"
                  value={formData.applicableCategories}
                  onChange={(e) => handleMultiSelect(e, 'applicableCategories')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 h-40"
                >
                  {categories.map((category) => (
                    <option key={category._id} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-sm text-gray-500">Hold Ctrl/Cmd to select multiple. Leave empty for all categories.</p>
              </div>
            </div>
          </div>

          {/* Display Settings */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Display Settings</h2>
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isPublic"
                  checked={formData.isPublic}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-700 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label className="ml-3 text-sm font-medium text-gray-700">
                  Make promotion public (visible to customers)
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-700 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label className="ml-3 text-sm font-medium text-gray-700">
                  Feature this promotion
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Badge Text
                </label>
                <input
                  type="text"
                  name="badge"
                  value={formData.badge}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="e.g., BLACK FRIDAY, NEW USER, EXTENDED"
                />
                <p className="mt-1 text-sm text-gray-500">Short text to display as a badge</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Banner Image URL
                </label>
                <input
                  type="url"
                  name="bannerImage"
                  value={formData.bannerImage}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="https://cdn.example.com/banner.jpg"
                />
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Status</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Promotion Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/dashboard/promotions')}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-gradient-to-r from-primary-700 to-primary-900 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Saving...' : isEditMode ? 'Update Promotion' : 'Create Promotion'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PromotionForm;
