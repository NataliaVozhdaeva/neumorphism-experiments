function BookingInfo({ booking }) {
  return (
    <dl className='profile-details booking-info'>
      <div className='profile-row'>
        <dt>Time</dt>
        <dd>
          {booking.start}–{booking.end}
        </dd>
      </div>
      <div className='profile-row'>
        <dt>Customer</dt>
        <dd>{booking.customerName}</dd>
      </div>
      <div className='profile-row'>
        <dt>Request</dt>
        <dd className='booking-info-request'>{booking.requestDescription ?? 'No request linked'}</dd>
      </div>
      <div className='profile-row'>
        <dt>Note</dt>
        <dd>{booking.note || 'No note'}</dd>
      </div>
    </dl>
  );
}

export default BookingInfo;
