const DeliveryStatusBadge = ({ status }) => {
  const getStatusConfig = () => {
    switch (status?.toUpperCase()) {
      case 'PENDING':
        return {
          bg: 'bg-yellow-100',
          text: 'text-yellow-800',
          border: 'border-yellow-200',
          label: 'Pending',
        };
      case 'ACCEPTED':
        return {
          bg: 'bg-blue-100',
          text: 'text-blue-800',
          border: 'border-blue-200',
          label: 'Accepted',
        };
      case 'IN_TRANSIT':
      case 'PICKED_UP':
        return {
          bg: 'bg-indigo-100',
          text: 'text-indigo-800',
          border: 'border-indigo-200',
          label: 'In Transit',
        };
      case 'DELIVERED':
        return {
          bg: 'bg-green-100',
          text: 'text-green-800',
          border: 'border-green-200',
          label: 'Delivered',
        };
      case 'CANCELLED':
      case 'REJECTED':
        return {
          bg: 'bg-red-100',
          text: 'text-red-800',
          border: 'border-red-200',
          label: 'Cancelled',
        };
      case 'NOT_REQUESTED':
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-800',
          border: 'border-gray-200',
          label: 'Not Requested',
        };
      default:
        return {
          bg: 'bg-gray-100',
          text: 'text-gray-800',
          border: 'border-gray-200',
          label: status || 'Unknown',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold ${config.bg} ${config.text} border ${config.border}`}
    >
      {config.label}
    </span>
  );
};

export default DeliveryStatusBadge;
