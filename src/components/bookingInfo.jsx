import { useState } from 'react';

import Btn from './button';
import Textarea from './textarea';
import { BOOKING_NOTE_MAX_LENGTH } from '../utils/availability';

const DEFAULT_CANCEL_NOTE =
  'Sorry, due to circumstances beyond my control I have to cancel. Please choose another available time.';

function BookingInfo({ booking, onCancel }) {
  const [isCancelling, setIsCancelling] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cancelNote, setCancelNote] = useState(DEFAULT_CANCEL_NOTE);
  const [error, setError] = useState('');

  const handleConfirm = async () => {
    setIsSubmitting(true);
    const isCancelled = await onCancel(booking.id, cancelNote, setError);
    if (!isCancelled) setIsSubmitting(false);
  };

  const handleKeep = () => {
    setIsCancelling(false);
    setCancelNote(DEFAULT_CANCEL_NOTE);
    setError('');
  };

  return (
    <div className='booking-info'>
      <dl className='profile-details'>
        <div className='profile-row'>
          <dt>Date</dt>
          <dd>
            {new Date(`${booking.date}T00:00`).toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </dd>
        </div>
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

      {isCancelling ? (
        <>
          <label className='field-label'>
            Message to the customer
            <Textarea
              placeholder='Message to the customer (optional)'
              rows={4}
              maxLength={BOOKING_NOTE_MAX_LENGTH}
              value={cancelNote}
              onChange={(e) => setCancelNote(e.target.value)}
            />
          </label>
          <div className='booking-info-actions'>
            <Btn className='time-off-btn' text='Keep booking' disabled={isSubmitting} onClick={handleKeep} />
            <Btn
              className='time-off-btn btn-red'
              text={isSubmitting ? 'Cancelling…' : 'Confirm cancellation'}
              disabled={isSubmitting}
              onClick={handleConfirm}
            />
          </div>
        </>
      ) : (
        <Btn className='time-off-btn btn-red' text='Cancel booking' onClick={() => setIsCancelling(true)} />
      )}
      {error && <p className='error'>{error}</p>}
    </div>
  );
}

export default BookingInfo;
