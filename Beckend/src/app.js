const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require("cors")
const interviewRouter = require('../src/routes/interview.routes');

// Require all the routes here 
const authRouter = require('../src/routes/auth.routes');

const app = express();

app.use(express.json());
app.use(cookieParser());
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://hirelens-ai-1-nb23.onrender.com",
  process.env.FRONTEND_URL ? process.env.FRONTEND_URL.replace(/\/$/, "") : null
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const cleanOrigin = origin.replace(/\/$/, "");
    if (
      allowedOrigins.includes(cleanOrigin) ||
      cleanOrigin.endsWith(".onrender.com") ||
      cleanOrigin.endsWith(".netlify.app")
    ) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true
}));
// using all the routes here
app.use("/api/auth",authRouter)
app.use("/api/interview",interviewRouter)
module.exports = app; 
