import express from "express";
import getUploadedFile from "../controllers/uploadController.js";

const router = express.Router();

router.get("/:id", getUploadedFile);

export default router;
