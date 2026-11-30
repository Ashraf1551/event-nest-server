import { pool } from "../../config/db";
import { passwordHelper } from "../../utils/passwordHelper";
import type { IUser } from "./auth.interface";

const insertUser = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const hashedPassword = await passwordHelper.hashPassword(password);

  const result = await pool.query(
    `
      INSERT INTO users(name, email, password, role)
      VALUES($1, $2, $3, COALESCE($4, 'attendee'))
      RETURNING *
    `,
    [name, email, hashedPassword, role],
  );

  delete result.rows[0].password;
  return result.rows[0];
};

const findUserByEmail = async (email: string) => {
  const result = await pool.query(
    `
    SELECT id, name, email, password, role
    FROM users
    WHERE email = $1
    `,
    [email],
  );

  return result.rows[0] ?? null;
};

export const authRepository = {
  insertUser,
  findUserByEmail,
};
