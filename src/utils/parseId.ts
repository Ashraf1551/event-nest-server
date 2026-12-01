import AppError from "../middlewares/AppError";

const parseId = (id: unknown) => {
  if (typeof id !== "string" || !/^\d+$/.test(id) || Number(id) <= 0) {
    throw new AppError(400, "Invalid id");
  }

  return id;
};

export default parseId;
