import AppError from "./AppError";
export const notFoundHandler = (req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
};
const errorHandler = (error, req, res, next) => {
    const statusCode = error instanceof AppError ? error.statusCode : 500;
    const message = error instanceof AppError ? error.message : "Internal Server Error";
    res.status(statusCode).json({
        success: false,
        message,
    });
};
export default errorHandler;
//# sourceMappingURL=error.middleware.js.map