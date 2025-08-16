require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
const bodyParser = require("body-parser");

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use("/public", express.static(`${process.cwd()}/public`));

app.get("/", function (req, res) {
  res.sendFile(process.cwd() + "/views/index.html");
});

// Your first API endpoint
app.get("/api/hello", function (req, res) {
  res.json({ greeting: "hello API" });
});

const dns = require("dns");
const urlParser = require("url");
let urlDatabase = [];

app.post("/api/shorturl", function (req, res) {
  let originalUrl = req.body.url;
  // Validate URL format
  try {
    const parsedUrl = new URL(originalUrl);
    if (!(parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:")) {
      return res.json({ error: "invalid url" });
    }
    // Remove protocol for dns.lookup
    dns.lookup(parsedUrl.hostname, (err) => {
      if (err) {
        return res.json({ error: "invalid url" });
      } else {
        // Store and return short url
        let shortUrl = urlDatabase.length + 1;
        urlDatabase.push({ original_url: originalUrl, short_url: shortUrl });
        res.json({ original_url: originalUrl, short_url: shortUrl });
      }
    });
  } catch (e) {
    return res.json({ error: "invalid url" });
  }
});

app.get("/api/shorturl/:shortUrl", function (req, res) {
  const shortUrl = parseInt(req.params.shortUrl);
  const entry = urlDatabase.find((item) => item.short_url === shortUrl);
  if (entry) {
    res.redirect(entry.original_url);
  } else {
    res.json({ error: "No short URL found for the given input" });
  }
});

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
