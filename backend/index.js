const express = require("express");
const cors = require("cors");
const app = express();
const authMiddleware = require("./middleware/authentication.middleware.js");

require("dotenv").config();

app.use(express.json());
app.use(cors());

const authRouters = require("./routes/auth.route.js");
app.use("/api/auth", authRouters);

const interviewRouters = require("./routes/interview.routes.js");
app.use("/api/interview", authMiddleware, interviewRouters);

module.exports = app;
