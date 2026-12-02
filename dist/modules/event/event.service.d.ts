import type { IEvent, TUpdateEvent } from "./event.interface";
declare const createEventIntoDB: (payload: IEvent, organizerId: string) => Promise<any>;
declare const getAllEventsFromDB: (search?: string) => Promise<any[]>;
declare const getSingleEventFromDB: (id: string) => Promise<any>;
declare const updateSingleEventFromDB: (payload: TUpdateEvent, id: string, userId: string) => Promise<any>;
declare const deleteEventFromDB: (id: string, userId: string) => Promise<null>;
export declare const eventService: {
    createEventIntoDB: typeof createEventIntoDB;
    getAllEventsFromDB: typeof getAllEventsFromDB;
    getSingleEventFromDB: typeof getSingleEventFromDB;
    updateSingleEventFromDB: typeof updateSingleEventFromDB;
    deleteEventFromDB: typeof deleteEventFromDB;
};
export {};
//# sourceMappingURL=event.service.d.ts.map