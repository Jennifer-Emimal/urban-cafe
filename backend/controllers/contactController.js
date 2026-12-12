import { asyncHandler } from "../middleware/asyncHandler.js";
import { sendContactEmails } from "../services/emailService.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function sanitizeText(value, field, maxLength, required = true) {
  if (typeof value !== "string") {
    if (!required && (value === undefined || value === null)) return "";
    throw createHttpError(`${field} must be text.`, 400);
  }
  const sanitized = value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
  if (required && !sanitized) throw createHttpError(`${field} is required.`, 400);
  if (sanitized.length > maxLength) throw createHttpError(`${field} must be at most ${maxLength} characters.`, 400);
  return sanitized;
}

export const submitContact = asyncHandler(async (req, res) => {
  const name = sanitizeText(req.body?.name, "Name", 120).replace(/[\r\n\t]+/g, " ");
  const email = sanitizeText(req.body?.email, "Email", 254).replace(/[\r\n\t]+/g, " ").toLowerCase();
  const phone = sanitizeText(req.body?.phone, "Phone", 40, false).replace(/[\r\n\t]+/g, " ");
  const subject = sanitizeText(req.body?.subject, "Subject", 180).replace(/[\r\n\t]+/g, " ");
  const message = sanitizeText(req.body?.message, "Message", 5000);

  if (!EMAIL_PATTERN.test(email)) throw createHttpError("Please provide a valid email address.", 400);
  if (phone && !/^[+()\d.\s-]{7,40}$/.test(phone)) throw createHttpError("Please provide a valid phone number.", 400);
  if (name.length < 2 || subject.length < 2 || message.length < 10) {
    throw createHttpError("Please complete the required fields with valid information.", 400);
  }

  try {
    await sendContactEmails({ name, email, phone, subject, message });
  } catch (error) {
    if (error.statusCode === 503) {
      throw createHttpError("Contact email is not configured. Please contact the cafe by phone.", 503);
    }
    throw createHttpError("We could not send your message. Please try again later.", 502);
  }

  res.status(201).json({ success: true, message: "Your message has been sent successfully." });
});
