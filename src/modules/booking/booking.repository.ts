import { pool } from "../../config/db";

const findEventById = async (id: string | number) => {
  const result = await pool.query(
    `
    SELECT * FROM events
    WHERE id = $1
    `,
    [id],
  );

  return result.rows[0] ?? null;
};

const updateAvailableSeats = async (
  eventId: number,
  ticketsBooked: number,
) => {
  const result = await pool.query(
    `
    UPDATE events
    SET
      available_seats = available_seats - $1,
      updated_at = NOW()
    WHERE id = $2
    AND available_seats >= $1
    RETURNING *
    `,
    [ticketsBooked, eventId],
  );

  return result.rows[0] ?? null;
};

const insertBooking = async (
  eventId: number,
  userId: string | number,
  ticketsBooked: number,
  totalPrice: number,
) => {
  const result = await pool.query(
    `
    INSERT INTO bookings (
      event_id,
      attendee_id,
      tickets_booked,
      total_price
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *
    `,
    [eventId, userId, ticketsBooked, totalPrice],
  );

  return result.rows[0];
};

const findBookingById = async (id: string) => {
  const result = await pool.query(
    `
    SELECT
      b.*,
      e.date AS event_date
    FROM bookings b
    INNER JOIN events e
    ON b.event_id = e.id
    WHERE b.id = $1
    `,
    [id],
  );

  return result.rows[0] ?? null;
};

const updateBookingStatus = async (id: string) => {
  const result = await pool.query(
    `
    UPDATE bookings
    SET
      status = 'cancelled',
      updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [id],
  );

  return result.rows[0] ?? null;
};

const restoreAvailableSeats = async (
  eventId: number,
  ticketsBooked: number,
) => {
  await pool.query(
    `
    UPDATE events
    SET
      available_seats = available_seats + $1,
      updated_at = NOW()
    WHERE id = $2
    `,
    [ticketsBooked, eventId],
  );
};

const findUserBookings = async (userId: string | number) => {
  const result = await pool.query(
    `
    SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', to_char(e.date AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    INNER JOIN events e
    ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
    `,
    [userId],
  );

  return result.rows;
};

export const bookingRepository = {
  findEventById,
  updateAvailableSeats,
  insertBooking,
  findBookingById,
  updateBookingStatus,
  restoreAvailableSeats,
  findUserBookings,
};
