import { Router } from "express";
import {
  addProductToFolder,
  createFolder,
  deleteFolder,
  getUserFolders,
  removeProductFromFolder,
} from "../controllers/FolderController.js";
import { authenticatedToken } from "../middlewares/auth.js";

const router = Router();

router.get("/", authenticatedToken, getUserFolders);
router.post("/", authenticatedToken, createFolder);
router.delete("/:id", authenticatedToken, deleteFolder);
router.post(
  "/:folderId/products/:productId",
  authenticatedToken,
  addProductToFolder,
);
router.delete(
  "/:folderId/products/:productId",
  authenticatedToken,
  removeProductFromFolder,
);

export default router;
