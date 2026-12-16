const express = require("express");
const requireReceptionLogin = require("../middleware/reception-auth");
const { createCsrfToken, requireCsrfToken } = require("../middleware/csrf");
const {
  isValidMemberId,
  readMemberForm,
  validateMemberForm
} = require("../utils/member");

function renderMemberNotFound(res) {
  return res.status(404).render("error", {
    currentPage: "reception",
    message: "Medlemmet finnes ikke."
  });
}

module.exports = (pool) => {
  const router = express.Router();

  router.get("/", requireReceptionLogin, async (req, res, next) => {
    try {
      const [[countRows], [members]] = await Promise.all([
        pool.query("SELECT COUNT(*) AS total FROM registrerte_brukere"),
        pool.query(
          `SELECT id, fornavn, etternavn, epost, telefon, registrert_dato, endret_dato
           FROM registrerte_brukere
           ORDER BY registrert_dato DESC, id DESC`
        )
      ]);
      res.render("reception", {
        currentPage: "reception",
        total: countRows[0].total,
        members,
        csrfToken: createCsrfToken(),
        notice: req.query.updated === "1"
          ? "Medlemsopplysningene er oppdatert."
          : req.query.deleted === "1"
            ? "Medlemmet er slettet."
            : ""
      });
    } catch (error) {
      next(error);
    }
  });

  router.get(
    "/medlemmer/:id/rediger",
    requireReceptionLogin,
    async (req, res, next) => {
      if (!isValidMemberId(req.params.id)) {
        return renderMemberNotFound(res);
      }

      try {
        const [rows] = await pool.execute(
          `SELECT id, fornavn, etternavn, epost, telefon
           FROM registrerte_brukere
           WHERE id = ?`,
          [req.params.id]
        );
        if (rows.length === 0) {
          return renderMemberNotFound(res);
        }

        return res.render("edit-member", {
          currentPage: "reception",
          member: rows[0],
          values: rows[0],
          error: "",
          csrfToken: createCsrfToken()
        });
      } catch (error) {
        return next(error);
      }
    }
  );

  router.post(
    "/medlemmer/:id/rediger",
    requireReceptionLogin,
    requireCsrfToken,
    async (req, res, next) => {
      if (!isValidMemberId(req.params.id)) {
        return renderMemberNotFound(res);
      }

      const values = readMemberForm(req.body);
      const validationError = validateMemberForm(values);
      if (validationError) {
        return res.status(400).render("edit-member", {
          currentPage: "reception",
          member: { id: req.params.id },
          values,
          error: validationError,
          csrfToken: createCsrfToken()
        });
      }

      try {
        const [existing] = await pool.execute(
          "SELECT id FROM registrerte_brukere WHERE id = ?",
          [req.params.id]
        );
        if (existing.length === 0) {
          return renderMemberNotFound(res);
        }

        await pool.execute(
          `UPDATE registrerte_brukere
           SET fornavn = ?, etternavn = ?, epost = ?, telefon = ?
           WHERE id = ?`,
          [
            values.fornavn,
            values.etternavn,
            values.epost,
            values.telefon || null,
            req.params.id
          ]
        );
        return res.redirect("/resepsjon?updated=1");
      } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
          return res.status(409).render("edit-member", {
            currentPage: "reception",
            member: { id: req.params.id },
            values,
            error: "E-postadressen er allerede brukt av et annet medlem.",
            csrfToken: createCsrfToken()
          });
        }
        return next(error);
      }
    }
  );

  router.post(
    "/medlemmer/:id/slett",
    requireReceptionLogin,
    requireCsrfToken,
    async (req, res, next) => {
      if (!isValidMemberId(req.params.id)) {
        return renderMemberNotFound(res);
      }

      try {
        const [result] = await pool.execute(
          "DELETE FROM registrerte_brukere WHERE id = ?",
          [req.params.id]
        );
        if (result.affectedRows === 0) {
          return renderMemberNotFound(res);
        }
        return res.redirect("/resepsjon?deleted=1");
      } catch (error) {
        return next(error);
      }
    }
  );

  return router;
};
