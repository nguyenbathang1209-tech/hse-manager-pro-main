import multer from "multer";
import path from "path";
import fs from "fs";
import { nanoid } from "nanoid";

/**
 * File upload middleware - handles file uploads to /uploads folder
 */

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log(`[Upload] Created uploads directory: ${uploadsDir}`);
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req: any, file: any, cb: any) => {
    cb(null, uploadsDir);
  },
  filename: (req: any, file: any, cb: any) => {
    // Generate unique filename with original extension
    const ext = path.extname(file.originalname);
    const name = `${nanoid()}-${Date.now()}${ext}`;
    cb(null, name);
  },
});

// File filter - allow only certain types
const fileFilter = (
  req: any,
  file: any,
  cb: any
) => {
  const allowedMimes = [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "application/pdf",
    "application/msword",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain",
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed: ${file.mimetype}`));
  }
};

// Create multer instance
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

/**
 * Format file upload response
 */
export function formatUploadResponse(file: any) {
  return {
    fileName: file.originalname,
    filePath: `/uploads/${file.filename}`,
    fileSize: file.size,
    mimeType: file.mimetype,
    uploadedAt: new Date(),
  };
}
