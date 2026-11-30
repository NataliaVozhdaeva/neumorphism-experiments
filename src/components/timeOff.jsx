import { useState } from 'react';

import Btn from './button';
import Input from './input';
import { todayISO } from '../utils/schedule';

const EMPTY_PERIOD = { from: '', to: '' };

function formatDay(dateISO) {
  return new Date(`${dateISO}T00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatPeriod({ from, to }) {
  return from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`;
}

function TimeOff({ blockedPeriods, onBlock, onUnblock }) {
  const [period, setPeriod] = useState(EMPTY_PERIOD);
  const [error, setError] = useState('');

  const today = todayISO();
  const upcomingPeriods = blockedPeriods.filter((item) => item.to >= today).sort((a, b) => a.from.localeCompare(b.from));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isBlocked = await onBlock(period.from, period.to, setError);
    if (isBlocked) setPeriod(EMPTY_PERIOD);
  };

  return (
    <div className='profile-card booking-card time-off'>
      <h3>Time off</h3>
      <form className='time-off-form' onSubmit={handleSubmit}>
        <label className='field-label field-label--inline'>
          From
          <Input type='date' min={today} value={period.from} onChange={(e) => setPeriod((prev) => ({ ...prev, from: e.target.value }))} />
        </label>
        <label className='field-label field-label--inline'>
          To
          <Input
            type='date'
            min={period.from || today}
            value={period.to}
            onChange={(e) => setPeriod((prev) => ({ ...prev, to: e.target.value }))}
          />
        </label>
        <Btn className='time-off-btn btn-green' type='submit' text='Block period' />
      </form>
      {error && <p className='error'>{error}</p>}
      {upcomingPeriods.length > 0 && (
        <ul className='time-off-list'>
          {upcomingPeriods.map((item) => (
            <li key={item.id} className='time-off-item'>
              <span>{formatPeriod(item)}</span>
              <Btn className='time-off-btn' text='Unblock' onClick={() => onUnblock(item.id, setError)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default TimeOff;
