import type { Response } from "express";
import { eventRepository } from "./event.repository";
import type { IEvent } from "./event.interface";

const createEventIntoDB = async (payload: IEvent, organizerId: number) => {
  const result = await eventRepository.insertEvent(payload, organizerId);

  return result;
};

const getAllEventsFromDB = (search?: string) => {
  return eventRepository.findAllEvents(search);
};

const getSingleEventFromDB = async (id: string) => {
  const result = await eventRepository.findEventByID(id);

  if (!result) {
    throw new Error("Event not found");
  }

  return result;
};

const updateSingleEventFromDB = async (
  payload: Partial<IEvent>,
  id: string,
) => {
  const result = await eventRepository.updateEventById(payload, id);

  if (!result) {
    throw new Error("Event not found");
  }

  return result;
};

const deleteEventFromDB = async (id: string) => {
  const result = await eventRepository.deleteEventById(id);

  if (!result) {
    throw new Error("Event not found");
  }

  return result;
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventFromDB,
  updateSingleEventFromDB,
  deleteEventFromDB,
};
