import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

// Allowed MIME types for Resumes
const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document" // DOCX
];

// Max file size (5MB in bytes)
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

/**
 * Validate a file before uploading
 */
export function validateResumeFile(file: File) {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: "Invalid file format. Only PDF and DOCX documents are accepted."
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      isValid: false,
      error: "File size exceeds the 5MB limit. Please upload a smaller file."
    };
  }

  return { isValid: true, error: null };
}

/**
 * Upload a resume file to Firebase Storage
 */
export async function uploadResumeFile(file: File, userId: string) {
  // 1. Run validations
  const validation = validateResumeFile(file);
  if (!validation.isValid) {
    return { url: null, error: validation.error };
  }

  try {
    // 2. Create unique reference path
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.]/g, "_");
    const filePath = `resumes/${userId}/${timestamp}_${sanitizedName}`;
    const storageRef = ref(storage, filePath);

    // 3. Upload bytes
    const metadata = {
      contentType: file.type,
      customMetadata: {
        userId,
        uploadedAt: new Date().toISOString()
      }
    };
    await uploadBytes(storageRef, file, metadata);

    // 4. Retrieve download URL
    const downloadUrl = await getDownloadURL(storageRef);
    return { url: downloadUrl, filePath, error: null };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to upload file to storage.";
    return { url: null, error: errorMsg };
  }
}
