import { Router } from 'express';
import { EmailController } from "../controllers/email.ts";
import type { EMAIL_SERVICE } from "../types/email/service.d.ts";
import type { TOKEN } from "../types/auth/token.d.ts";
import type { TOKEN_SERVICE } from "../types/auth/tokenService.d.ts";
import type { QUOTE_SERVICE } from "../types/quote/service.d.ts";
import type { AUTH_SERVICE } from "../types/auth/authService.d.ts";

export function EmailRoutes(emailService:EMAIL_SERVICE, token:TOKEN, tokenService:TOKEN_SERVICE, quoteService:QUOTE_SERVICE, authService:AUTH_SERVICE, middleware:any){
	const router = Router();

	const email = new EmailController({
		quoteService, 
		emailService, 
		token,
		tokenService, 
		authService, 
	});

	router.post("/quote/send", middleware.auth.verifyToken, middleware.limiters.base, email.sendQuote)	
	router.post("/password/forgot", middleware.auth.verifyToken, middleware.limiters.base, email.sendPasswordReset)	

	return router;
};
