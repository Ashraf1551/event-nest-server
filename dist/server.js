
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    

// src/app.ts
import express from "express";

// src/modules/auth/auth.route.ts
import { Router } from "express";

// src/utils/jwtHerlper.ts
import jwt from "jsonwebtoken";

// src/config/env.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env")
});
var config = {
  port: process.env.PORT,
  connection_string: process.env.DATABASE_URL,
  jwt_secret: process.env.JWT_SECRET
};
var env_default = config;

// src/utils/jwtHerlper.ts
var generateToken = (payload) => {
  return jwt.sign(payload, env_default.jwt_secret, {
    expiresIn: "7d"
  });
};
var verifyToken = (token) => {
  return jwt.verify(token, env_default.jwt_secret);
};
var jwtHelper = {
  generateToken,
  verifyToken
};

// src/utils/passwordHelper.ts
import bcrypt from "bcrypt";
var hashPassword = async (plainPassword) => {
  return await bcrypt.hash(plainPassword, 10);
};
var comparePassword = async (plainPassword, hashPassword2) => {
  return await bcrypt.compare(plainPassword, hashPassword2);
};
var passwordHelper = {
  hashPassword,
  comparePassword
};

// src/config/db.ts
import { Pool } from "pg";
var pool = new Pool({
  connectionString: env_default.connection_string
});
var initDB = async () => {
  try {
    await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,

      role VARCHAR(20) NOT NULL DEFAULT 'attendee'
        CHECK (role IN ('attendee', 'organizer')),

      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
    await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category VARCHAR(50) NOT NULL,
      date TIMESTAMPTZ NOT NULL,
      location TEXT NOT NULL,

      total_seats INT NOT NULL CHECK (total_seats > 0),
      available_seats INT NOT NULL
        CHECK (
          available_seats >= 0
          AND available_seats <= total_seats
        ),

      price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),

      organizer_id INT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
    await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,

      event_id INT NOT NULL
        REFERENCES events(id) ON DELETE CASCADE,

      attendee_id INT NOT NULL
        REFERENCES users(id) ON DELETE CASCADE,

      tickets_booked INT NOT NULL
        CHECK (tickets_booked > 0),

      total_price NUMERIC(10, 2) NOT NULL
        CHECK (total_price >= 0),

      status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),

      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
    const time = await pool.query("SELECT NOW()");
    console.log("Database connected successfully:", time.rows[0].now);
  } catch (error) {
    console.error("Database Initialization Failed:", error);
    throw error;
  }
};

// src/modules/auth/auth.repository.ts
var insertUser = async (payload) => {
  const { name, email, password, role } = payload;
  const hashedPassword = await passwordHelper.hashPassword(password);
  const result = await pool.query(
    `
      INSERT INTO users(name, email, password, role)
      VALUES($1, $2, $3, COALESCE($4, 'attendee'))
      RETURNING *
    `,
    [name, email, hashedPassword, role]
  );
  delete result.rows[0].password;
  return result.rows[0];
};
var findUserByEmail = async (email) => {
  const result = await pool.query(
    `
    SELECT id, name, email, password, role
    FROM users
    WHERE email = $1
    `,
    [email]
  );
  return result.rows[0] ?? null;
};
var authRepository = {
  insertUser,
  findUserByEmail
};

// src/middlewares/AppError.ts
var AppError = class extends Error {
  statusCode;
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
    Error.captureStackTrace(this, this.constructor);
  }
};
var AppError_default = AppError;

