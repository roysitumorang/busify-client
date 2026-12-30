// Where a notification leads. The app and the service worker both use this file, and a service worker can't import
// modules in every browser: that is why the function is global.
globalThis.pageOfNotification = function pageOfNotification({ kind, record_id: id }) {
  switch (kind) {
    case 'online_payment_received':
    case 'refund_needed':
      return `/bookings/${id}`;
    case 'trip_assigned':
    case 'trip_cancelled':
      return `/trips/${id}`;
    case 'bus_document_expiring':
      return '/documents';
    case 'service_due':
      return '/services';
    case 'spare_part_low':
      return '/parts?low=true';
    case 'driving_licence_expiring':
      return '/employees';
    case 'leave_requested':
      return '/leaves?status=pending';
    case 'leave_decided':
      return '/my/leaves';
    default:
      return '/notifications';
  }
};
