export const DEFAULT_AVATARS = [
  "/avatars/indigo.svg",
  "/avatars/violet.svg",
  "/avatars/rose.svg",
  "/avatars/amber.svg",
  "/avatars/teal.svg",
  "/avatars/blue.svg",
];

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

export function validateAvatar(file) {
  if (!file) return "";
  if (!ACCEPTED.includes(file.type)) return "Choose a JPG, PNG, or WebP image.";
  if (file.size > MAX_BYTES) return "Choose an image smaller than 2 MB.";
  return "";
}
