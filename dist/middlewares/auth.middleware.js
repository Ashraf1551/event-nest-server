import { jwtHelper } from "../utils/jwtHerlper";
import AppError from "./AppError";
const verifyToken = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            throw new AppError(401, "Access denied! Token not found!");
        }
        const token = authHeader.startsWith("Bearer ")
            ? authHeader.slice(7)
            : authHeader;
        if (!token) {
            throw new AppError(401, "Access denied! Token not found!");
        }
        const decoded = jwtHelper.verifyToken(token);
        req.user = decoded;
        next();
    }
    catch (error) {
        if (error instanceof AppError) {
            next(error);
            return;
        }
        next(new AppError(401, "Invalid or expired token"));
    }
};
const authorizedRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            throw new AppError(403, "Forbidden: You don't have access!");
        }
        next();
    };
};
export const authMiddleware = { verifyToken, authorizedRoles };
//# sourceMappingURL=auth.middleware.js.map