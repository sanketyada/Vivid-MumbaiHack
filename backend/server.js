import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

import { app } from "./app.js";
const Port = process.env.PORT;
// import connectDB from "./db/index.js";

// connectDB()
//   .then((result) => {
//     const Port = process.env.PORT;
//   })
//   .catch((err) => {
//     console.log("Mongo Db Connection Faild", err);
// });

app.listen(Port || 8000, () => {
  console.log(`Server is running at port ${Port}`);
});
