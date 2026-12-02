import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';

import { authApi } from '../api/authApi';
import { bookingsApi } from '../api/bookingsApi';
import Btn from '../components/button';
import Nav from '../components/nav';
import { useAuth } from '../context/authContext';
import SlotCalendar from '../components/slotCalendar';
import OptionChips from '../components/optionChips';
import Textarea from '../components/textarea';
import ChangeDeadline from '../components/changeDeadline';
import { BOOKING_NOTE_MAX_LENGTH } from '../utils/availability';

import '../styles/profile.css';

function Book() {
  const { id } = useParams();
  const { state } = useLocation();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState(null);
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(null);
  const [durations, setDurations] = useState([]);
  const [duration, setDuration] = useState(null);
  const [note, setNote] = useState('');

  useEffect(() => {
    authApi
      .getPublicProfile(id)
      .then(setProfile)
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    bookingsApi
      .getBookingOptions(id)
      .then((options) => {
        setDurations(options.slotDurations);
        setDuration(options.slotDurations[0]);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    if (!date || !duration) {
      return;
    }

    let cancelled = false;
    setSlots(null);
    setSelected('');
    bookingsApi
      .getSlots(id, date, duration)
      .then((result) => !cancelled && setSlots(result))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [id, date, duration]);

  const handleBook = async () => {
    setError('');
    try {
      const requestId = state?.requestId ?? null;
      setBooked(await bookingsApi.createBooking({ partnerId: id, date, start: selected, duration, note, requestId }));
    } catch (err) {
      setError(err.message);
      setSelected('');
      bookingsApi.getSlots(id, date, duration).then(setSlots);
    }
  };

  const fullName = profile ? `${profile.firstName ?? ''} ${profile.lastName ?? ''}`.trim() : '';
  const canBook = user?.role === 'customer';

  return (
    <div className='profile contentContainer'>
      <Nav />
      <h1 className='title title--main'>{fullName ? `Book with ${fullName}` : 'Book appointment'}</h1>

      <div className='content'>
        {booked ? (
          <div className='profile-card booking-card'>
            <p className='scan-industry'>
              Booked:{' '}
              {new Date(`${booked.date}T00:00`).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}{' '}
              at {booked.start}–{booked.end}
            </p>
            <ChangeDeadline date={booked.date} />
          </div>
        ) : (
          <>
            {durations.length > 1 && (
              <div className='profile-card booking-card'>
                <h3>Appointment length</h3>
                <OptionChips
                  options={durations.map((item) => ({
                    value: item,
                    label: `${item} min`,
                  }))}
                  value={duration}
                  onChange={setDuration}
                />
              </div>
            )}

            <SlotCalendar date={date} onDateChange={setDate}>
              {slots === null && <p className='scan-industry'>Loading...</p>}
              {slots?.length === 0 && <p className='scan-industry'>No available time on this day</p>}
              {slots?.length > 0 && (
                <div className='slots'>
                  {slots.map((slot) => (
                    <Btn key={slot} text={slot} className={slot === selected ? 'btn-green' : ''} onClick={() => setSelected(slot)} />
                  ))}
                </div>
              )}

              {canBook && selected && (
                <Textarea
                  className='booking-note'
                  placeholder='Add a note for the partner (optional)'
                  rows={3}
                  maxLength={BOOKING_NOTE_MAX_LENGTH}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              )}

              {canBook && selected && <ChangeDeadline date={date} />}

              {error && <p className='scan-industry'>{error}</p>}
              {!canBook && (
                <p className='scan-industry'>
                  <Link to='/'>Log in</Link> as a customer to book an appointment
                </p>
              )}
              <Btn text='Book' className='btn-green book-btn' disabled={!canBook || !selected} onClick={handleBook} />
            </SlotCalendar>
          </>
        )}
      </div>
    </div>
  );
}

export default Book;
