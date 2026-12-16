require("dotenv").config();

const path = require("node:path");
const express = require("express");
const pool = require("./database/connection");
const createPublicRouter = require("./routes/public");
const createReceptionRouter = require("./routes/reception");

const app = express();
const port = Number(process.env.PORT) || 3000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use((req, res, next) => {
  res.locals.currentPage = "";
  next();
});

app.use("/", createPublicRouter(pool));
app.use("/resepsjon", createReceptionRouter(pool));

app.use((req, res) => {
  res.status(404).render("error", {
    currentPage: "",
    message: "Siden finnes ikke."
  });
});

app.use((error, req, res, next) => {
  console.error("Forespørselen kunne ikke fullføres:", error);
  if (res.headersSent) {
    return next(error);
  }
  return res.status(500).render("error", {
    currentPage: "",
    message: "Noe gikk galt. Prøv igjen senere."
  });
});

app.listen(port, () => {
  console.log(`Smashpunkt kjører på http://localhost:${port}`);
});
