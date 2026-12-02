import type { IEvent } from "./event.interface";
declare const insertEvent: (payload: IEvent, organizerId: string) => Promise<any>;
declare const findAllEvents: (search?: string) => Promise<any[]>;
declare const findEventByID: (id: string) => Promise<any>;
declare const countSoldTickets: (eventId: string) => Promise<number>;
declare const countConfirmedBookings: (eventId: string) => Promise<number>;
declare const updateEventById: (payload: Record<string, unknown>, id: string) => Promise<any>;
declare const deleteEventById: (id: string) => Promise<any>;
export declare const eventRepository: {
    insertEvent: typeof insertEvent;
    findAllEvents: typeof findAllEvents;
    findEventByID: typeof findEventByID;
    countSoldTickets: typeof countSoldTickets;
    countConfirmedBookings: typeof countConfirmedBookings;
    updateEventById: typeof updateEventById;
    deleteEventById: typeof deleteEventById;
};
export {};
//# sourceMappingURL=event.repository.d.ts.map