// src/modules/auth/auth.service.ts
var createUserIntoDB = async (payload) => {
  const { name, email, password, role } = payload;
  if (!name || !email || !password) {
    throw new AppError_default(400, "Name, email and password are required");
  }
  if (role && role !== "attendee" && role !== "organizer") {
    throw new AppError_default(400, "Role must be either attendee or organizer");
  }
  try {
    return await authRepository.insertUser(payload);
  } catch (error) {
    if (error.code === "23505") {
      throw new AppError_default(409, "Email already registered");
    }
    throw error;
  }
};
var loginUserIntoDB = async (payload) => {
  const { email, password } = payload;
  if (!email || !password) {
    throw new AppError_default(400, "Email and password are required");
  }
  const user = await authRepository.findUserByEmail(email);
  if (!user) {
    throw new AppError_default(401, "Invalid email or password");
  }
  const isPasswordMatched = await passwordHelper.comparePassword(
    password,
    user.password
  );
  if (!isPasswordMatched) {
    throw new AppError_default(401, "Invalid email or password");
  }
  const jwtPayload = {
    id: user.id,
    role: user.role
  };
  const token = jwtHelper.generateToken(jwtPayload);
  delete user.password;
  return {
    user,
    token
  };
};
var authService = {
  createUserIntoDB,
  loginUserIntoDB
};

// src/utils/sendResponse.ts
function sendResponse(res, payload) {
  const { statusCode, success, message, data, errors } = payload;
  const body = {
    success,
    message
  };
  if (success) {
    body.data = data ?? null;
  } else if (errors !== void 0) {
    body.errors = errors;
  }
  res.status(statusCode).json(body);
}
var sendResponse_default = sendResponse;

// src/utils/sendErrorResponse.ts
var sendErrorResponse = (res, error) => {
  const isKnown = error instanceof AppError_default;
  const statusCode = isKnown ? error.statusCode : 500;
  const message = isKnown ? error.message : "Internal Server Error";
  sendResponse_default(res, {
    statusCode,
    success: false,
    message,
    errors: [{ field: "", message }]
  });
};
var sendErrorResponse_default = sendErrorResponse;

// src/modules/auth/auth.controller.ts
var createUser = async (req, res) => {
  try {
    const result = await authService.createUserIntoDB(req.body);
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result
    });
  } catch (error) {
    sendErrorResponse_default(res, error);
  }
};
var loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.loginUserIntoDB({
      email,
      password
    });
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Login successful",
      data: { token, user }
    });
  } catch (error) {
    sendErrorResponse_default(res, error);
  }
};
var authController = {
  createUser,
  loginUser
};

// src/modules/auth/auth.route.ts
var router = Router();
router.post("/signup", authController.createUser);
router.post("/login", authController.loginUser);
var authRoute = router;

// src/modules/event/event.route.ts
import { Router as Router2 } from "express";

