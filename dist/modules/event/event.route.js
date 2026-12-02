import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { USER_ROLE } from "../../types/types";
const router = Router();
router.post("/", authMiddleware.verifyToken, authMiddleware.authorizedRoles(USER_ROLE.organizer), eventController.createEvent);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);
router.patch("/:id", authMiddleware.verifyToken, authMiddleware.authorizedRoles(USER_ROLE.organizer), eventController.updateSingleEvent);
router.delete("/:id", authMiddleware.verifyToken, authMiddleware.authorizedRoles(USER_ROLE.organizer), eventController.deleteEvent);
export const eventRoute = router;
//# sourceMappingURL=event.route.js.map