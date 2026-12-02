import { jwtHelper } from "../../utils/jwtHerlper";
import { passwordHelper } from "../../utils/passwordHelper";
import { authRepository } from "./auth.repository";
import AppError from "../../middlewares/AppError";
const createUserIntoDB = async (payload) => {
    const { name, email, password, role } = payload;
    if (!name || !email || !password) {
        throw new AppError(400, "Name, email and password are required");
    }
    if (role && role !== "attendee" && role !== "organizer") {
        throw new AppError(400, "Role must be either attendee or organizer");
    }
    try {
        return await authRepository.insertUser(payload);
    }
    catch (error) {
        if (error.code === "23505") {
            throw new AppError(409, "Email already registered");
        }
        throw error;
    }
};
const loginUserIntoDB = async (payload) => {
    const { email, password } = payload;
    if (!email || !password) {
        throw new AppError(400, "Email and password are required");
    }
    const user = await authRepository.findUserByEmail(email);
    if (!user) {
        throw new AppError(401, "Invalid email or password");
    }
    const isPasswordMatched = await passwordHelper.comparePassword(password, user.password);
    if (!isPasswordMatched) {
        throw new AppError(401, "Invalid email or password");
    }
    const jwtPayload = {
        id: user.id,
        role: user.role,
    };
    const token = jwtHelper.generateToken(jwtPayload);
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
//# sourceMappingURL=auth.service.js.map