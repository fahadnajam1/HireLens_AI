const { Router } = require('express');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const authRouter = Router();

/**
 * @route POST /api/auth/register
 * @description Register a new User
 * @access Public
 */
authRouter.post('/register', authController.registerUserController);

/**
 * @route POST /api/auth/login
 * @description Login as User
 * @access Public
 */
authRouter.post('/login', authController.loginUserController);
authRouter.post('/google', authController.googleLoginController);

/**
 * @route GET /api/auth/logout
 * @description clear token form user cookie and add the token in blacklist
 * @access Public
 */

authRouter.get('/logout', authController.logoutUserController);

/**
 * @route GET /api/auth/get-me
 * @description Get the current logged-in user's information
 * @access Private
 */
authRouter.get('/get-me', authMiddleware.authUser, authController.getMeController);
authRouter.patch('/profile', authMiddleware.authUser, authController.updateProfileController);

module.exports = authRouter;
