import type { IUser } from "./auth.interface";
declare const createUserIntoDB: (payload: IUser) => Promise<any>;
declare const loginUserIntoDB: (payload: {
    email: string;
    password: string;
}) => Promise<{
    user: any;
    token: string;
}>;
export declare const authService: {
    createUserIntoDB: typeof createUserIntoDB;
    loginUserIntoDB: typeof loginUserIntoDB;
};
export {};
//# sourceMappingURL=auth.service.d.ts.map