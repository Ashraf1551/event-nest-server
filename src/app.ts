import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingRoute } from "./modules/booking/booking.route";
import errorHandler, { notFoundHandler } from "./middlewares/error.middleware";
import cors from "cors";
const app: Application = express();

app.use(cors());
app.use(express.json());

app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRoute);
app.use("/api/v1/bookings", bookingRoute);

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Event Nest Server",
    author: "Ashraf",
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
