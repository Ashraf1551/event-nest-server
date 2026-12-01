import type { JwtPayload, SignOptions } from "jsonwebtoken";
import jwt from "jsonwebtoken";
import config from "../config/env";

const generateToken = (payload: JwtPayload) => {
  const options: SignOptions = {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
  };

  return jwt.sign(payload, config.jwt_secret, options);
};

const verifyToken = (token: string) => {
  return jwt.verify(token, config.jwt_secret);
};

export const jwtHelper = {
  generateToken,
  verifyToken,
};
