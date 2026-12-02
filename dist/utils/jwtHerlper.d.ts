import type { JwtPayload } from "jsonwebtoken";
declare const generateToken: (payload: JwtPayload) => string;
declare const verifyToken: (token: string) => string | JwtPayload;
export declare const jwtHelper: {
    generateToken: typeof generateToken;
    verifyToken: typeof verifyToken;
};
export {};
//# sourceMappingURL=jwtHerlper.d.ts.map