import { useState } from 'react';

import Btn from './button';
import Input from './input';

const EMPTY_BREAK = { from: '', to: '' };

function LunchBreak({ lunchBreak, onSave }) {
  const [draft, setDraft] = useState(lunchBreak ?? EMPTY_BREAK);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSave([{ from: draft.from, to: draft.to }], setError);
  };

  const handleRemove = async () => {
    const isRemoved = await onSave([], setError);
    if (isRemoved) setDraft(EMPTY_BREAK);
  };

  return (
    <>
      <h3>Lunch break</h3>
      <p>{lunchBreak ? `Every day ${lunchBreak.from} – ${lunchBreak.to}` : 'No lunch break'}</p>
      <form className='lunch-form' onSubmit={handleSubmit}>
        <label className='field-label field-label--inline'>
          From
          <Input type='time' value={draft.from} onChange={(e) => setDraft((prev) => ({ ...prev, from: e.target.value }))} />
        </label>
        <label className='field-label field-label--inline'>
          To
          <Input type='time' value={draft.to} onChange={(e) => setDraft((prev) => ({ ...prev, to: e.target.value }))} />
        </label>
        <Btn className='time-off-btn btn-green' type='submit' text='Save lunch break' />
        {lunchBreak && <Btn className='time-off-btn' text='Remove' onClick={handleRemove} />}
      </form>
      {error && <p className='error'>{error}</p>}
    </>
  );
}

export default LunchBreak;
