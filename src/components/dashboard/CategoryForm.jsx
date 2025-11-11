import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import { createCategory, getCategoryById, updateCategory, getCategories } from '../../services/categories';

const CategoryForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parent: '',
    sortOrder: 0,
    status: 'active',
    featured: false,
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCategories();
    if (isEditMode) {
      fetchCategory();
    }
  }, [id, isEditMode]);

  const fetchCategories = async () => {
    try {
      const response = await getCategories(token, {});
      let categoriesData = [];

      if (response.success && response.data) {
        categoriesData = response.data.categories || response.data;
      } else if (response.categories) {
        categoriesData = response.categories;
      }

      // Filter out the current category when editing (can't be its own parent)
      const filtered = isEditMode
        ? categoriesData.filter(cat => cat._id !== id)
        : categoriesData;
      setCategories(filtered);
    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };

  const fetchCategory = async () => {
    setLoading(true);
    try {
      const response = await getCategoryById(token, id);
      const category = response.success && response.data ? response.data : response;

      if (category._id) {
        setFormData({
          name: category.name || '',
          description: category.description || '',
          parent: category.parent?._id || '',
          sortOrder: category.sortOrder || 0,
          status: category.status || 'active',
          featured: category.featured || false,
        });
      }
    } catch (err) {
      setError('Failed to fetch category data.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Show loading toast
    const loadingToast = toast.loading(
      isEditMode ? 'Updating category...' : 'Creating category...'
    );

    try {
      // Build JSON payload according to API spec
      const categoryData = {
        name: formData.name,
        description: formData.description || '',
        status: formData.status,
        sortOrder: formData.sortOrder,
        featured: formData.featured,
        parent: formData.parent || null,
      };

      let response;
      if (isEditMode) {
        response = await updateCategory(token, id, categoryData);
      } else {
        response = await createCategory(token, categoryData);
      }

      if (response.success !== false) {
        toast.success(
          isEditMode
            ? `Category "${formData.name}" updated successfully!`
            : `Category "${formData.name}" created successfully!`,
          { id: loadingToast }
        );
        navigate('/dashboard/categories');
      } else {
        const errorMsg = response.message || 'Failed to save category';
        setError(errorMsg);
        toast.error(errorMsg, { id: loadingToast });
      }
    } catch (err) {
      const errorMsg = err.message || 'Failed to save category. Please check your input.';
      setError(errorMsg);
      toast.error(errorMsg, { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode && !formData.name) {
    return <div className="text-center py-12">Loading category...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-6">
        {isEditMode ? 'Edit Category' : 'Create Category'}
      </h1>
      
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md max-w-2xl">
        <div className="space-y-6">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Category Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Electronics"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Brief description of this category"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Parent Category
            </label>
            <select
              name="parent"
              value={formData.parent}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">None (Top Level)</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
            <p className="text-sm text-gray-500 mt-1">
              Select a parent category to create a subcategory
            </p>
          </div>
          
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Sort Order
            </label>
            <input
              type="number"
              name="sortOrder"
              value={formData.sortOrder}
              onChange={handleChange}
              min="0"
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Lower numbers appear first
            </p>
          </div>
          
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Status *
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
              required
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <p className="text-sm text-gray-500 mt-1">
              Inactive categories won't be visible to customers
            </p>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              name="featured"
              checked={formData.featured}
              onChange={handleChange}
              className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
            />
            <label className="ml-2 text-gray-700 font-medium">
              Featured Category
            </label>
            <p className="ml-3 text-sm text-gray-500">
              Featured categories appear prominently on the homepage
            </p>
          </div>
        </div>
        
        {error && (
          <div className="mt-6 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{error}</p>
          </div>
        )}
        
        <div className="mt-6 flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : isEditMode ? 'Update Category' : 'Create Category'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard/categories')}
            className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default CategoryForm;