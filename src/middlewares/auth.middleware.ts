import type { NextFunction, Request, Response } from "express";
import { jwtHelper } from "../utils/jwtHerlper";
import type { JwtPayload } from "jsonwebtoken";
import type { Role } from "../types/types";

const verifyToken = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new Error("Access denied! Token not found!");
    }

    const decoded = jwtHelper.verifyToken(authHeader);

    req.user = decoded as JwtPayload;

    next();
  } catch (error) {
    next(error);
  }
};

const authorizedRoles = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new Error("Forbidden: You don't have access!");
    }

    next();
  };
};

export const authMiddleware = { verifyToken, authorizedRoles };
