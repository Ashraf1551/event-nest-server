import express from "express";
import config from "./config/env";
import sendResponse from "./utils/sendResponse";
const app = express();

app.get("/", (req, res) => {
  // res.send('Hello World!')
  // res.status(200).json({
  //   success: true,
  //   message: "Event Nest Server",
  //   author: "Ashraf",
  // });

  sendResponse(res, {
    statusCode: 200,
    success:true,
    message:"Event Nest Server",
  })
});

app.listen(config.port, () => {
  console.log(`Example app listening on port ${config.port}`);
});
