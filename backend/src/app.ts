import express from 'express';
import { Token } from "./auth/token.ts";
import { AuthService } from "./auth/service/auth.ts";
import { TokenService } from "./auth/service/token.ts";
import { QuoteService } from "./service/quote.ts";
import { CustomerService } from "./service/customer.ts";
import { EmailService } from "./service/email.ts";
import { AuthRoutes } from "./auth/routes.ts";
import { QuoteRoutes } from "./routes/quote.ts";
import { EmailRoutes } from "./routes/email.ts";
import { AuthMiddleware } from "./auth/middleware.ts";
import { limiters } from "./middleware/ratelimiter.ts";
import { monitorQuotes } from "./middleware/quote.ts";
import { redis } from "./config/redis.ts";
import { AppError, AuthError } from "./error/error.ts";
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from "helmet";
import type { Pool } from "pg";
import type { Request, Response, NextFunction } from "express";


export async function build(db:Pool, resend:any){
	const app = express();

	const token = new Token();
	const authService = new AuthService(db);
	const tokenService = new TokenService(db, token);
	const customerService = new CustomerService(db);
	const quoteService = new QuoteService({ db, customerService });
	const emailService = new EmailService(resend)
	const authMiddleware = new AuthMiddleware({ token, tokenService, redis });

	const middleware = {
		auth:authMiddleware,
		limiters,
		monitorQuotes
	};

	app.use(express.json());
	app.use(cookieParser());
	app.use(helmet());
	app.use(cors({
	    origin: process.env.FRONTEND_URL,
	    credentials: true
	}));

	app.use('/api', AuthRoutes(authService, token, tokenService, middleware));
	app.use('/api', QuoteRoutes(quoteService, customerService, token, tokenService, middleware));
	app.use('/api', EmailRoutes(emailService, token, tokenService, quoteService, authService,  middleware));


	app.use((_req:Request, res:Response) => {
		res.redirect(302, `${process.env.FRONTEND_URL}/404`);
	});

	app.use((err:Error | any, _req:Request, res:Response, _next:NextFunction) => {
		let status = 500;
		if(err instanceof AppError){
			return res.status(err.statusCode).json({ error: err.message })
		}else if(err instanceof AuthError){
			return res.status(err.statusCode).json({ error:err.message })
		}
		return res.status(err.statusCode || status).json({ error: err.message })
	});
	
	return app
};

