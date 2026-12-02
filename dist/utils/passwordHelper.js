import bcrypt from "bcrypt";
const hashPassword = async (plainPassword) => {
    return await bcrypt.hash(plainPassword, 10);
};
const comparePassword = async (plainPassword, hashPassword) => {
    return await bcrypt.compare(plainPassword, hashPassword);
};
export const passwordHelper = {
    hashPassword,
    comparePassword,
};
//# sourceMappingURL=passwordHelper.js.map