// src/modules/event/event.repository.ts
var insertEvent = async (payload, organizerId) => {
  const { title, description, category, date, location, total_seats, price } = payload;
  const result = await pool.query(
    `
    INSERT INTO events(title, description, category, date, location, total_seats, available_seats, price, organizer_id)
    VALUES($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId
    ]
  );
  return result.rows[0];
};
var findAllEvents = async (search) => {
  if (search) {
    const result2 = await pool.query(
      `
      SELECT * FROM events
      WHERE title ILIKE $1
      OR description ILIKE $1
      ORDER BY created_at DESC
      `,
      [`%${search}%`]
    );
    return result2.rows;
  }
  const result = await pool.query(`
    SELECT * FROM events
    ORDER BY created_at DESC
  `);
  return result.rows;
};
var findEventByID = async (id) => {
  const result = await pool.query(
    `
    SELECT
      e.*,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
    FROM events e
    INNER JOIN users u
    ON e.organizer_id = u.id
    WHERE e.id = $1
    `,
    [id]
  );
  return result.rows[0] ?? null;
};
var countSoldTickets = async (eventId) => {
  const result = await pool.query(
    `
    SELECT COALESCE(SUM(tickets_booked), 0) AS sold
    FROM bookings
    WHERE event_id = $1
    AND status = 'confirmed'
    `,
    [eventId]
  );
  return Number(result.rows[0].sold);
};
var countConfirmedBookings = async (eventId) => {
  const result = await pool.query(
    `
    SELECT COUNT(*) FROM bookings
    WHERE event_id = $1
    AND status = 'confirmed'
    `,
    [eventId]
  );
  return Number(result.rows[0].count);
};
var updateEventById = async (payload, id) => {
  const columns = Object.keys(payload);
  if (columns.length === 0) {
    return null;
  }
  const setClause = columns.map((column, index) => `${column} = $${index + 1}`).join(", ");
  const values = columns.map((column) => payload[column]);
  const result = await pool.query(
    `
    UPDATE events
    SET ${setClause}, updated_at = NOW()
    WHERE id = $${columns.length + 1}
    RETURNING *
    `,
    [...values, id]
  );
  return result.rows[0] ?? null;
};
var deleteEventById = async (id) => {
  const result = await pool.query(
    `
    DELETE FROM events
    WHERE id = $1
    RETURNING *
    `,
    [id]
  );
  return result.rows[0] ?? null;
};
var eventRepository = {
  insertEvent,
  findAllEvents,
  findEventByID,
  countSoldTickets,
  countConfirmedBookings,
  updateEventById,
  deleteEventById
};

// src/modules/event/event.service.ts
var CREATE_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price"
];
var UPDATE_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price"
];
var createEventIntoDB = async (payload, organizerId) => {
  for (const field of CREATE_FIELDS) {
    if (payload[field] === void 0 || payload[field] === null) {
      throw new AppError_default(400, `${field} is required`);
    }
  }
  if (Number(payload.total_seats) <= 0) {
    throw new AppError_default(400, "total_seats must be greater than 0");
  }
  if (Number(payload.price) < 0) {
    throw new AppError_default(400, "price must be 0 or greater");
  }
  const result = await eventRepository.insertEvent(payload, organizerId);
  return result;
};
var getAllEventsFromDB = (search) => {
  return eventRepository.findAllEvents(search);
};
var getSingleEventFromDB = async (id) => {
  const result = await eventRepository.findEventByID(id);
  if (!result) {
    throw new AppError_default(404, "Event not found");
  }
  return result;
};
var updateSingleEventFromDB = async (payload, id, userId) => {
  const existing = await eventRepository.findEventByID(id);
  if (!existing) {
    throw new AppError_default(404, "Event not found");
  }
  if (Number(existing.organizer_id) !== Number(userId)) {
    throw new AppError_default(403, "Forbidden: You don't own this event");
  }
  const updates = {};
  for (const field of UPDATE_FIELDS) {
    if (payload[field] !== void 0) {
      updates[field] = payload[field];
    }
  }
  if (Object.keys(updates).length === 0) {
    throw new AppError_default(400, "At least one field is required to update");
  }
  if (updates.total_seats !== void 0) {
    const totalSeats = Number(updates.total_seats);
    if (totalSeats <= 0) {
      throw new AppError_default(400, "total_seats must be greater than 0");
    }
    const sold = await eventRepository.countSoldTickets(id);
    const availableSeats = totalSeats - sold;
    if (availableSeats < 0) {
      throw new AppError_default(
        400,
        "total_seats cannot be lower than tickets already sold"
      );
    }
    updates.total_seats = totalSeats;
    updates.available_seats = availableSeats;
  }
  if (updates.price !== void 0 && Number(updates.price) < 0) {
    throw new AppError_default(400, "price must be 0 or greater");
  }
  const result = await eventRepository.updateEventById(updates, id);
  if (!result) {
    throw new AppError_default(404, "Event not found");
  }
  return result;
};
var deleteEventFromDB = async (id, userId) => {
  const existing = await eventRepository.findEventByID(id);
  if (!existing) {
    throw new AppError_default(404, "Event not found");
  }
  if (Number(existing.organizer_id) !== Number(userId)) {
    throw new AppError_default(403, "Forbidden: You don't own this event");
  }
  const confirmedBookings = await eventRepository.countConfirmedBookings(id);
  if (confirmedBookings > 0) {
    throw new AppError_default(400, "Event has confirmed bookings and cannot be deleted");
  }
  await eventRepository.deleteEventById(id);
  return null;
};
var eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateSingleEventFromDB,
  deleteEventFromDB
};

// src/modules/event/event.controller.ts
var createEvent = async (req, res) => {
  try {
    const result = await eventService.createEventIntoDB(
      req.body,
      req.user?.id
    );
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result
    });
  } catch (error) {
    sendErrorResponse_default(res, error);
  }
};
var getAllEvents = async (req, res) => {
  try {
    const search = req.query.search;
    const result = await eventService.getAllEventsFromDB(search);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result
    });
  } catch (error) {
    sendErrorResponse_default(res, error);
  }
};
var getSingleEvent = async (req, res) => {
  try {
    const id = req.params.id;
    const result = await eventService.getSingleEventFromDB(id);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result
    });
  } catch (error) {
    sendErrorResponse_default(res, error);
  }
};
var updateSingleEvent = async (req, res) => {
  try {
    const id = req.params.id;
    const result = await eventService.updateSingleEventFromDB(
      req.body,
      id,
      req.user?.id
    );
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result
    });
  } catch (error) {
    sendErrorResponse_default(res, error);
  }
};
var deleteEvent = async (req, res) => {
  try {
    const id = req.params.id;
    const result = await eventService.deleteEventFromDB(id, req.user?.id);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: result
    });
  } catch (error) {
    sendErrorResponse_default(res, error);
  }
};
var eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateSingleEvent,
  deleteEvent
};

// src/middlewares/auth.middleware.ts
var verifyToken2 = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new AppError_default(401, "Access denied! Token not found!");
    }
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : authHeader;
    if (!token) {
      throw new AppError_default(401, "Access denied! Token not found!");
    }
    const decoded = jwtHelper.verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof AppError_default) {
      next(error);
      return;
    }
    next(new AppError_default(401, "Invalid or expired token"));
  }
};
var authorizedRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError_default(403, "Forbidden: You don't have access!");
    }
    next();
  };
};
var authMiddleware = { verifyToken: verifyToken2, authorizedRoles };

// src/types/types.ts
var USER_ROLE = {
  attendee: "attendee",
  organizer: "organizer"
};

// src/modules/event/event.route.ts
var router2 = Router2();
router2.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles(USER_ROLE.organizer),
  eventController.createEvent
);
router2.get("/", eventController.getAllEvents);
router2.get("/:id", eventController.getSingleEvent);
router2.patch(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles(USER_ROLE.organizer),
  eventController.updateSingleEvent
);
router2.delete(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles(USER_ROLE.organizer),
  eventController.deleteEvent
);
var eventRoute = router2;

// src/modules/booking/booking.route.ts
import { Router as Router3 } from "express";

// src/modules/booking/booking.repository.ts
var findEventById = async (id) => {
  const result = await pool.query(
    `
    SELECT * FROM events
    WHERE id = $1
    `,
    [id]
  );
  return result.rows[0] ?? null;
};
var updateAvailableSeats = async (eventId, ticketsBooked) => {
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
    [ticketsBooked, eventId]
  );
  return result.rows[0] ?? null;
};
var insertBooking = async (eventId, userId, ticketsBooked, totalPrice) => {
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
    [eventId, userId, ticketsBooked, totalPrice]
  );
  return result.rows[0];
};
var findBookingById = async (id) => {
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
    [id]
  );
  return result.rows[0] ?? null;
};
var updateBookingStatus = async (id) => {
  const result = await pool.query(
    `
    UPDATE bookings
    SET
      status = 'cancelled',
      updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [id]
  );
  return result.rows[0] ?? null;
};
var restoreAvailableSeats = async (eventId, ticketsBooked) => {
  await pool.query(
    `
    UPDATE events
    SET
      available_seats = available_seats + $1,
      updated_at = NOW()
    WHERE id = $2
    `,
    [ticketsBooked, eventId]
  );
};
var findUserBookings = async (userId) => {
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
    [userId]
  );
  return result.rows;
};
var bookingRepository = {
  findEventById,
  updateAvailableSeats,
  insertBooking,
  findBookingById,
  updateBookingStatus,
  restoreAvailableSeats,
  findUserBookings
};

