import type { Request, Response } from "express";
import { eventService } from "./event.service";
import sendResponse from "../../utils/sendResponse";
import sendErrorResponse from "../../utils/sendErrorResponse";
import parseId from "../../utils/parseId";

const createEvent = async (req: Request, res: Response) => {
  try {
    const result = await eventService.createEventIntoDB(
      req.body,
      req.user?.id,
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    sendErrorResponse(res, error);
  }
};

const getAllEvents = async (req: Request, res: Response) => {
  try {
    const search = req.query.search as string | undefined;

    const result = await eventService.getAllEventsFromDB(search);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendErrorResponse(res, error);
  }
};

const getSingleEvent = async (req: Request, res: Response) => {
  try {
    const id = parseId(req.params.id);

    const result = await eventService.getSingleEventFromDB(id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendErrorResponse(res, error);
  }
};

const updateSingleEvent = async (req: Request, res: Response) => {
  try {
    const id = parseId(req.params.id);

    const result = await eventService.updateSingleEventFromDB(
      req.body,
      id,
      req.user?.id,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error: any) {
    sendErrorResponse(res, error);
  }
};

const deleteEvent = async (req: Request, res: Response) => {
  try {
    const id = parseId(req.params.id);

    const result = await eventService.deleteEventFromDB(id, req.user?.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event deleted successfully",
      data: result,
    });
  } catch (error: any) {
    sendErrorResponse(res, error);
  }
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateSingleEvent,
  deleteEvent,
};
