
import express from "express";
import config from "./config/env";
const app = express();

app.get("/", (req, res) => {
//   res.send('Hello World!')
  res.status(200).json({
    success: true,
    message: "Event Nest Server",
    author: "Ashraf",
  });
});

export default app
