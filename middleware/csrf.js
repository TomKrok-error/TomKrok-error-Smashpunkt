const crypto = require("node:crypto");

const csrfSecret = process.env.CSRF_SECRET || crypto.randomBytes(32);

function createCsrfToken() {
  const payload = `${Date.now()}:${crypto.randomBytes(32).toString("hex")}`;
  const signature = crypto
    .createHmac("sha256", csrfSecret)
    .update(payload)
    .digest("hex");
  return `${payload}.${signature}`;
}

function isValidCsrfToken(token) {
  if (typeof token !== "string") {
    return false;
  }

  const separator = token.lastIndexOf(".");
  if (separator === -1) {
    return false;
  }

  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const payloadMatch = payload.match(/^(\d{13}):[a-f0-9]{64}$/);
  if (!payloadMatch || !/^[a-f0-9]{64}$/.test(signature)) {
    return false;
  }

  const createdAt = Number(payloadMatch[1]);
  if (Date.now() - createdAt > 2 * 60 * 60 * 1000 || createdAt > Date.now() + 60_000) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", csrfSecret)
    .update(payload)
    .digest();
  const provided = Buffer.from(signature, "hex");
  return (
    provided.length === expected.length &&
    crypto.timingSafeEqual(provided, expected)
  );
}

function requireCsrfToken(req, res, next) {
  if (!isValidCsrfToken(req.body && req.body._csrf)) {
    return res.status(403).render("error", {
      currentPage: "reception",
      message: "Skjemaet er utløpt eller ugyldig. Last siden på nytt og prøv igjen."
    });
  }
  return next();
}

module.exports = { createCsrfToken, requireCsrfToken };
