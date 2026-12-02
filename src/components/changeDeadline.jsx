import { isBookingLocked } from '../utils/availability';

function ChangeDeadline({ date }) {
  const day = new Date(`${date}T00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <p className='change-deadline'>
      {isBookingLocked({ date })
        ? 'This appointment is for today, so it cannot be changed or cancelled by you.'
        : `You can change or cancel this appointment only until midnight before ${day}.`}
    </p>
  );
}

export default ChangeDeadline;
