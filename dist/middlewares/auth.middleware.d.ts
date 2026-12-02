import type { NextFunction, Request, Response } from "express";
import type { Role } from "../types/types";
declare const verifyToken: (req: Request, res: Response, next: NextFunction) => void;
declare const authorizedRoles: (...roles: Role[]) => (req: Request, res: Response, next: NextFunction) => void;
export declare const authMiddleware: {
    verifyToken: typeof verifyToken;
    authorizedRoles: typeof authorizedRoles;
};
export {};
//# sourceMappingURL=auth.middleware.d.ts.map