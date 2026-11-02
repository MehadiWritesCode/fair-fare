export const SITE_NAME = "ভাড়া কত?";

export const SITE_DESCRIPTION =
  "সিএনজি ও বাসের সরকারি রেট অনুযায়ী ন্যায্য ভাড়া জানুন। শুরু ও গন্তব্য বাছুন, চালক কত চাইলেন লিখলেই দেখুন বেশি চাইছেন কি না।";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
