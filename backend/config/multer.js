import multer from "multer";
import path from "path";
import fs from "fs";
import os from "os";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

export const uploadDir = process.env.VERCEL
  ? path.join(os.tmpdir(), "tripwiseai-uploads")
  : path.join(path.dirname(fileURLToPath(import.meta.url)), "../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const createFilename = (file) => {
  const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  const ext = path.extname(file.originalname);
  return `${file.fieldname}-${uniqueSuffix}${ext}`;
};

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, createFilename(file));
  },
});

const gridFsStorage = {
  _handleFile(req, file, cb) {
    const db = mongoose.connection.db;
    if (!db) {
      cb(new Error("Database connection is unavailable for image storage"));
      return;
    }

    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: "uploads" });
    const uploadStream = bucket.openUploadStream(createFilename(file), {
      metadata: { contentType: file.mimetype },
    });
    let completed = false;
    const finish = (error, info) => {
      if (completed) return;
      completed = true;
      cb(error, info);
    };

    file.stream.pipe(uploadStream);
    file.stream.once("error", finish);
    uploadStream.once("error", finish);
    uploadStream.once("finish", () => {
      finish(null, {
        id: uploadStream.id,
        filename: uploadStream.filename,
        contentType: file.mimetype,
        size: uploadStream.length,
      });
    });
  },
  _removeFile(req, file, cb) {
    const db = mongoose.connection.db;
    if (!db || !file.id) {
      cb(null);
      return;
    }

    const bucket = new mongoose.mongo.GridFSBucket(db, { bucketName: "uploads" });
    bucket.delete(new mongoose.Types.ObjectId(file.id)).then(() => cb(null), cb);
  },
};

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extValid = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimeValid = allowedTypes.test(file.mimetype);

  if (extValid && mimeValid) {
    cb(null, true);
  } else {
    cb(new Error("Only image files (jpeg, jpg, png, webp) are allowed"));
  }
};

const upload = multer({
  storage: process.env.VERCEL ? gridFsStorage : diskStorage,
  fileFilter,
  limits: { fileSize: 4 * 1024 * 1024 },
});

export default upload;
