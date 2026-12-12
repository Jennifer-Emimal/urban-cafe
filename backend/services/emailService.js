import nodemailer from "nodemailer";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let cachedTransporter;
let cachedConfigurationKey;

function createServiceError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getEmailConfiguration() {
  const config = {
    host: process.env.SMTP_HOST?.trim(),
    port: Number(process.env.SMTP_PORT),
    user: process.env.SMTP_USER?.trim(),
    password: process.env.SMTP_APP_PASSWORD?.replace(/\s/g, ""),
    receiver: process.env.CONTACT_RECEIVER_EMAIL?.trim(),
  };
  const missing = [];
  if (!config.host) missing.push("SMTP_HOST");
  else if (config.host.toLowerCase() !== "smtp.gmail.com") missing.push("SMTP_HOST (must be smtp.gmail.com)");
  if (!process.env.SMTP_PORT || !Number.isInteger(config.port) || config.port < 1 || config.port > 65535) missing.push("SMTP_PORT");
  if (!config.user || !EMAIL_PATTERN.test(config.user)) missing.push("SMTP_USER");
  if (!config.password) missing.push("SMTP_APP_PASSWORD");
  if (!config.receiver || !EMAIL_PATTERN.test(config.receiver)) missing.push("CONTACT_RECEIVER_EMAIL");
  if (missing.length) {
    throw createServiceError(`Contact email is not configured correctly (${missing.join(", ")}).`, 503);
  }
  return config;
}

function getTransporter(config) {
  const key = `${config.host}:${config.port}:${config.user}:${config.password}`;
  if (!cachedTransporter || cachedConfigurationKey !== key) {
    cachedTransporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      auth: { user: config.user, pass: config.password },
    });
    cachedConfigurationKey = key;
  }
  return cachedTransporter;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
  })[character]);
}

export async function sendContactEmails(contact) {
  const config = getEmailConfiguration();
  const transporter = getTransporter(config);
  const name = escapeHtml(contact.name);
  const email = escapeHtml(contact.email);
  const phone = escapeHtml(contact.phone || "Not provided");
  const subject = escapeHtml(contact.subject);
  const message = escapeHtml(contact.message).replace(/\r?\n/g, "<br>");

  try {
    await transporter.sendMail({
      from: config.user,
      to: config.receiver,
      replyTo: contact.email,
      subject: `Urban Cafe contact: ${contact.subject}`,
      text: `Name: ${contact.name}\nEmail: ${contact.email}\nPhone: ${contact.phone || "Not provided"}\nSubject: ${contact.subject}\n\n${contact.message}`,
      html: `<div style="font-family:Arial,sans-serif;color:#171717;max-width:640px;margin:auto"><h2 style="color:#b85a16">New message for The Urban Cafe</h2><table style="border-collapse:collapse;width:100%"><tr><th align="left">Name</th><td>${name}</td></tr><tr><th align="left">Email</th><td>${email}</td></tr><tr><th align="left">Phone</th><td>${phone}</td></tr><tr><th align="left">Subject</th><td>${subject}</td></tr></table><h3>Message</h3><p style="line-height:1.6">${message}</p></div>`,
    });

    await transporter.sendMail({
      from: config.user,
      to: contact.email,
      subject: "We received your message | The Urban Cafe",
      text: `Hello ${contact.name},\n\nThank you for contacting The Urban Cafe. We received your message and our team will get back to you.\n\nYour subject: ${contact.subject}\n\nThe Urban Cafe team`,
      html: `<div style="font-family:Arial,sans-serif;color:#171717;max-width:640px;margin:auto"><h2 style="color:#b85a16">Thanks for reaching out, ${name}.</h2><p style="line-height:1.6">We received your message and our cafe team will get back to you as soon as possible.</p><p><strong>Subject:</strong> ${subject}</p><p>Warm regards,<br>The Urban Cafe team</p></div>`,
    });
  } catch {
    console.error("Contact email delivery failed.");
    throw createServiceError("We could not deliver the contact email. Please try again later.", 502);
  }
}

export function checkEmailConfiguration() {
  return getEmailConfiguration();
}
