import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { requestDelivery, getDeliveryStatus } from '../../services/delivery';

const RequestDeliveryModal = ({ order, isOpen, onClose, onSuccess }) => {
  const { token } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deliveryData, setDeliveryData] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);

  if (!isOpen) return null;

  const handleRequestDelivery = async () => {
    setLoading(true);
    setError(null);
    setDeliveryData(null);

    try {
      console.log('Requesting delivery for order:', order._id);
      const response = await requestDelivery(token, order._id);
      console.log('Request delivery response:', response);

      if (response.success) {
        setDeliveryData(response.data);
        if (onSuccess) {
          onSuccess(response.data);
        }
      } else {
        setError(response.message || 'Failed to request delivery');
      }
    } catch (err) {
      console.error('Request delivery error:', err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckStatus = async () => {
    setStatusLoading(true);
    setError(null);

    try {
      console.log('Checking delivery status for order:', order._id);
      const response = await getDeliveryStatus(token, order._id);
      console.log('Delivery status response:', response);

      if (response.success) {
        setDeliveryData(response.data);
      } else {
        setError(response.message || 'Failed to fetch delivery status');
      }
    } catch (err) {
      console.error('Check delivery status error:', err);
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setStatusLoading(false);
    }
  };

  const canRequestDelivery = () => {
    // Check if order meets prerequisites
    if (!order) return false;

    // Order must have delivery method
    if (order.fulfillmentType !== 'delivery' && order.deliveryMethod !== 'vaya') {
      return false;
    }

    // Payment must be completed
    if (order.paymentStatus !== 'completed' && order.payment?.status !== 'completed') {
      return false;
    }

    // Delivery must not have been requested already
    if (order.vayaOrderId || order.delivery?.vayaOrderId) {
      return false;
    }

    return true;
  };

  const getPrerequisiteMessages = () => {
    const messages = [];

    if (!order) return messages;

    if (order.fulfillmentType !== 'delivery' && order.deliveryMethod !== 'vaya') {
      messages.push('Order must have delivery fulfillment type');
    }

    if (order.paymentStatus !== 'completed' && order.payment?.status !== 'completed') {
      messages.push('Payment must be completed');
    }

    if (!order.delivery?.vayaCostRequestId) {
      messages.push('Order must have delivery cost calculated first');
    }

    if (order.vayaOrderId || order.delivery?.vayaOrderId) {
      messages.push('Delivery has already been requested for this order');
    }

    return messages;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-4 rounded-t-3xl flex items-center justify-between">
          <h2 className="text-2xl font-bold">Request Vaya Delivery</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Order Information */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Order Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600 font-semibold">Order Number</p>
                <p className="text-gray-900 font-mono">{order.orderNumber || 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-600 font-semibold">Fulfillment Type</p>
                <p className="text-gray-900">{order.fulfillmentType || order.deliveryMethod || 'N/A'}</p>
              </div>
              <div>
                <p className="text-gray-600 font-semibold">Payment Status</p>
                <p className={`font-semibold ${
                  (order.paymentStatus === 'completed' || order.payment?.status === 'completed')
                    ? 'text-green-600'
                    : 'text-yellow-600'
                }`}>
                  {order.paymentStatus || order.payment?.status || 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-gray-600 font-semibold">Delivery Status</p>
                <p className="text-gray-900">{order.deliveryStatus || order.delivery?.vayaStatus || 'NOT_REQUESTED'}</p>
              </div>
            </div>
          </div>

          {/* Prerequisites Check */}
          {!canRequestDelivery() && (
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-4">
              <div className="flex items-start space-x-3">
                <svg className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-yellow-800 mb-2">Prerequisites Not Met</h4>
                  <ul className="list-disc list-inside text-sm text-yellow-700 space-y-1">
                    {getPrerequisiteMessages().map((msg, index) => (
                      <li key={index}>{msg}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 flex items-start space-x-3">
              <svg className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-800 font-medium">{error}</p>
            </div>
          )}

          {/* Delivery Data (Success Response) */}
          {deliveryData && (
            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center space-x-3 mb-4">
                <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <h4 className="text-lg font-bold text-green-800">Delivery Requested Successfully!</h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {deliveryData.vayaOrderId && (
                  <div>
                    <p className="text-green-700 font-semibold">Vaya Order ID</p>
                    <p className="text-green-900 font-mono text-xs bg-white px-2 py-1 rounded border border-green-200">
                      {deliveryData.vayaOrderId || deliveryData.orderId}
                    </p>
                  </div>
                )}

                {deliveryData.verificationCode && (
                  <div>
                    <p className="text-green-700 font-semibold">Verification Code</p>
                    <p className="text-green-900 font-mono text-lg bg-white px-2 py-1 rounded border border-green-200">
                      {deliveryData.verificationCode}
                    </p>
                  </div>
                )}

                {deliveryData.deliveryStatus && (
                  <div>
                    <p className="text-green-700 font-semibold">Delivery Status</p>
                    <p className="text-green-900 font-bold">{deliveryData.deliveryStatus || deliveryData.orderStatus}</p>
                  </div>
                )}

                {deliveryData.amount && (
                  <div>
                    <p className="text-green-700 font-semibold">Delivery Cost</p>
                    <p className="text-green-900 font-bold">
                      {deliveryData.currency || 'USD'} ${deliveryData.amount}
                    </p>
                  </div>
                )}

                {deliveryData.vehicleType && (
                  <div>
                    <p className="text-green-700 font-semibold">Vehicle Type</p>
                    <p className="text-green-900">{deliveryData.vehicleType}</p>
                  </div>
                )}

                {deliveryData.deliveryType && (
                  <div>
                    <p className="text-green-700 font-semibold">Delivery Type</p>
                    <p className="text-green-900">{deliveryData.deliveryType}</p>
                  </div>
                )}
              </div>

              {deliveryData.trackingUrl && (
                <div className="mt-4 pt-4 border-t border-green-200">
                  <a
                    href={deliveryData.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    Track Delivery
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            {!deliveryData && canRequestDelivery() && (
              <button
                onClick={handleRequestDelivery}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Requesting...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Request Delivery
                  </>
                )}
              </button>
            )}

            {(order.vayaOrderId || order.delivery?.vayaOrderId || deliveryData) && (
              <button
                onClick={handleCheckStatus}
                disabled={statusLoading}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {statusLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Checking...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Check Status
                  </>
                )}
              </button>
            )}

            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-200 text-gray-800 font-bold rounded-xl hover:bg-gray-300 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequestDeliveryModal;
