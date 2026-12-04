import app from "./app.js";
import { env } from "./config/env.js";

app.listen(env.PORT, () => {
  console.log(`DevOpsHub API running at http://localhost:${env.PORT}`);
});
