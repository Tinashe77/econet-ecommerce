import { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthContext } from '../../context/AuthContext';
import { getCategories, deleteCategory, getCategoryTree } from '../../services/categories';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [treeView, setTreeView] = useState([]);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'tree'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useContext(AuthContext);
  const [showFilters, setShowFilters] = useState(false);

  // Pagination states
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
    limit: 20,
  });

  // Bulk select states
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  // Filter states
  const [filters, setFilters] = useState({
    search: '',
    activeOnly: '',
  });

  useEffect(() => {
    if (viewMode === 'list') {
      fetchCategories();
    }
  }, [pagination.currentPage]);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        page: pagination.currentPage,
        limit: pagination.limit,
      };

      if (filters.search) {
        params.search = filters.search;
      }

      if (filters.activeOnly) {
        params.status = filters.activeOnly === 'true' ? 'active' : undefined;
      }

      const response = await getCategories(token, params);

      if (response.success && response.data) {
        const categoriesData = response.data.categories || response.data;
        const paginationData = response.data.pagination || response.pagination || {};

        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
        setPagination({
          currentPage: paginationData.page || 1,
          totalPages: paginationData.pages || 1,
          total: paginationData.total || (Array.isArray(categoriesData) ? categoriesData.length : 0),
          limit: paginationData.limit || 20,
        });
      } else if (response.categories) {
        setCategories(response.categories);
      } else {
        setError('Failed to fetch categories');
      }
    } catch (err) {
      setError('Failed to fetch categories: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTreeView = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await getCategoryTree();
      
      if (response.tree || response.categories) {
        setTreeView(response.tree || response.categories || []);
      } else {
        setError('Failed to fetch category tree');
      }
    } catch (err) {
      setError('Failed to fetch category tree: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
    if (mode === 'tree') {
      fetchTreeView();
    } else {
      fetchCategories();
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This will also affect products in this category.`)) {
      const loadingToast = toast.loading(`Deleting category "${name}"...`);

      try {
        const response = await deleteCategory(token, id);

        if (response.success !== false) {
          toast.success(`Category "${name}" deleted successfully!`, { id: loadingToast });
          if (viewMode === 'tree') {
            fetchTreeView();
          } else {
            fetchCategories();
          }
        } else {
          toast.error('Failed to delete category: ' + response.message, { id: loadingToast });
        }
      } catch (error) {
        toast.error('Failed to delete category: ' + error.message, { id: loadingToast });
      }
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCategories();
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      activeOnly: '',
    });
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    setTimeout(() => fetchCategories(), 0);
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, currentPage: newPage }));
    setSelectedCategories([]);
    setSelectAll(false);
  };

  const handleSelectAll = (e) => {
    setSelectAll(e.target.checked);
    if (e.target.checked) {
      setSelectedCategories(categories.map(cat => cat._id));
    } else {
      setSelectedCategories([]);
    }
  };

  const handleSelectCategory = (categoryId) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      } else {
        return [...prev, categoryId];
      }
    });
  };

  const handleBulkDelete = async () => {
    if (selectedCategories.length === 0) {
      toast.error('Please select categories to delete');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${selectedCategories.length} selected categories?`)) {
      return;
    }

    const loadingToast = toast.loading(`Deleting ${selectedCategories.length} categories...`);
    let successCount = 0;
    let failCount = 0;

    for (const categoryId of selectedCategories) {
      try {
        const response = await deleteCategory(token, categoryId);
        if (response.success !== false) {
          successCount++;
        } else {
          failCount++;
        }
      } catch (error) {
        failCount++;
      }
    }

    if (successCount > 0) {
      toast.success(`Successfully deleted ${successCount} categories!`, { id: loadingToast });
      setSelectedCategories([]);
      setSelectAll(false);
      fetchCategories();
    } else {
      toast.error(`Failed to delete categories. ${failCount} errors occurred.`, { id: loadingToast });
    }
  };

  const renderTreeNode = (category, level = 0) => {
    return (
      <div key={category._id}>
        <div 
          className="flex items-center justify-between py-3 px-6 border-b border-gray-200 hover:bg-gray-50"
          style={{ paddingLeft: `${level * 2 + 1.5}rem` }}
        >
          <div className="flex items-center gap-3">
            {level > 0 && (
              <span className="text-gray-400">└─</span>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-gray-800">{category.name}</span>
                {category.status !== 'active' && (
                  <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-xs rounded">
                    Inactive
                  </span>
                )}
              </div>
              {category.description && (
                <p className="text-sm text-gray-500 mt-1">{category.description}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to={`/dashboard/categories/edit/${category._id}`}
              className="text-blue-600 hover:text-blue-800 font-medium text-sm"
            >
              Edit
            </Link>
            <button
              onClick={() => handleDelete(category._id, category.name)}
              className="text-red-600 hover:text-red-800 font-medium text-sm"
            >
              Delete
            </button>
          </div>
        </div>
        {category.children && category.children.length > 0 && (
          <div>
            {category.children.map(child => renderTreeNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading && (viewMode === 'list' ? categories.length === 0 : treeView.length === 0)) {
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Categories</h1>
        <div className="flex gap-3">
          {selectedCategories.length > 0 && (
            <button
              onClick={handleBulkDelete}
              className="px-4 py-2 text-white bg-red-600 rounded-md hover:bg-red-700 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete Selected ({selectedCategories.length})
            </button>
          )}
          <Link
            to="/dashboard/categories/new"
            className="px-4 py-2 text-white bg-indigo-600 rounded-md hover:bg-indigo-700"
          >
            Add Category
          </Link>
        </div>
      </div>

      

      {/* Filters - Only show in list view */}
      <div className="mb-4">
  <button
    onClick={() => setShowFilters(!showFilters)}
    className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
  >
    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
    </svg>
    <span className="font-medium text-gray-700">
      {showFilters ? 'Hide Filters' : 'Show Filters'}
    </span>
    <svg 
      className={`w-4 h-4 text-gray-600 transition-transform ${showFilters ? 'rotate-180' : ''}`}
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24"
    >
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  </button>
</div>
      {showFilters && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleFilterChange}
                  placeholder="Category name"
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  name="activeOnly"
                  value={filters.activeOnly}
                  onChange={handleFilterChange}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">All</option>
                  <option value="true">Active Only</option>
                  <option value="false">Inactive Only</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <button
                type="submit"
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Apply Filters
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
          <button
            onClick={() => viewMode === 'tree' ? fetchTreeView() : fetchCategories()}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Categories Display */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {viewMode === 'list' ? (
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead>
                <tr className="table-header-gradient uppercase text-sm leading-normal">
                  <th className="py-4 px-6 text-center font-semibold w-12">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                    />
                  </th>
                  <th className="py-4 px-6 text-left font-semibold">Name</th>
                  <th className="py-4 px-6 text-left font-semibold">Description</th>
                  <th className="py-4 px-6 text-left font-semibold">Parent</th>
                  <th className="py-4 px-6 text-center font-semibold">Sort Order</th>
                  <th className="py-4 px-6 text-center font-semibold">Status</th>
                  <th className="py-4 px-6 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="text-gray-600 text-sm font-light">
                {categories.map((category) => (
                  <tr key={category._id} className="border-b border-gray-200 hover:bg-gray-100">
                    <td className="py-3 px-6 text-center">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(category._id)}
                        onChange={() => handleSelectCategory(category._id)}
                        className="w-4 h-4 rounded focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                      />
                    </td>
                    <td className="py-3 px-6 text-left font-medium">{category.name}</td>
                    <td className="py-3 px-6 text-left">
                      {category.description ? (
                        <span className="line-clamp-2">{category.description}</span>
                      ) : (
                        <span className="text-gray-400">No description</span>
                      )}
                    </td>
                    <td className="py-3 px-6 text-left">
                      {category.parent?.name || <span className="text-gray-400">None</span>}
                    </td>
                    <td className="py-3 px-6 text-center">{category.sortOrder || 0}</td>
                    <td className="py-3 px-6 text-center">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        category.status === 'active'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {category.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="py-3 px-6 text-center">
                      <div className="flex item-center justify-center gap-2">
                        <Link
                          to={`/dashboard/categories/edit/${category._id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(category._id, category.name)}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {categories.length === 0 && !loading && (
              <div className="text-center py-12 text-gray-500">
                No categories found.
              </div>
            )}
          </div>
        ) : (
          <div>
            {treeView.length > 0 ? (
              treeView.map(category => renderTreeNode(category))
            ) : (
              <div className="text-center py-12 text-gray-500">
                No categories found.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {viewMode === 'list' && pagination.totalPages > 1 && (
        <div className="mt-4 bg-white rounded-lg shadow-md">
          <div className="bg-gray-50 px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage === pagination.totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing page <span className="font-medium">{pagination.currentPage}</span> of{' '}
                  <span className="font-medium">{pagination.totalPages}</span>
                  {' '}({pagination.total} total categories)
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                    disabled={pagination.currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pageNum;
                    if (pagination.totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.currentPage >= pagination.totalPages - 2) {
                      pageNum = pagination.totalPages - 4 + i;
                    } else {
                      pageNum = pagination.currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          pageNum === pagination.currentPage
                            ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                    disabled={pagination.currentPage === pagination.totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </nav>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results Info */}
      {viewMode === 'list' && categories.length > 0 && (
        <div className="mt-4 text-gray-600">
          Showing {categories.length} categories on this page
        </div>
      )}
    </div>
  );
};

export default CategoriesPage;