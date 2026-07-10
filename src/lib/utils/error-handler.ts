export interface AppError {
  code: string;
  message: string;
  friendlyMessage: string;
}

export function handleAppError(error: unknown): AppError {
  let code = "UNKNOWN_ERROR";
  let message = "An unexpected error occurred.";
  let friendlyMessage = "Something went wrong on our end. Please try again in a few moments.";

  if (error instanceof Error) {
    message = error.message;
    const lowerMessage = error.message.toLowerCase();

    if (
      lowerMessage.includes("fetch") || 
      lowerMessage.includes("network") || 
      lowerMessage.includes("failed to fetch")
    ) {
      code = "NETWORK_ERROR";
      friendlyMessage = "Connection failed. Please check your internet connection and try again.";
    } else if (
      lowerMessage.includes("timeout") || 
      lowerMessage.includes("deadline") || 
      lowerMessage.includes("exceeded")
    ) {
      code = "TIMEOUT_ERROR";
      friendlyMessage = "AI service timed out. The model is currently overloaded. Please wait and retry.";
    } else if (
      lowerMessage.includes("auth") || 
      lowerMessage.includes("permission") || 
      lowerMessage.includes("unauthorized") ||
      lowerMessage.includes("denied")
    ) {
      code = "AUTH_ERROR";
      friendlyMessage = "Access denied. Your session may have expired. Please sign in again.";
    } else if (
      lowerMessage.includes("resume") && 
      (lowerMessage.includes("missing") || lowerMessage.includes("not found"))
    ) {
      code = "MISSING_RESUME";
      friendlyMessage = "No parsed resume found in your account. Please upload your resume first.";
    } else if (
      lowerMessage.includes("size") || 
      lowerMessage.includes("limit") || 
      lowerMessage.includes("large") ||
      lowerMessage.includes("5mb")
    ) {
      code = "UPLOAD_SIZE_ERROR";
      friendlyMessage = "The file is too large. Resumes must be smaller than the 5MB size limit.";
    } else if (
      lowerMessage.includes("invalid") || 
      lowerMessage.includes("malformed") || 
      lowerMessage.includes("json") ||
      lowerMessage.includes("syntax")
    ) {
      code = "AI_RESPONSE_ERROR";
      friendlyMessage = "The AI service returned a response in an invalid format. Please resubmit.";
    } else if (
      lowerMessage.includes("storage") || 
      lowerMessage.includes("upload") ||
      lowerMessage.includes("bucket")
    ) {
      code = "STORAGE_ERROR";
      friendlyMessage = "File upload failed. Please verify your file extension (.pdf or .docx) and try again.";
    } else if (
      lowerMessage.includes("firestore") || 
      lowerMessage.includes("database") || 
      lowerMessage.includes("query") ||
      lowerMessage.includes("index")
    ) {
      code = "FIRESTORE_ERROR";
      friendlyMessage = "Database operation failed. We couldn't fetch or save the report. Please try again.";
    }
  }

  return { code, message, friendlyMessage };
}
