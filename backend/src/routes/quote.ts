import { Router } from 'express';
import { QuoteController } from "../controllers/quote.ts";
import { redis } from "../config/redis.ts";
import cors from "cors";
import type { TOKEN } from "../types/auth/token.d.ts";
import type { TOKEN_SERVICE } from "../types/auth/tokenService.d.ts";
import type { QUOTE_SERVICE } from "../types/quote/service.d.ts";
import type { CUSTOMER_SERVICE } from "../types/customer/customer.d.ts";




export function QuoteRoutes(quoteService:QUOTE_SERVICE, customerService:CUSTOMER_SERVICE, token:TOKEN, tokenService:TOKEN_SERVICE, middleware:any){
	const router = Router();

	const quote = new QuoteController({
		customerService,
		redis,
		quoteService,
		tokenService,
		token
	});

	router.get('/quote/acceptance', cors({ origin: process.env.FRONTEND_URL, credentials:false }), quote.quoteAccept);
	router.post('/quote/acceptance', cors({ origin: process.env.FRONTEND_URL, credentials:false }), quote.quoteAcceptConfirm);

	router.get('/quote', middleware.auth.verifyToken, middleware.monitorQuotes, quote.getAllQuotes);
	router.get('/quote/monthly', middleware.auth.verifyToken, quote.monthlyQuoteInfo);
	router.get('/quote/info/:quoteId', middleware.auth.verifyToken, quote.getQuoteInfo);
	router.post('/quote/create', middleware.limiters.base, middleware.auth.verifyToken, quote.createQuote);
	router.delete('/quote/delete/:quoteId', middleware.auth.verifyToken, quote.deleteQuote);

	return router;
};
