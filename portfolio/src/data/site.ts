export const site = {
  name: "星火",
  nameCn: "SPARK",
  studio: "Studio",
  email: "hello@example.com",
  year: "2025",
  authApiUrl: process.env.NEXT_PUBLIC_AUTH_API_URL ?? "http://localhost:4000",
} as const;