// src/modules/booking/booking.service.ts
var createBookingIntoDB = async (payload, userId) => {
  const event_id = payload?.event_id;
  const tickets_booked = payload?.tickets_booked;
  if (event_id === void 0 || event_id === null) {
    throw new AppError_default(400, "event_id is required");
  }
  if (tickets_booked === void 0 || !Number.isInteger(Number(tickets_booked)) || Number(tickets_booked) < 1) {
    throw new AppError_default(400, "tickets_booked must be at least 1");
  }
  const event = await bookingRepository.findEventById(Number(event_id));
  if (!event) {
    throw new AppError_default(404, "Event not found");
  }
  if (Number(event.organizer_id) === Number(userId)) {
    throw new AppError_default(403, "Organizers cannot book their own event");
  }
  if (new Date(event.date) < /* @__PURE__ */ new Date()) {
    throw new AppError_default(400, "Event has already passed");
  }
  if (event.available_seats < Number(tickets_booked)) {
    throw new AppError_default(400, "Insufficient available seats for this event");
  }
  const total_price = Math.round(Number(event.price) * Number(tickets_booked) * 100) / 100;
  const updated = await bookingRepository.updateAvailableSeats(
    Number(event.id),
    Number(tickets_booked)
  );
  if (!updated) {
    throw new AppError_default(400, "Insufficient available seats for this event");
  }
  const result = await bookingRepository.insertBooking(
    Number(event.id),
    Number(userId),
    Number(tickets_booked),
    total_price
  );
  return result;
};
var getUserBookingsFromDB = async (userId) => {
  return bookingRepository.findUserBookings(Number(userId));
};
var cancelBookingFromDB = async (id, userId) => {
  const booking = await bookingRepository.findBookingById(id);
  if (!booking) {
    throw new AppError_default(404, "Booking not found");
  }
  if (Number(booking.attendee_id) !== Number(userId)) {
    throw new AppError_default(403, "Forbidden: You don't own this booking");
  }
  if (booking.status === "cancelled") {
    throw new AppError_default(409, "Booking is already cancelled");
  }
  if (new Date(booking.event_date) < /* @__PURE__ */ new Date()) {
    throw new AppError_default(
      400,
      "Cannot cancel a booking after the event has started"
    );
  }
  const result = await bookingRepository.updateBookingStatus(id);
  await bookingRepository.restoreAvailableSeats(
    Number(booking.event_id),
    Number(booking.tickets_booked)
  );
  return result;
};
var bookingService = {
  createBookingIntoDB,
  getUserBookingsFromDB,
  cancelBookingFromDB
};

