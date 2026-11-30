import { stringify } from "node:querystring";
import { jwtHelper } from "../../utils/jwtHerlper";
import { passwordHelper } from "../../utils/passwordHelper";
import type { IUser } from "./auth.interface";
import { authRepository } from "./auth.repository";

const createUserIntoDB = async (payload: IUser) => {
  const result = await authRepository.insertUser(payload);

  return result;
};

const loginUserIntoDB = async (payload: {
  email: string;
  password: string;
}) => {
  const { email, password } = payload;

  // Find user
  const user = await authRepository.findUserByEmail(email);

  if (!user) {
    throw new Error("Invalid Email or Password");
  }

  // Verify password
  const isPasswordMatched = await passwordHelper.comparePassword(
    password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new Error("Invalid Email or Password");
  }

  // Generate JWT
  const jwtPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const token = jwtHelper.generateToken({ jwtPayload });

  delete user.password;

  return {
    user,
    token,
  };
};

export const authService = {
  createUserIntoDB,
  loginUserIntoDB,
};
