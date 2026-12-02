import type { Response } from "express";
type TResponse<T> = {
    statusCode: number;
    success: boolean;
    message: string;
    data?: T;
    errors?: unknown;
};
declare function sendResponse<T>(res: Response, payload: TResponse<T>): void;
export default sendResponse;
//# sourceMappingURL=sendResponse.d.ts.map