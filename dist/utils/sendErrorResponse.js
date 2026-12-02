import AppError from "../middlewares/AppError";
import sendResponse from "./sendResponse";
const sendErrorResponse = (res, error) => {
    const isKnown = error instanceof AppError;
    const statusCode = isKnown ? error.statusCode : 500;
    const message = isKnown ? error.message : "Internal Server Error";
    sendResponse(res, {
        statusCode,
        success: false,
        message,
        errors: [{ field: "", message }],
    });
};
export default sendErrorResponse;
//# sourceMappingURL=sendErrorResponse.js.map