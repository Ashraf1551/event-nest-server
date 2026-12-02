declare const findEventById: (id: string | number) => Promise<any>;
declare const updateAvailableSeats: (eventId: number, ticketsBooked: number) => Promise<any>;
declare const insertBooking: (eventId: number, userId: string | number, ticketsBooked: number, totalPrice: number) => Promise<any>;
declare const findBookingById: (id: string) => Promise<any>;
declare const updateBookingStatus: (id: string) => Promise<any>;
declare const restoreAvailableSeats: (eventId: number, ticketsBooked: number) => Promise<void>;
declare const findUserBookings: (userId: string | number) => Promise<any[]>;
export declare const bookingRepository: {
    findEventById: typeof findEventById;
    updateAvailableSeats: typeof updateAvailableSeats;
    insertBooking: typeof insertBooking;
    findBookingById: typeof findBookingById;
    updateBookingStatus: typeof updateBookingStatus;
    restoreAvailableSeats: typeof restoreAvailableSeats;
    findUserBookings: typeof findUserBookings;
};
export {};
//# sourceMappingURL=booking.repository.d.ts.map