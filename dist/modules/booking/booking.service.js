import { bookingRepository } from "./booking.repository";
import AppError from "../../middlewares/AppError";
import parseId from "../../utils/parseId";
const createBookingIntoDB = async (payload, userId) => {
    const event_id = payload?.event_id;
    const tickets_booked = payload?.tickets_booked;
    if (event_id === undefined || event_id === null) {
        throw new AppError(400, "event_id is required");
    }
    if (tickets_booked === undefined ||
        !Number.isInteger(Number(tickets_booked)) ||
        Number(tickets_booked) < 1) {
        throw new AppError(400, "tickets_booked must be at least 1");
    }
    const event = await bookingRepository.findEventById(Number(event_id));
    if (!event) {
        throw new AppError(404, "Event not found");
    }
    if (Number(event.organizer_id) === Number(userId)) {
        throw new AppError(403, "Organizers cannot book their own event");
    }
    if (new Date(event.date) < new Date()) {
        throw new AppError(400, "Event has already passed");
    }
    if (event.available_seats < Number(tickets_booked)) {
        throw new AppError(400, "Insufficient available seats for this event");
    }
    const total_price = Math.round(Number(event.price) * Number(tickets_booked) * 100) / 100;
    const updated = await bookingRepository.updateAvailableSeats(Number(event.id), Number(tickets_booked));
    if (!updated) {
        throw new AppError(400, "Insufficient available seats for this event");
    }
    const result = await bookingRepository.insertBooking(Number(event.id), Number(userId), Number(tickets_booked), total_price);
    return result;
};
const getUserBookingsFromDB = async (userId) => {
    return bookingRepository.findUserBookings(Number(userId));
};
const cancelBookingFromDB = async (id, userId) => {
    const bookingId = parseId(id);
    const booking = await bookingRepository.findBookingById(bookingId);
    if (!booking) {
        throw new AppError(404, "Booking not found");
    }
    if (Number(booking.attendee_id) !== Number(userId)) {
        throw new AppError(403, "Forbidden: You don't own this booking");
    }
    if (booking.status === "cancelled") {
        throw new AppError(409, "Booking is already cancelled");
    }
    if (new Date(booking.event_date) < new Date()) {
        throw new AppError(400, "Cannot cancel a booking after the event has started");
    }
    const result = await bookingRepository.updateBookingStatus(bookingId);
    await bookingRepository.restoreAvailableSeats(Number(booking.event_id), Number(booking.tickets_booked));
    return result;
};
export const bookingService = {
    createBookingIntoDB,
    getUserBookingsFromDB,
    cancelBookingFromDB,
};
//# sourceMappingURL=booking.service.js.map