import { pool } from "../../config/db";
import { passwordHelper } from "../../utils/passwordHelper";

const insertUser = async (payload: any) => {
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

export const authRepository = {
  insertUser,
};
