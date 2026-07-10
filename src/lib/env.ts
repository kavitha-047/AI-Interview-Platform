const clientRequired = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
];

const serverRequired = [
  "GEMINI_API_KEY",
];

export function validateClientEnv(): void {
  if (typeof window === "undefined") return;

  const missing = clientRequired.filter((key) => {
    // Access environment variables dynamically to avoid static compilation errors
    const val = process.env[key] || (process.env as Record<string, string | undefined>)[key];
    return !val;
  });

  if (missing.length > 0) {
    console.error(
      `[CONFIG ERROR]: Missing public client-side environment variables:\n${missing.join(
        "\n"
      )}\nPlease check your local config or .env.local parameters.`
    );
  }
}

export function validateServerEnv(): void {
  if (typeof window !== "undefined") return;

  const missing = serverRequired.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `[STARTUP FAILURE]: Missing critical server environment variables:\n${missing.join(
        "\n"
      )}\nPlease define these values in your server hosting platform or local .env.local file.`
    );
  }
}
