function getName(user) {
  return `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || user.email;
}

function formatWhen({ date, start, end }) {
  const day = new Date(`${date}T00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  return `${day}, ${start}–${end}`;
}

export function getBookingCreatedEmails({ booking, partner, customer }) {
  const when = formatWhen(booking);
  const note = booking.note ? `\n\nNote from the customer:\n${booking.note}` : '';

  return [
    {
      to: partner.email,
      subject: 'You have a new booking',
      message: `Hi ${getName(partner)},\n\n${booking.customerName} booked a slot with you.\nWhen: ${when}${note}`,
    },
    {
      to: customer.email,
      subject: 'Your appointment is booked',
      message: `Hi ${getName(customer)},\n\nYou booked an appointment with ${getName(partner)}.\nWhen: ${when}`,
    },
  ];
}

export function getPartnerCancellationEmail({ booking, partner, customer }) {
  const note = booking.cancelNote ? `\n\nMessage from the partner:\n${booking.cancelNote}` : '';

  return {
    to: customer.email,
    subject: 'Your appointment was cancelled',
    message: `Hi ${getName(customer)},\n\n${getName(partner)} cancelled your appointment.\nWhen: ${formatWhen(booking)}${note}`,
  };
}
