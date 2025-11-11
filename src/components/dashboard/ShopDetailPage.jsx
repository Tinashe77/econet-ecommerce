import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getShopById, assignStaffToShop, removeStaffFromShop } from '../../services/shops';
import { getUsers } from '../../services/admin';

const ShopDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Staff management states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState('staff');
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    if (token) {
      fetchShopDetails();
    }
  }, [id, token]);

  const fetchShopDetails = async () => {
    if (!token) {
      console.log('No token available, skipping fetch');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('Fetching shop details for ID:', id);
      const response = await getShopById(token, id);
      console.log('Shop detail response:', response);

      if (response.success !== false) {
        let shopData = null;
        if (response.data?.shop) {
          shopData = response.data.shop;
        } else if (response.data) {
          shopData = response.data;
        } else if (response.shop) {
          shopData = response.shop;
        }

        if (shopData) {
          setShop(shopData);
        } else {
          setError('Shop not found');
        }
      } else {
        setError(response.message || 'Failed to fetch shop details');
      }
    } catch (err) {
      console.error('Fetch shop details error:', err);
      setError('Failed to fetch shop details: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      const response = await getUsers(token, { role: 'staff' });
      if (response.success !== false) {
        const users = response.data?.users || response.users || response.data || [];
        setAvailableUsers(users);
      }
    } catch (err) {
      console.error('Fetch users error:', err);
    }
  };

  const handleAssignStaff = async () => {
    if (!selectedUserId) {
      alert('Please select a user');
      return;
    }

    setAssigning(true);
    try {
      const response = await assignStaffToShop(token, id, {
        userId: selectedUserId,
        role: selectedRole,
      });

      if (response.success !== false) {
        alert('Staff assigned successfully!');
        setShowAssignModal(false);
        setSelectedUserId('');
        setSelectedRole('staff');
        fetchShopDetails();
      } else {
        alert('Failed to assign staff: ' + response.message);
      }
    } catch (error) {
      console.error('Assign staff error:', error);
      alert('Failed to assign staff: ' + error.message);
    } finally {
      setAssigning(false);
    }
  };

  const handleRemoveStaff = async (userId, userName) => {
    if (window.confirm(`Remove ${userName} from this shop?`)) {
      try {
        const response = await removeStaffFromShop(token, id, userId);

        if (response.success !== false) {
          alert('Staff removed successfully!');
          fetchShopDetails();
        } else {
          alert('Failed to remove staff: ' + response.message);
        }
      } catch (error) {
        console.error('Remove staff error:', error);
        alert('Failed to remove staff: ' + error.message);
      }
    }
  };

  const openAssignModal = () => {
    fetchAvailableUsers();
    setShowAssignModal(true);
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

  if (error || !shop) {
    return (
      <div>
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/dashboard/shops')}
            className="btn-rounded text-gray-600 hover:text-gray-800 bg-white shadow-md"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Shop Details</h1>
        </div>
        <div className="glass-econet rounded-3xl p-6 border-l-4 border-red-500">
          <p className="text-red-800 font-semibold">{error || 'Shop not found'}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard/shops')}
            className="btn-rounded text-gray-600 hover:text-gray-800 bg-white shadow-md"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold text-gray-800">{shop.name}</h1>
          <span className={`px-4 py-1.5 rounded-full text-sm font-semibold shadow-sm ${
            shop.status === 'active'
              ? 'bg-green-100 text-green-800 border border-green-200'
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            {shop.status}
          </span>
        </div>
        <Link
          to={`/dashboard/shops/edit/${id}`}
          className="btn-rounded text-white bg-primary-600 hover:bg-primary-700 shadow-md"
        >
          Edit Shop
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Shop Information */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all">
          <h2 className="text-xl font-bold mb-6 text-primary-800 border-b border-gray-200 pb-3">Shop Information</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Shop Code</label>
              <p className="font-mono font-medium text-gray-900 mt-1">{shop.code}</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Phone</label>
              <p className="font-medium text-gray-900 mt-1">{shop.phone}</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Email</label>
              <p className="font-medium text-gray-900 mt-1">{shop.email}</p>
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg hover:shadow-xl transition-all">
          <h2 className="text-xl font-bold mb-6 text-primary-800 border-b border-gray-200 pb-3">Address</h2>
          <div className="space-y-4">
            {shop.address?.street && (
              <div>
                <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Street</label>
                <p className="font-medium text-gray-900 mt-1">{shop.address.street}</p>
              </div>
            )}
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">City</label>
              <p className="font-medium text-gray-900 mt-1">{shop.address?.city || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Province</label>
              <p className="font-medium text-gray-900 mt-1">{shop.address?.province || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Country</label>
              <p className="font-medium text-gray-900 mt-1">{shop.address?.country || 'Zimbabwe'}</p>
            </div>
          </div>
        </div>

        {/* Staff Management */}
        <div className="glass-econet rounded-3xl p-6 shadow-lg lg:col-span-2">
          <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-3">
            <h2 className="text-xl font-bold text-primary-800">Staff</h2>
            <button
              onClick={openAssignModal}
              className="btn-rounded text-white bg-primary-600 hover:bg-primary-700 shadow-md text-sm"
            >
              Assign Staff
            </button>
          </div>

          {shop.staff && shop.staff.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="table-header-gradient">
                    <th className="text-left py-4 px-4 text-sm font-semibold">Name</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold">Email</th>
                    <th className="text-left py-4 px-4 text-sm font-semibold">Role</th>
                    <th className="text-center py-4 px-4 text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {shop.staff.map((member) => (
                    <tr key={member._id || member.userId} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                      <td className="py-3 px-4 font-medium text-gray-900">
                        {member.firstName && member.lastName
                          ? `${member.firstName} ${member.lastName}`
                          : member.name || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-gray-700">{member.email || 'N/A'}</td>
                      <td className="py-3 px-4">
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full border border-blue-200">
                          {member.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleRemoveStaff(member._id || member.userId, member.name || member.email)}
                          className="btn-rounded px-3 py-1.5 text-xs bg-red-600 text-white hover:bg-red-700"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8 font-medium">No staff assigned to this shop yet.</p>
          )}
        </div>
      </div>

      {/* Assign Staff Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="glass-econet rounded-3xl p-8 max-w-md w-full shadow-2xl border-2 border-white">
            <h2 className="text-2xl font-bold mb-6 text-primary-800">Assign Staff to Shop</h2>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                  Select User
                </label>
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                >
                  <option value="">-- Select a user --</option>
                  {availableUsers.map((user) => (
                    <option key={user._id} value={user._id}>
                      {user.firstName && user.lastName
                        ? `${user.firstName} ${user.lastName} (${user.email})`
                        : user.email}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                  Role
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white"
                >
                  <option value="staff">Staff</option>
                  <option value="shop_manager">Shop Manager</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={handleAssignStaff}
                disabled={assigning || !selectedUserId}
                className="btn-rounded flex-1 bg-primary-600 text-white hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed shadow-md"
              >
                {assigning ? 'Assigning...' : 'Assign'}
              </button>
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedUserId('');
                  setSelectedRole('staff');
                }}
                className="btn-rounded flex-1 bg-gray-200 text-gray-700 hover:bg-gray-300 shadow-md"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopDetailPage;
