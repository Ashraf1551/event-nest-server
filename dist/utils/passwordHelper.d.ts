declare const hashPassword: (plainPassword: string) => Promise<string>;
declare const comparePassword: (plainPassword: string, hashPassword: string) => Promise<boolean>;
export declare const passwordHelper: {
    hashPassword: typeof hashPassword;
    comparePassword: typeof comparePassword;
};
export {};
//# sourceMappingURL=passwordHelper.d.ts.map