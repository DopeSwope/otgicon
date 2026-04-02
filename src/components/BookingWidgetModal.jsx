import React from 'react';
import CustomBookingModal from './CustomBookingModal';

/**
 * Wrapper component for CustomBookingModal to maintain backward compatibility
 * with existing imports while using the new booking implementation.
 */
const BookingWidgetModal = (props) => {
  return <CustomBookingModal {...props} />;
};

export default BookingWidgetModal;