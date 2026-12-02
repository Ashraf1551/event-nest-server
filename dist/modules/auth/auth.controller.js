import { authService } from "./auth.service";
import sendResponse from "../../utils/sendResponse";
import sendErrorResponse from "../../utils/sendErrorResponse";
const createUser = async (req, res) => {
    try {
        const result = await authService.createUserIntoDB(req.body);
        sendResponse(res, {
            statusCode: 201,
            success: true,
            message: "User registered successfully",
            data: result,
        });
    }
    catch (error) {
        sendErrorResponse(res, error);
    }
};
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        const { user, token } = await authService.loginUserIntoDB({
            email,
            password,
        });
        sendResponse(res, {
            statusCode: 200,
            success: true,
            message: "Login successful",
            data: { token, user },
        });
    }
    catch (error) {
        sendErrorResponse(res, error);
    }
};
export const authController = {
    createUser,
    loginUser,
};
//# sourceMappingURL=auth.controller.js.map