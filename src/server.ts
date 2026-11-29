import express from "express";
import config from "./config/env";
const app = express();

app.get("/", (req, res) => {
  // res.send('Hello World!')
  res.status(200).json({
    success: true,
    message: "Event Nest Server",
    author: "Ashraf",
  });
});

app.listen(config.port, () => {
  console.log(`Example app listening on port ${config.port}`);
});
