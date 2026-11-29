import { Router } from "express";
import { uploadImages } from "../controllers/UploadController.js";
import { uploadImagesMiddleware } from "../middlewares/uploadImagesMIddleware.js";
import { requireAdmin } from "../middlewares/auth.js";

const router = Router();

router.post("/", requireAdmin, uploadImagesMiddleware, uploadImages);

export default router;
