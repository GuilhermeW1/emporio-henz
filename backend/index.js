import { PrismaClient } from "@prisma/client";
import cookieParser from "cookie-parser";
import cors from "cors";
import "dotenv/config";
import ex from "express";
import path from "path";
import categoryRoutes from "./routes/categoryRoutes.js";
import folderRoutes from "./routes/folderRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import uploadRoutes from "./routes/upload.js";
import userRoutes from "./routes/userRoutes.js";
//import productImageRoutes from "./routes/productImagesRoutes.js";
const prisma = new PrismaClient();
const app = ex();

//middlewares
const allowedOrigins = [
  "http://localhost:4173",
  "http://localhost:3001",
  process.env.ORIGEM_DO_FRONTEND,
];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(ex.json());

app.use(cookieParser());

//rota de verificacao do server
app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use(["/api/users", "/users"], userRoutes);
app.use(["/api/categories", "/categories"], categoryRoutes);
app.use(["/api/products", "/products"], productRoutes);
//app.use("/api/product-images", productImageRoutes);

app.use("/uploads", ex.static(path.resolve(process.cwd(), "uploads")));
app.use("/api/upload", uploadRoutes);

app.use(["/api/folders", "/folders"], folderRoutes);

app.listen(3001, () => {
  console.log(`API ouvindo em http://localhost:3001`);
});
