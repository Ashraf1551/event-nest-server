import type { NextFunction, Request, Response } from "express";
import { jwtHelper } from "../utils/jwtHerlper";
import type { JwtPayload } from "jsonwebtoken";
import type { Role } from "../types/types";
import AppError from "./AppError";

const verifyToken = (req: Request, res: Response, next: NextFunction) => {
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

    req.user = decoded as JwtPayload;

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    next(new AppError(401, "Invalid or expired token"));
  }
};

const authorizedRoles = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "Forbidden: You don't have access!");
    }

    next();
  };
};

export const authMiddleware = { verifyToken, authorizedRoles };
