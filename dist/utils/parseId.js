import AppError from "../middlewares/AppError";
const parseId = (id) => {
    const parsedId = Number(id);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
        throw new AppError(400, "Invalid id");
    }
    return parsedId;
};
//# sourceMappingURL=parseId.js.map