// src/modules/booking/booking.controller.ts
var createBooking = async (req, res) => {
  try {
    const result = await bookingService.createBookingIntoDB(
      req.body,
      req.user?.id
    );
    sendResponse_default(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result
    });
  } catch (error) {
    sendErrorResponse_default(res, error);
  }
};
var getUserBookings = async (req, res) => {
  try {
    const result = await bookingService.getUserBookingsFromDB(req.user?.id);
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    sendErrorResponse_default(res, error);
  }
};
var cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await bookingService.cancelBookingFromDB(
      id,
      req.user?.id
    );
    sendResponse_default(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });
  } catch (error) {
    sendErrorResponse_default(res, error);
  }
};
var bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking
};

// src/modules/booking/booking.route.ts
var router3 = Router3();
router3.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.createBooking
);
router3.get(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.getUserBookings
);
router3.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.cancelBooking
);
var bookingRoute = router3;

// src/middlewares/error.middleware.ts
var notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
};
var errorHandler = (error, req, res, next) => {
  const statusCode = error instanceof AppError_default ? error.statusCode : 500;
  const message = error instanceof AppError_default ? error.message : "Internal Server Error";
  res.status(statusCode).json({
    success: false,
    message
  });
};
var error_middleware_default = errorHandler;

// src/app.ts
var app = express();
app.use(express.json());
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Event Nest Server",
    author: "Ashraf"
  });
});
app.use(notFoundHandler);
app.use(error_middleware_default);
var app_default = app;

// src/server.ts
var main = async () => {
  try {
    await initDB();
    app_default.listen(env_default.port, () => {
      console.log(`Server is running on port ${env_default.port}`);
    });
  } catch (error) {
    console.error("Server Startup Failed:", error);
    process.exit(1);
  }
};
main();
//# sourceMappingURL=server.js.map