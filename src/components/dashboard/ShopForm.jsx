import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getShopById, createShop, updateShop } from '../../services/shops';

const ShopForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    region: '',
    phone: '',
    email: '',
    description: '',
    // Address fields
    street: '',
    suburb: '',
    city: '',
    province: '',
    country: 'Zimbabwe',
    // Location coordinates
    longitude: '',
    latitude: '',
    // Contact person
    contactPersonName: '',
    contactPersonPhone: '',
    contactPersonEmail: '',
    // Status and configuration
    status: 'active',
    maxOrdersPerDay: '',
    maxOrdersPerHour: '',
    acceptsOnlineOrders: true,
    acceptsInStorePickup: true,
    acceptsDelivery: false,
  });

  useEffect(() => {
    if (isEditMode && token) {
      fetchShop();
    }
  }, [id, token]);

  const fetchShop = async () => {
    setLoading(true);
    try {
      const response = await getShopById(token, id);
      if (response.success !== false) {
        const shop = response.data?.shop || response.data || response.shop;

        setFormData({
          name: shop.name || '',
          code: shop.code || '',
          region: shop.region || '',
          phone: shop.phone || '',
          email: shop.email || '',
          description: shop.description || '',
          street: shop.address?.street || '',
          suburb: shop.address?.suburb || '',
          city: shop.address?.city || '',
          province: shop.address?.province || '',
          country: shop.address?.country || 'Zimbabwe',
          longitude: shop.location?.coordinates?.[0] || '',
          latitude: shop.location?.coordinates?.[1] || '',
          contactPersonName: shop.contactPerson?.name || '',
          contactPersonPhone: shop.contactPerson?.phone || '',
          contactPersonEmail: shop.contactPerson?.email || '',
          status: shop.status || 'active',
          maxOrdersPerDay: shop.configuration?.maxOrdersPerDay || '',
          maxOrdersPerHour: shop.configuration?.maxOrdersPerHour || '',
          acceptsOnlineOrders: shop.configuration?.acceptsOnlineOrders ?? true,
          acceptsInStorePickup: shop.configuration?.acceptsInStorePickup ?? true,
          acceptsDelivery: shop.configuration?.acceptsDelivery ?? false,
        });
      }
    } catch (error) {
      console.error('Failed to fetch shop:', error);
      alert('Failed to load shop details');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Construct shop object
      const shopData = {
        name: formData.name,
        code: formData.code,
        region: formData.region,
        phone: formData.phone,
        email: formData.email,
        description: formData.description,
        address: {
          street: formData.street,
          suburb: formData.suburb,
          city: formData.city,
          province: formData.province,
          country: formData.country,
        },
        contactPerson: {
          name: formData.contactPersonName,
          phone: formData.contactPersonPhone,
          email: formData.contactPersonEmail,
        },
        status: formData.status,
        configuration: {
          maxOrdersPerDay: formData.maxOrdersPerDay ? parseInt(formData.maxOrdersPerDay) : undefined,
          maxOrdersPerHour: formData.maxOrdersPerHour ? parseInt(formData.maxOrdersPerHour) : undefined,
          acceptsOnlineOrders: formData.acceptsOnlineOrders,
          acceptsInStorePickup: formData.acceptsInStorePickup,
          acceptsDelivery: formData.acceptsDelivery,
        },
      };

      // Add location if coordinates provided
      if (formData.longitude && formData.latitude) {
        shopData.location = {
          type: 'Point',
          coordinates: [parseFloat(formData.longitude), parseFloat(formData.latitude)],
        };
      }

      let response;
      if (isEditMode) {
        response = await updateShop(token, id, shopData);
      } else {
        response = await createShop(token, shopData);
      }

      if (response.success !== false) {
        alert(`Shop ${isEditMode ? 'updated' : 'created'} successfully!`);
        navigate('/dashboard/shops');
      } else {
        alert(`Failed to ${isEditMode ? 'update' : 'create'} shop: ${response.message}`);
      }
    } catch (error) {
      console.error('Submit error:', error);
      alert(`Failed to ${isEditMode ? 'update' : 'create'} shop: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <svg className="animate-spin h-8 w-8 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => navigate('/dashboard/shops')}
          className="btn-rounded text-gray-600 hover:text-gray-800 bg-white shadow-md mb-4"
        >
          ← Back to Shops
        </button>
        <h1 className="text-3xl font-bold text-gray-800">
          {isEditMode ? 'Edit Shop' : 'Create New Shop'}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg">
          <h2 className="text-xl font-bold mb-6 text-primary-800 border-b border-gray-200 pb-3">
            Basic Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Shop Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Shop Code *
              </label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Region *
              </label>
              <input
                type="text"
                name="region"
                value={formData.region}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Phone *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg">
          <h2 className="text-xl font-bold mb-6 text-primary-800 border-b border-gray-200 pb-3">
            Address
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Street
              </label>
              <input
                type="text"
                name="street"
                value={formData.street}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Suburb
              </label>
              <input
                type="text"
                name="suburb"
                value={formData.suburb}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                City
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Province
              </label>
              <input
                type="text"
                name="province"
                value={formData.province}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Country
              </label>
              <input
                type="text"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>

        {/* GPS Coordinates */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg">
          <h2 className="text-xl font-bold mb-6 text-primary-800 border-b border-gray-200 pb-3">
            GPS Coordinates
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Longitude
              </label>
              <input
                type="number"
                step="any"
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                placeholder="e.g., 31.0522"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Latitude
              </label>
              <input
                type="number"
                step="any"
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                placeholder="e.g., -17.8292"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Contact Person */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg">
          <h2 className="text-xl font-bold mb-6 text-primary-800 border-b border-gray-200 pb-3">
            Contact Person
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Name
              </label>
              <input
                type="text"
                name="contactPersonName"
                value={formData.contactPersonName}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Phone
              </label>
              <input
                type="tel"
                name="contactPersonPhone"
                value={formData.contactPersonPhone}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Email
              </label>
              <input
                type="email"
                name="contactPersonEmail"
                value={formData.contactPersonEmail}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Configuration */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg">
          <h2 className="text-xl font-bold mb-6 text-primary-800 border-b border-gray-200 pb-3">
            Configuration
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Max Orders Per Day
              </label>
              <input
                type="number"
                name="maxOrdersPerDay"
                value={formData.maxOrdersPerDay}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                Max Orders Per Hour
              </label>
              <input
                type="number"
                name="maxOrdersPerHour"
                value={formData.maxOrdersPerHour}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div className="md:col-span-2 space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="acceptsOnlineOrders"
                  checked={formData.acceptsOnlineOrders}
                  onChange={handleChange}
                  className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Accepts Online Orders
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="acceptsInStorePickup"
                  checked={formData.acceptsInStorePickup}
                  onChange={handleChange}
                  className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Accepts In-Store Pickup
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="acceptsDelivery"
                  checked={formData.acceptsDelivery}
                  onChange={handleChange}
                  className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                  Accepts Delivery
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg">
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={submitting}
              className="btn-rounded flex-1 bg-primary-600 text-white hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
            >
              {submitting ? 'Saving...' : isEditMode ? 'Update Shop' : 'Create Shop'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard/shops')}
              className="btn-rounded flex-1 bg-gray-200 text-gray-700 hover:bg-gray-300 shadow-md"
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ShopForm;
