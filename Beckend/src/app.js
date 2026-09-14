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
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
// using all the routes here
app.use("/api/auth",authRouter)
app.use("/api/interview",interviewRouter)
module.exports = app; 
