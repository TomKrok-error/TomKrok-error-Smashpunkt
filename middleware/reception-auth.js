const crypto = require("node:crypto");

function credentialsMatch(provided, expected) {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);
  return (
    providedBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(providedBuffer, expectedBuffer)
  );
}

function requireReceptionLogin(req, res, next) {
  const username = process.env.RECEPTION_USER;
  const password = process.env.RECEPTION_PASSWORD;
  if (!username || !password) {
    return res.status(503).send("Resepsjonsinnlogging er ikke konfigurert.");
  }

  const authorization = req.headers.authorization || "";
  const encodedCredentials = authorization.match(/^Basic\s+(.+)$/i);
  if (encodedCredentials) {
    const decoded = Buffer.from(encodedCredentials[1], "base64").toString("utf8");
    const separator = decoded.indexOf(":");
    if (separator !== -1) {
      const providedUsername = decoded.slice(0, separator);
      const providedPassword = decoded.slice(separator + 1);
      if (
        credentialsMatch(providedUsername, username) &&
        credentialsMatch(providedPassword, password)
      ) {
        return next();
      }
    }
  }

  res.set("WWW-Authenticate", 'Basic realm="Smashpunkt resepsjon", charset="UTF-8"');
  return res.status(401).send("Logg inn for å åpne resepsjonsoversikten.");
}

module.exports = requireReceptionLogin;
