const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../model/blacklist.model");


async function authUser(req, res, next) {
    const bearerToken = req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.slice(7)
        : null;
    const token = req.cookies?.token || bearerToken;

    if (!token) {
        return res.status(401).json({
            message: "Token not provided, authorization denied"
        })
    }


    const isTokenBlacklisted = await tokenBlacklistModel.findOne({ token });

    if (isTokenBlacklisted) {
        return res.status(401).json({
            message: "Token is blacklisted, authorization denied"
        })
    }

    try {
        const decoded = await jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();

    } catch (err) {
        return res.status(401).json({
            message: "Token is not valid, authorization denied"
        })
    }
}

module.exports = { authUser };

