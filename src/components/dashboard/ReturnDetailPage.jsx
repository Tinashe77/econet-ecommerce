import { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { getReturnById, approveReturn, rejectReturn, receiveReturn, inspectReturn, processRefund } from '../../services/returns';

const ReturnDetailPage = () => {
  const { returnId } = useParams();
  const navigate = useNavigate();
  const { token, user } = useContext(AuthContext);

  const [returnData, setReturnData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [formData, setFormData] = useState({
    notes: '',
    reason: '',
    warehouseLocation: '',
    passed: true,
    restockable: true,
    scrapped: false,
  });

  useEffect(() => {
    fetchReturnDetails();
  }, [returnId]);

  const fetchReturnDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('Fetching return details:', returnId);
      const response = await getReturnById(token, returnId);
      console.log('Return details response:', response);

      if (response.success !== false) {
        const data = response.data?.return || response.return || response;
        setReturnData(data);
      } else {
        setError(response.message || 'Failed to fetch return details');
      }
    } catch (err) {
      console.error('Fetch return details error:', err);
      setError('Failed to fetch return details: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setActionLoading(true);
    try {
      const response = await approveReturn(token, returnId, {
        notes: formData.notes,
      });

      if (response.success !== false) {
        alert('Return approved successfully!');
        fetchReturnDetails();
        setShowModal(null);
      } else {
        alert(`Failed to approve: ${response.message}`);
      }
    } catch (err) {
      alert(`Failed to approve: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    setActionLoading(true);
    try {
      const response = await rejectReturn(token, returnId, {
        reason: formData.reason,
        notes: formData.notes,
      });

      if (response.success !== false) {
        alert('Return rejected successfully!');
        fetchReturnDetails();
        setShowModal(null);
      } else {
        alert(`Failed to reject: ${response.message}`);
      }
    } catch (err) {
      alert(`Failed to reject: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReceive = async () => {
    setActionLoading(true);
    try {
      const response = await receiveReturn(token, returnId, {
        warehouseLocation: formData.warehouseLocation,
        receivedBy: user?._id || user?.id,
      });

      if (response.success !== false) {
        alert('Return marked as received!');
        fetchReturnDetails();
        setShowModal(null);
      } else {
        alert(`Failed to receive: ${response.message}`);
      }
    } catch (err) {
      alert(`Failed to receive: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleInspect = async () => {
    setActionLoading(true);
    try {
      const response = await inspectReturn(token, returnId, {
        passed: formData.passed,
        restockable: formData.restockable,
        scrapped: formData.scrapped,
        notes: formData.notes,
        inspectedBy: user?._id || user?.id,
      });

      if (response.success !== false) {
        alert('Return inspection completed!');
        fetchReturnDetails();
        setShowModal(null);
      } else {
        alert(`Failed to inspect: ${response.message}`);
      }
    } catch (err) {
      alert(`Failed to inspect: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRefund = async () => {
    setActionLoading(true);
    try {
      const response = await processRefund(token, returnId, {
        refundedBy: user?._id || user?.id,
      });

      if (response.success !== false) {
        alert('Refund processed successfully!');
        fetchReturnDetails();
        setShowModal(null);
      } else {
        alert(`Failed to process refund: ${response.message}`);
      }
    } catch (err) {
      alert(`Failed to process refund: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      requested: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Requested' },
      approved: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Approved' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejected' },
      received: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Received' },
      inspected: { bg: 'bg-indigo-100', text: 'text-indigo-800', label: 'Inspected' },
      refunded: { bg: 'bg-green-100', text: 'text-green-800', label: 'Refunded' },
      completed: { bg: 'bg-green-100', text: 'text-green-800', label: 'Completed' },
    };

    const config = statusConfig[status] || { bg: 'bg-gray-100', text: 'text-gray-800', label: status };

    return (
      <span className={`px-3 py-1 rounded-full text-sm ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  const formatCurrency = (amount) => {
    return `$${parseFloat(amount || 0).toFixed(2)}`;
  };

  if (loading || !returnData) {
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
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/dashboard/returns')}
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-800">Return Details</h1>
          <p className="text-gray-600 mt-1">
            {returnData.returnNumber || returnData._id}
          </p>
        </div>
        <div>
          {getStatusBadge(returnData.status)}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="gradient-border-subtle rounded-xl p-6 mb-6 bg-white">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Actions</h2>
        <div className="flex flex-wrap gap-3">
          {returnData.status === 'requested' && (
            <>
              <button
                onClick={() => setShowModal('approve')}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Approve Return
              </button>
              <button
                onClick={() => setShowModal('reject')}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Reject Return
              </button>
            </>
          )}
          {returnData.status === 'approved' && (
            <button
              onClick={() => setShowModal('receive')}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Mark as Received
            </button>
          )}
          {returnData.status === 'received' && (
            <button
              onClick={() => setShowModal('inspect')}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Complete Inspection
            </button>
          )}
          {returnData.status === 'inspected' && (
            <button
              onClick={() => setShowModal('refund')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Process Refund
            </button>
          )}
        </div>
      </div>

      {/* Return Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="gradient-border-subtle rounded-xl p-6 bg-white">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Return Information</h2>
          <div className="space-y-3">
            <div>
              <span className="text-gray-600">Order Number:</span>
              <span className="ml-2 font-medium">{returnData.order?.orderNumber || 'N/A'}</span>
            </div>
            <div>
              <span className="text-gray-600">Customer:</span>
              <span className="ml-2 font-medium">{returnData.customer?.name || returnData.customer?.email || 'N/A'}</span>
            </div>
            <div>
              <span className="text-gray-600">Reason:</span>
              <p className="mt-1 text-sm">{returnData.reason}</p>
            </div>
            <div>
              <span className="text-gray-600">Refund Amount:</span>
              <span className="ml-2 font-medium text-lg">{formatCurrency(returnData.refundAmount)}</span>
            </div>
            <div>
              <span className="text-gray-600">Request Date:</span>
              <span className="ml-2 font-medium">{formatDate(returnData.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="gradient-border-subtle rounded-xl p-6 bg-white">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Items to Return</h2>
          <div className="space-y-3">
            {returnData.items?.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded">
                {item.product?.images?.[0] && (
                  <img
                    src={item.product.images[0].url}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                )}
                <div className="flex-1">
                  <p className="font-medium">{item.product?.name || 'Product'}</p>
                  <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                  <p className="text-sm font-medium">{formatCurrency(item.price)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Details */}
      {(returnData.notes || returnData.warehouseLocation || returnData.inspection) && (
        <div className="gradient-border-subtle rounded-xl p-6 bg-white">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Additional Details</h2>
          <div className="space-y-3">
            {returnData.notes && (
              <div>
                <span className="text-gray-600 font-medium">Notes:</span>
                <p className="mt-1 text-sm">{returnData.notes}</p>
              </div>
            )}
            {returnData.warehouseLocation && (
              <div>
                <span className="text-gray-600 font-medium">Warehouse Location:</span>
                <span className="ml-2">{returnData.warehouseLocation}</span>
              </div>
            )}
            {returnData.inspection && (
              <div>
                <span className="text-gray-600 font-medium">Inspection Result:</span>
                <div className="mt-2 space-y-1">
                  <p className="text-sm">Passed: {returnData.inspection.passed ? 'Yes' : 'No'}</p>
                  <p className="text-sm">Restockable: {returnData.inspection.restockable ? 'Yes' : 'No'}</p>
                  <p className="text-sm">Scrapped: {returnData.inspection.scrapped ? 'Yes' : 'No'}</p>
                  {returnData.inspection.notes && (
                    <p className="text-sm text-gray-600">{returnData.inspection.notes}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modals */}
      {showModal === 'approve' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Approve Return</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={4}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Approved - product is defective"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleApprove}
                disabled={actionLoading}
                className="flex-1 px-6 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-gray-400"
              >
                {actionLoading ? 'Approving...' : 'Approve'}
              </button>
              <button
                onClick={() => setShowModal(null)}
                className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal === 'reject' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Reject Return</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Reason *</label>
                <input
                  type="text"
                  value={formData.reason}
                  onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Product shows signs of misuse"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={4}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="Additional details"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleReject}
                disabled={actionLoading || !formData.reason}
                className="flex-1 px-6 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:bg-gray-400"
              >
                {actionLoading ? 'Rejecting...' : 'Reject'}
              </button>
              <button
                onClick={() => setShowModal(null)}
                className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal === 'receive' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Mark as Received</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Warehouse Location *</label>
                <input
                  type="text"
                  value={formData.warehouseLocation}
                  onChange={(e) => setFormData(prev => ({ ...prev, warehouseLocation: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Returns-Bay-A"
                  required
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleReceive}
                disabled={actionLoading || !formData.warehouseLocation}
                className="flex-1 px-6 py-2 text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
              >
                {actionLoading ? 'Receiving...' : 'Mark as Received'}
              </button>
              <button
                onClick={() => setShowModal(null)}
                className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal === 'inspect' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Complete Inspection</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.passed}
                    onChange={(e) => setFormData(prev => ({ ...prev, passed: e.target.checked }))}
                    className="w-4 h-4"
                  />
                  <span>Passed Inspection</span>
                </label>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.restockable}
                    onChange={(e) => setFormData(prev => ({ ...prev, restockable: e.target.checked }))}
                    className="w-4 h-4"
                  />
                  <span>Restockable</span>
                </label>
              </div>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.scrapped}
                    onChange={(e) => setFormData(prev => ({ ...prev, scrapped: e.target.checked }))}
                    className="w-4 h-4"
                  />
                  <span>Scrapped</span>
                </label>
              </div>
              <div>
                <label className="block text-gray-700 font-medium mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={4}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="Inspection findings"
                />
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleInspect}
                disabled={actionLoading}
                className="flex-1 px-6 py-2 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400"
              >
                {actionLoading ? 'Inspecting...' : 'Complete Inspection'}
              </button>
              <button
                onClick={() => setShowModal(null)}
                className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal === 'refund' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Process Refund</h2>
            <p className="text-gray-600 mb-4">
              Refund amount: <span className="font-semibold text-lg">{formatCurrency(returnData.refundAmount)}</span>
            </p>
            <p className="text-sm text-gray-500 mb-4">
              EcoCash refunds will be processed automatically. Other payment methods require manual processing.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleRefund}
                disabled={actionLoading}
                className="flex-1 px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
              >
                {actionLoading ? 'Processing...' : 'Process Refund'}
              </button>
              <button
                onClick={() => setShowModal(null)}
                className="px-6 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300"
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

export default ReturnDetailPage;
