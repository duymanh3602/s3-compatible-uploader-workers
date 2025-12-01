import { Hono } from "hono";
import { cors } from "hono/cors";

import Get from "./routes/get";
import Patch from "./routes/patch";
import Put from "./routes/put";
import Delete from "./routes/delete";

import MpuCreate from "./routes/mpu/create";
import MpuParts from "./routes/mpu/parts";
import MpuAbort from "./routes/mpu/abort";
import MpuComplete from "./routes/mpu/complete";
import MpuSupport from "./routes/mpu/support";

import checkHeader from "./middleware/checkHeader";

const app = new Hono<{
  Bindings: {
    AUTH_KEY_SECRET: string;
    PRIVATE_BUCKET?: string;
    MINIO_ENDPOINT: string;
    MINIO_REGION?: string;
    MINIO_ACCESS_KEY: string;
    MINIO_SECRET_KEY: string;
    MINIO_BUCKET: string;
  };
}>();

app.use(cors());
app.get("/support_mpu", MpuSupport);
app.get("/", (c) =>
  c.json({
    message: "Hello Minio v1.0.0! v2025.12.01 by SK",
    version: "1.0.0",
    healthy: true,
    timestamp: new Date().toISOString(),
  })
);
app.use("*", checkHeader);

// multipart upload operations
app.post("/mpu/create/:key{.*}", MpuCreate);
app.put("/mpu/:key{.*}", MpuParts);
app.delete("/mpu/:key{.*}", MpuAbort);
app.post("/mpu/complete/:key{.*}", MpuComplete);

// normal r2 operations
app.get("/:key{.*}", Get);
app.patch("/", Patch);
app.put("/:key{.*}", Put);
app.delete("/:key{.*}", Delete);

app.all("*", (c) => {
  return c.json({
    message: "404 Not Found",
    version: "1.0.0",
    healthy: true,
    timestamp: new Date().toISOString(),
  });
});

export default app;
