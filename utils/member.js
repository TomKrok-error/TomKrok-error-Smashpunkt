function readMemberForm(body) {
  return {
    fornavn: String(body.fornavn || "").trim(),
    etternavn: String(body.etternavn || "").trim(),
    epost: String(body.epost || "").trim().toLowerCase(),
    telefon: String(body.telefon || "").trim()
  };
}

function validateMemberForm(values) {
  if (
    !values.fornavn ||
    values.fornavn.length > 50 ||
    !values.etternavn ||
    values.etternavn.length > 50 ||
    values.epost.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.epost) ||
    values.telefon.length > 15
  ) {
    return "Kontroller feltene. Fornavn, etternavn og gyldig e-post er nødvendig.";
  }
  return "";
}

function isValidMemberId(id) {
  if (!/^[1-9]\d{0,19}$/.test(id)) {
    return false;
  }
  return BigInt(id) <= 18446744073709551615n;
}

module.exports = { isValidMemberId, readMemberForm, validateMemberForm };
