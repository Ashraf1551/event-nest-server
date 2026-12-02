import type { Request, Response } from "express";
declare const createEvent: (req: Request, res: Response) => Promise<void>;
declare const getAllEvents: (req: Request, res: Response) => Promise<void>;
declare const getSingleEvent: (req: Request, res: Response) => Promise<void>;
declare const updateSingleEvent: (req: Request, res: Response) => Promise<void>;
declare const deleteEvent: (req: Request, res: Response) => Promise<void>;
export declare const eventController: {
    createEvent: typeof createEvent;
    getAllEvents: typeof getAllEvents;
    getSingleEvent: typeof getSingleEvent;
    updateSingleEvent: typeof updateSingleEvent;
    deleteEvent: typeof deleteEvent;
};
export {};
//# sourceMappingURL=event.controller.d.ts.map