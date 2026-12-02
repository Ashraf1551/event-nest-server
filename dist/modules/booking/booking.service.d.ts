declare const createBookingIntoDB: (payload: any, userId: string) => Promise<any>;
declare const getUserBookingsFromDB: (userId: string) => Promise<any[]>;
declare const cancelBookingFromDB: (id: string, userId: string) => Promise<any>;
export declare const bookingService: {
    createBookingIntoDB: typeof createBookingIntoDB;
    getUserBookingsFromDB: typeof getUserBookingsFromDB;
    cancelBookingFromDB: typeof cancelBookingFromDB;
};
export {};
//# sourceMappingURL=booking.service.d.ts.map