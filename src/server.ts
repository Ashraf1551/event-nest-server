import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";

const main = async () => {
  app.listen(config.port, () => {
    initDB()
    console.log(`Example app listening on port ${config.port}`);
  });
};

main();
