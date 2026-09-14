const userModel = require("../model/user.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const tokeBlacklistModel = require('../model/blacklist.model');
const { OAuth2Client } = require('google-auth-library');

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
};

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function createSessionToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
}

async function registerUserController(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({
      message: "Please provide username, email and password"
    });
  }

  const isUserAlreadyExist = await userModel.findOne({
    $or: [{ username }, { email }]
  });

  if (isUserAlreadyExist) {
    return res.status(400).json({
      message: "Account already exists with this email or username"
    });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await userModel.create({

    username,
    email,
    password: hash
  });

  const token = createSessionToken(user);

  res.cookie("token", token, cookieOptions);
  res.status(201).json({
    message: "User registered successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email
    },
    token
  });
}

async function loginUserController(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email });

  if (!user) {
    return res.status(400).json({
      message: "Invalid email or password"
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(400).json({
      message: "Invalid email or password"
    });
  }

  const token = createSessionToken(user);

  res.cookie("token", token, cookieOptions);
  res.status(200).json({
    message: "User Logged In Successfully",
    id: user._id,
    username: user.username,
    email: user.email,
    token
  });
}

async function logoutUserController(req,res){
      const token = req.cookies?.token;

     if(token){
        await tokeBlacklistModel.create({token})
     }

     res.clearCookie("token", cookieOptions)

     res.status(201).json({
        message : "User loggedOut Successfully"
     })
}

async function getMeController(req,res){
    const user = await userModel.findById(req.user.id) 

    res.status(200).json({
        message : "User fetched successfully",
        user : {
            id : user._id,
            username : user.username,
            email : user.email,
            careerContext: user.careerContext || ""
        }
    })
}

async function updateProfileController(req, res) {
  try {
    const { username, careerContext } = req.body;
    const updates = {};
    if (typeof username === "string" && username.trim()) updates.username = username.trim();
    if (typeof careerContext === "string") updates.careerContext = careerContext.trim().slice(0, 3000);
    const user = await userModel.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
    return res.status(200).json({ message: "Profile updated", user: { id: user._id, username: user.username, email: user.email, careerContext: user.careerContext || "" } });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ message: "That display name is already in use." });
    return res.status(400).json({ message: "Unable to update your profile." });
  }
}

async function googleLoginController(req, res) {
  try {
    if (!process.env.GOOGLE_CLIENT_ID) {
      return res.status(500).json({ message: "Google sign-in is not configured" });
    }

    const { credential } = req.body;
    if (!credential) {
      return res.status(400).json({ message: "Google credential is required" });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    const profile = ticket.getPayload();

    if (!profile?.email || !profile.email_verified) {
      return res.status(401).json({ message: "Google account email could not be verified" });
    }

    let user = await userModel.findOne({ email: profile.email });
    if (!user) {
      const localPart = profile.email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "").slice(0, 18) || "hirelens";
      const username = `${localPart}${Math.floor(Math.random() * 100000)}`;
      const password = await bcrypt.hash(require("crypto").randomBytes(32).toString("hex"), 10);
      user = await userModel.create({ username, email: profile.email, password });
    }

    const token = createSessionToken(user);
    res.cookie("token", token, cookieOptions);
    return res.status(200).json({
      message: "Google sign-in successful",
      user: { id: user._id, username: user.username, email: user.email },
      token
    });
  } catch (error) {
    console.error("Google sign-in failed:", error.message);
    return res.status(401).json({ message: "Google sign-in could not be verified" });
  }
}

module.exports = { registerUserController, loginUserController, logoutUserController, getMeController, updateProfileController, googleLoginController };
