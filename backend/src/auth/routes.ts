import { Router } from 'express';
import cors from "cors";
import { AuthController } from "./controllers.ts";
import type { AUTH_SERVICE} from "../types/auth/authService.d.ts";
import type { TOKEN } from "../types/auth/token.d.ts";
import type { TOKEN_SERVICE } from "../types/auth/tokenService.d.ts";
import type { MIDDLEWARE } from "../types/server/middleware.d.ts"



export function AuthRoutes(authService:AUTH_SERVICE, token:TOKEN, tokenService:TOKEN_SERVICE, middleware:MIDDLEWARE){
	const authRouter = Router();
	const controller = new AuthController(token, authService, tokenService);
	
	authRouter.get('/auth/reset-password', cors({ origin: process.env.FRONTEND_URL, credentials:false }), controller.passwordReset);
	authRouter.patch('/auth/reset-password',  cors({ origin: process.env.FRONTEND_URL, credentials:false }), controller.passwordResetAccept);

	authRouter.get("/auth/user", middleware.auth.verifyToken, controller.currUser);
	authRouter.post('/auth/signup', middleware.limiters.base, controller.signup);
	authRouter.post('/auth/login', middleware.limiters.base, controller.login);
	authRouter.post('/auth/logout', middleware.auth.verifyToken, controller.logout);
	authRouter.delete('/auth/delete', middleware.auth.verifyToken, controller.deleteUser);

	return authRouter;
};
