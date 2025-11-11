import { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getDeliveryStatus, requestDelivery } from '../../services/delivery';
import DeliveryStatusBadge from './DeliveryStatusBadge';

const DeliveryTrackingCard = ({ orderId, orderNumber, initialDeliveryData, onUpdate }) => {
  const { token } = useContext(AuthContext);
  const [deliveryData, setDeliveryData] = useState(initialDeliveryData || null);
  const [loading, setLoading] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState(null);

  const fetchDeliveryStatus = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getDeliveryStatus(token, orderId);
      if (response.success !== false) {
        setDeliveryData(response.data);
        if (onUpdate) onUpdate(response.data);
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Failed to fetch delivery status');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestDelivery = async () => {
    if (!window.confirm('Request VAYA delivery for this order?')) return;

    setRequesting(true);
    setError(null);

    try {
      const response = await requestDelivery(token, orderId);
      if (response.success !== false) {
        alert('Delivery requested successfully!');
        // Refresh status after requesting
        await fetchDeliveryStatus();
      } else {
        setError(response.message);
      }
    } catch (err) {
      setError('Failed to request delivery');
    } finally {
      setRequesting(false);
    }
  };

  const formatDate = (dateArray) => {
    if (!dateArray || !Array.isArray(dateArray)) return 'N/A';
    const [year, month, day, hour, minute, second] = dateArray;
    return new Date(year, month - 1, day, hour, minute, second).toLocaleString();
  };

  if (loading && !deliveryData) {
    return (
      <div className="glass-econet rounded-3xl p-6 shadow-lg">
        <div className="flex items-center justify-center py-8">
          <svg className="animate-spin h-8 w-8 text-primary-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      </div>
    );
  }

  // Not requested yet
  if (!deliveryData || deliveryData.deliveryStatus === 'NOT_REQUESTED') {
    return (
      <div className="glass-econet rounded-3xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4 border-b border-gray-200 pb-3">
          <h2 className="text-xl font-bold text-primary-800 flex items-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
            </svg>
            VAYA Delivery
          </h2>
          <button
            onClick={fetchDeliveryStatus}
            disabled={loading}
            className="btn-rounded px-3 py-1.5 text-xs bg-gray-200 text-gray-700 hover:bg-gray-300 shadow-md disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        <div className="text-center py-8">
          <div className="bg-gray-100 p-4 rounded-2xl inline-block mb-4">
            <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <p className="text-gray-600 mb-6">Delivery has not been requested with VAYA yet</p>
          {deliveryData?.canRequestDelivery && (
            <button
              onClick={handleRequestDelivery}
              disabled={requesting}
              className="btn-rounded bg-primary-600 text-white hover:bg-primary-700 shadow-md disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {requesting ? 'Requesting...' : 'Request Delivery'}
            </button>
          )}
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border-2 border-red-200 rounded-2xl">
            <p className="text-red-700 text-sm font-semibold">{error}</p>
          </div>
        )}
      </div>
    );
  }

  // Delivery has been requested
  return (
    <div className="glass-econet rounded-3xl p-6 shadow-lg">
      <div className="flex items-center justify-between mb-6 border-b border-gray-200 pb-3">
        <h2 className="text-xl font-bold text-primary-800 flex items-center gap-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
          </svg>
          VAYA Delivery Tracking
        </h2>
        <button
          onClick={fetchDeliveryStatus}
          disabled={loading}
          className="btn-rounded px-3 py-1.5 text-xs bg-gray-200 text-gray-700 hover:bg-gray-300 shadow-md disabled:opacity-50"
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Status and Tracking */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Status</label>
            <div className="mt-1">
              <DeliveryStatusBadge status={deliveryData.deliveryStatus} />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">VAYA Order ID</label>
            <p className="font-mono text-sm bg-gray-100 px-3 py-2 rounded-lg mt-1">{deliveryData.vayaOrderId}</p>
          </div>

          {deliveryData.verificationCode && (
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Verification Code</label>
              <p className="font-mono text-2xl font-bold text-primary-700 mt-1">{deliveryData.verificationCode}</p>
            </div>
          )}

          {deliveryData.trackingUrl && (
            <div>
              <a
                href={deliveryData.trackingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-rounded bg-primary-600 text-white hover:bg-primary-700 shadow-md inline-flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Track Delivery
              </a>
            </div>
          )}
        </div>

        {/* Delivery Details */}
        <div className="space-y-4">
          {deliveryData.deliveryType && (
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Delivery Type</label>
              <p className="text-gray-900 mt-1">{deliveryData.deliveryType}</p>
            </div>
          )}

          {deliveryData.vehicleType && (
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Vehicle Type</label>
              <p className="text-gray-900 mt-1">{deliveryData.vehicleType}</p>
            </div>
          )}

          {deliveryData.amount && (
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Delivery Fee</label>
              <p className="text-gray-900 mt-1">
                {deliveryData.currency} {deliveryData.amount.toFixed(2)}
              </p>
            </div>
          )}

          {deliveryData.createdDate && (
            <div>
              <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Requested At</label>
              <p className="text-gray-900 text-sm mt-1">{formatDate(deliveryData.createdDate)}</p>
            </div>
          )}
        </div>

        {/* Customer & Address */}
        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-200">
          <div>
            <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Customer</label>
            <div className="mt-2 space-y-1">
              <p className="font-semibold text-gray-900">{deliveryData.customerName || deliveryData.customer || 'N/A'}</p>
              <p className="text-sm text-gray-600">{deliveryData.customerPhone || 'N/A'}</p>
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Pickup Address</label>
            <p className="text-sm text-gray-900 mt-2">
              {typeof deliveryData.pickUpAddress === 'object'
                ? deliveryData.pickUpAddress?.fullAddress || JSON.stringify(deliveryData.pickUpAddress)
                : deliveryData.pickUpAddress}
            </p>
          </div>

          <div className="md:col-span-2">
            <label className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Delivery Address</label>
            <p className="text-sm text-gray-900 mt-2">
              {typeof deliveryData.deliveryAddress === 'object'
                ? deliveryData.deliveryAddress?.fullAddress || JSON.stringify(deliveryData.deliveryAddress)
                : deliveryData.deliveryAddress}
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-50 border-2 border-red-200 rounded-2xl">
          <p className="text-red-700 text-sm font-semibold">{error}</p>
        </div>
      )}
    </div>
  );
};

export default DeliveryTrackingCard;
