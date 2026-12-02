import { eventRepository } from "./event.repository";
import AppError from "../../middlewares/AppError";
const CREATE_FIELDS = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
];
const UPDATE_FIELDS = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
];
const createEventIntoDB = async (payload, organizerId) => {
    for (const field of CREATE_FIELDS) {
        if (payload[field] === undefined || payload[field] === null) {
            throw new AppError(400, `${field} is required`);
        }
    }
    if (Number(payload.total_seats) <= 0) {
        throw new AppError(400, "total_seats must be greater than 0");
    }
    if (Number(payload.price) < 0) {
        throw new AppError(400, "price must be 0 or greater");
    }
    const result = await eventRepository.insertEvent(payload, organizerId);
    return result;
};
const getAllEventsFromDB = (search) => {
    return eventRepository.findAllEvents(search);
};
const getSingleEventFromDB = async (id) => {
    const result = await eventRepository.findEventByID(id);
    if (!result) {
        throw new AppError(404, "Event not found");
    }
    return result;
};
const updateSingleEventFromDB = async (payload, id, userId) => {
    const existing = await eventRepository.findEventByID(id);
    if (!existing) {
        throw new AppError(404, "Event not found");
    }
    if (Number(existing.organizer_id) !== Number(userId)) {
        throw new AppError(403, "Forbidden: You don't own this event");
    }
    const updates = {};
    for (const field of UPDATE_FIELDS) {
        if (payload[field] !== undefined) {
            updates[field] = payload[field];
        }
    }
    if (Object.keys(updates).length === 0) {
        throw new AppError(400, "At least one field is required to update");
    }
    if (updates.total_seats !== undefined) {
        const totalSeats = Number(updates.total_seats);
        if (totalSeats <= 0) {
            throw new AppError(400, "total_seats must be greater than 0");
        }
        const sold = await eventRepository.countSoldTickets(id);
        const availableSeats = totalSeats - sold;
        if (availableSeats < 0) {
            throw new AppError(400, "total_seats cannot be lower than tickets already sold");
        }
        updates.total_seats = totalSeats;
        updates.available_seats = availableSeats;
    }
    if (updates.price !== undefined && Number(updates.price) < 0) {
        throw new AppError(400, "price must be 0 or greater");
    }
    const result = await eventRepository.updateEventById(updates, id);
    if (!result) {
        throw new AppError(404, "Event not found");
    }
    return result;
};
const deleteEventFromDB = async (id, userId) => {
    const existing = await eventRepository.findEventByID(id);
    if (!existing) {
        throw new AppError(404, "Event not found");
    }
    if (Number(existing.organizer_id) !== Number(userId)) {
        throw new AppError(403, "Forbidden: You don't own this event");
    }
    const confirmedBookings = await eventRepository.countConfirmedBookings(id);
    if (confirmedBookings > 0) {
        throw new AppError(400, "Event has confirmed bookings and cannot be deleted");
    }
    await eventRepository.deleteEventById(id);
    return null;
};
export const eventService = {
    createEventIntoDB,
    getAllEventsFromDB,
    getSingleEventFromDB,
    updateSingleEventFromDB,
    deleteEventFromDB,
};
//# sourceMappingURL=event.service.js.map