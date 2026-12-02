export const WEEK_DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const WORK_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri'];

export const EMPTY_AVAILABILITY = {
  weekly: {
    mon: [],
    tue: [],
    wed: [],
    thu: [],
    fri: [],
    sat: [],
    sun: [],
  },
  blockedPeriods: [],
  slotDurations: [60],
  breakMinutes: 0,
  blockedRanges: [],
  fixedBreaks: [],
};

export const SLOT_DURATION_OPTIONS = [15, 30, 60];
export const BREAK_OPTIONS = [0, ...SLOT_DURATION_OPTIONS];

export const BOOKING_NOTE_MAX_LENGTH = 300;

export const ACTIVE_BOOKING_STATUSES = ['pending', 'confirmed'];

export function isBookingLocked(booking, now = new Date()) {
  return booking.date <= now.toLocaleDateString('en-CA');
}

export function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function toTime(totalMinutes) {
  const hours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
  const minutes = String(totalMinutes % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function getWeekDay(dateISO) {
  return WEEK_DAYS[new Date(`${dateISO}T00:00`).getDay()];
}

export function isDateBlocked(availability, dateISO) {
  return availability.blockedPeriods.some((period) => dateISO >= period.from && dateISO <= period.to);
}

function getWorkIntervals(availability, dateISO) {
  const breaks = (availability.fixedBreaks ?? []).map((item) => ({ start: toMinutes(item.from), end: toMinutes(item.to) }));
  let intervals = (availability.weekly[getWeekDay(dateISO)] ?? []).map((item) => ({
    start: toMinutes(item.from),
    end: toMinutes(item.to),
  }));

  for (const pause of breaks) {
    intervals = intervals.flatMap((interval) => {
      if (pause.end <= interval.start || pause.start >= interval.end) return [interval];
      return [
        { start: interval.start, end: pause.start },
        { start: pause.end, end: interval.end },
      ].filter((part) => part.start < part.end);
    });
  }

  return intervals;
}

export function getAvailableSlots(availability, bookings, dateISO, duration, now = new Date()) {
  if (isDateBlocked(availability, dateISO)) return [];

  const { breakMinutes = 0 } = availability;

  const busy = bookings
    .filter((booking) => booking.date === dateISO && ACTIVE_BOOKING_STATUSES.includes(booking.status))
    .map((booking) => ({ start: toMinutes(booking.start), end: toMinutes(booking.end) + breakMinutes }));

  const blockedRanges = (availability.blockedRanges ?? [])
    .filter((range) => range.date === dateISO)
    .map((range) => ({ start: toMinutes(range.from), end: toMinutes(range.to) }));
  const todayISO = now.toLocaleDateString('en-CA');
  if (dateISO < todayISO) return [];
  const nowMinutes = dateISO === todayISO ? now.getHours() * 60 + now.getMinutes() : -1;

  const slots = [];
  for (const interval of getWorkIntervals(availability, dateISO)) {
    for (let start = interval.start; start + duration <= interval.end; start += duration + breakMinutes) {
      const end = start + duration;
      const isPast = start <= nowMinutes;
      const endWithBreak = end + breakMinutes;
      const isBusy = busy.some((booking) => start < booking.end && endWithBreak > booking.start);
      const isBlocked = blockedRanges.some((range) => start < range.end && end > range.start);

      if (!isPast && !isBusy && !isBlocked) slots.push(toTime(start));
    }
  }

  return slots;
}

export function getDaySlots(availability, dateISO, duration) {
  if (isDateBlocked(availability, dateISO)) return [];

  const { breakMinutes = 0 } = availability;
  const slots = [];
  for (const interval of getWorkIntervals(availability, dateISO)) {
    for (let start = interval.start; start + duration <= interval.end; start += duration + breakMinutes) {
      slots.push(toTime(start));
    }
  }

  return slots;
}
