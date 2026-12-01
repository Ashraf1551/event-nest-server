import type { Request, Response } from "express";
import { bookingService } from "./booking.service";
import sendResponse from "../../utils/sendResponse";
import sendErrorResponse from "../../utils/sendErrorResponse";

const createBooking = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.createBookingIntoDB(
      req.body,
      req.user?.id,
    );

    sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error: any) {
    sendErrorResponse(res, error);
  }
};

const getUserBookings = async (req: Request, res: Response) => {
  try {
    const result = await bookingService.getUserBookingsFromDB(req.user?.id);

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error: any) {
    sendErrorResponse(res, error);
  }
};

const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await bookingService.cancelBookingFromDB(
      id as string,
      req.user?.id,
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error: any) {
    sendErrorResponse(res, error);
  }
};

export const bookingController = {
  createBooking,
  getUserBookings,
  cancelBooking,
};
