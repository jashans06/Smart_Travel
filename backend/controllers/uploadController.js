import mongoose from "mongoose";
import asyncHandler from "../middleware/asyncHandler.js";

const getUploadedFile = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    res.status(404);
    throw new Error("Image not found");
  }

  const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: "uploads",
  });
  const fileId = new mongoose.Types.ObjectId(req.params.id);
  const file = await bucket.find({ _id: fileId }).next();

  if (!file) {
    res.status(404);
    throw new Error("Image not found");
  }

  res.set({
    "Content-Type": file.metadata?.contentType || file.contentType || "application/octet-stream",
    "Content-Length": String(file.length),
    "Cache-Control": "public, max-age=31536000, immutable",
  });

  const downloadStream = bucket.openDownloadStream(fileId);
  downloadStream.once("error", (error) => {
    if (res.headersSent) {
      res.destroy(error);
      return;
    }
    next(error);
  });
  downloadStream.pipe(res);
});

export default getUploadedFile;
