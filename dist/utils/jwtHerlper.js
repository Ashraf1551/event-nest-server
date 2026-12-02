import jwt from "jsonwebtoken";
import config from "../config/env";
const generateToken = (payload) => {
    return jwt.sign(payload, config.jwt_secret, {
        expiresIn: "7d",
    });
};
const verifyToken = (token) => {
    return jwt.verify(token, config.jwt_secret);
};
export const jwtHelper = {
    generateToken,
    verifyToken,
};
//# sourceMappingURL=jwtHerlper.js.map