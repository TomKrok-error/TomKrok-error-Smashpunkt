const express = require("express");
const { readMemberForm, validateMemberForm } = require("../utils/member");

module.exports = (pool) => {
  const router = express.Router();

  router.get("/", (req, res) => {
    res.render("index", { currentPage: "home" });
  });

  router.get("/om-oss", (req, res) => {
    res.render("about", { currentPage: "about" });
  });

  router.get("/registrering", (req, res) => {
    res.render("register", {
      currentPage: "register",
      error: "",
      values: {},
      registered: req.query.ok === "1"
    });
  });

  router.post("/registrering", async (req, res, next) => {
    const values = readMemberForm(req.body);
    const validationError = validateMemberForm(values);
    const samtykke = req.body.samtykke === "on";

    if (validationError || !samtykke) {
      return res.status(400).render("register", {
        currentPage: "register",
        error: validationError || "Du må godta vilkårene for å registrere deg.",
        values,
        registered: false
      });
    }

    try {
      await pool.execute(
        `INSERT INTO registrerte_brukere
          (fornavn, etternavn, epost, telefon, samtykke_gitt)
         VALUES (?, ?, ?, ?, ?)`,
        [
          values.fornavn,
          values.etternavn,
          values.epost,
          values.telefon || null,
          samtykke
        ]
      );
      return res.redirect("/registrering?ok=1");
    } catch (error) {
      if (error.code === "ER_DUP_ENTRY") {
        return res.status(409).render("register", {
          currentPage: "register",
          error: "Denne e-postadressen er allerede registrert.",
          values,
          registered: false
        });
      }
      return next(error);
    }
  });

  return router;
};
