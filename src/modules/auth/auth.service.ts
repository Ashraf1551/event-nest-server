import { authRepository } from "./auth.repository";

const createUserIntoDB = async (payload: any) => {
  const result = await authRepository.insertUser(payload);

  return result;
};

export const authService = {
  createUserIntoDB,
};
