import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { USER_ROLE } from "../../types/types";
const router = Router();
router.post("/", authMiddleware.verifyToken, authMiddleware.authorizedRoles(USER_ROLE.attendee, USER_ROLE.organizer), bookingController.createBooking);
router.get("/", authMiddleware.verifyToken, authMiddleware.authorizedRoles(USER_ROLE.attendee, USER_ROLE.organizer), bookingController.getUserBookings);
router.patch("/:id/cancel", authMiddleware.verifyToken, authMiddleware.authorizedRoles(USER_ROLE.attendee, USER_ROLE.organizer), bookingController.cancelBooking);
export const bookingRoute = router;
//# sourceMappingURL=booking.route.js.map