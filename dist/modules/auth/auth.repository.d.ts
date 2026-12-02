import type { IUser } from "./auth.interface";
declare const insertUser: (payload: IUser) => Promise<any>;
declare const findUserByEmail: (email: string) => Promise<any>;
export declare const authRepository: {
    insertUser: typeof insertUser;
    findUserByEmail: typeof findUserByEmail;
};
export {};
//# sourceMappingURL=auth.repository.d.ts.map