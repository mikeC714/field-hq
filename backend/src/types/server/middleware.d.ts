import { rateLimit } from "express-rate-limit";
import type { Request, Response, NextFunction } from "express";

interface MIDDLEWARE{
	auth:{
		verifyToken:(req:Request, res:Response, next:NextFunction) => Promise<void>;
	};
	limiters:{
		base:rateLimit,
		auth:rateLimit
	};
	monitorQuotes:(req:Request, res:Response, next:NextFunction) => Promise<void>; 
};

export { MIDDLEWARE };
