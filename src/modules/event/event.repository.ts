import { Result } from "pg";
import { pool } from "../../config/db";
import type { IEvent } from "./event.interface";

const insertEvent = async (payload: IEvent, organizerId: number) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
  } = payload;

  const result = await pool.query(
    `
        INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price, organizer_id)
        VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
        `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

const findAllEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `
      SELECT * FROM events
      WHERE title ILIKE $1
      OR description ILIKE $1
      ORDER BY created_at DESC
      `,
      [`%${search}%`],
    );

    return result.rows;
  }

  const result = await pool.query(`
    SELECT * FROM events
    ORDER BY created_at DESC
  `);

  return result.rows;
};

const findEventByID = async (id: string) => {
  const result = await pool.query(
    `
    SELECT * FROM events
    WHERE id=$1
    `,
    [id],
  );

  return result.rows[0];
};

const updateEventById = async (payload: Partial<IEvent>, id: string) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    available_seats,
    price,
  } = payload;

  const result = await pool.query(
    `
    UPDATE events
    SET

      title = COALESCE($1, title),
      description = COALESCE($2, description),
      category = COALESCE($3, category),
      date = COALESCE($4, date),
      location = COALESCE($5, location),
      total_seats = COALESCE($6, total_seats),
      available_seats = COALESCE($7, available_seats),
      price = COALESCE($8, price),
      updated_at = NOW()

    WHERE id = $9
    RETURNING *
    `,
    [
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      available_seats ?? null,
      price ?? null,
      id,
    ],
  );

  return result.rows[0] ?? null;
};

const deleteEventById = async (id: string) => {
  const result = await pool.query(
    `
    DELETE FROM events
    WHERE id = $1
    RETURNING *
    `,
    [id],
  );

  return result.rows[0] ?? null;
};

export const eventRepository = {
  insertEvent,
  findAllEvents,
  findEventByID,
  updateEventById,
  deleteEventById,
};
