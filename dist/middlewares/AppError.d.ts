declare class AppError extends Error {
    readonly statusCode: number;
    constructor(statusCode: number, message: string);
}
export default AppError;
//# sourceMappingURL=AppError.d.ts.map