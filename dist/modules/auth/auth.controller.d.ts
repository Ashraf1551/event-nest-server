import type { Request, Response } from "express";
declare const createUser: (req: Request, res: Response) => Promise<void>;
declare const loginUser: (req: Request, res: Response) => Promise<void>;
export declare const authController: {
    createUser: typeof createUser;
    loginUser: typeof loginUser;
};
export {};
//# sourceMappingURL=auth.controller.d.ts.map