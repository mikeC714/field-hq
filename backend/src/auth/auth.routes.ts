import express from 'express';
import cors from "cors";
import { authLimiter } from '../middleware/ratelimiter.ts';
import { verifyToken } from "./auth.middleware.ts";
import { AuthController } from "./auth.controllers.ts";
import type { AUTH_SERVICE} from "../types/auth/authService.d.ts";
import type { TOKEN } from "../types/auth/token.d.ts";
import type { TOKEN_SERVICE } from "../types/auth/tokenService.d.ts";


export function AuthRoutes(authService:AUTH_SERVICE, token:TOKEN, tokenService:TOKEN_SERVICE){
	const authRouter = express.Router();
	const controller = new AuthController(token, authService, tokenService);

	authRouter.get('/auth/reset-password', cors({ origin: process.env.FRONTEND_URL, credentials:false }), controller.passwordReset);
	authRouter.patch('/auth/reset-password',  cors({ origin: process.env.FRONTEND_URL, credentials:false }), controller.passwordResetAccept)

	// authRouter.get('/auth/me', verifyToken, auth.currUser);
	authRouter.post('/auth/signup', authLimiter, controller.signup);
	authRouter.post('/auth/login', authLimiter, controller.login);
	authRouter.post('/auth/logout', verifyToken, controller.logout);
	authRouter.delete('/auth/delete', verifyToken, controller.deleteUser);

	return authRouter;
}
