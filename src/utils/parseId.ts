import AppError from "../middlewares/AppError";

const parseId = (id: string): number => {
  const parsedId = Number(id);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    throw new AppError(400, "Invalid id");
  }

  return parsedId;
};
