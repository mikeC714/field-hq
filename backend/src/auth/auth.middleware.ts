import { Mutex } from "async-mutex";
import { crypt } from "../lib/lib.ts";
import { AuthError } from "../error/error.ts";
import type { Request, Response, NextFunction } from "express";
import type { Redis } from "ioredis";
import type { TOKEN } from "../types/auth/token.d.ts";
import type { TOKEN_SERVICE } from "../types/auth/tokenService.d.ts";



/**
    @AuthMiddleware
    
    * binds methods verifyToken n handleRefresh since (this) instance is dropped when utilizing verifyToken 
        causing handleRefresh to be undefined
    
    @verifyToken

    * Validates user is sending valid, active access token
    * If access token is invalid but their refresh is active handleRefresh is called
    * If access is valid req.user is set 

    @handleRefresh 
    ** THE BIGGEST PAIN IN THE ASS. TRULY HUMBLING THOUGH SHOWING HOW STUPID I STILL AM
    * Called by verifyToken if access_token is expired but refresh_token is active
    * Token is decrypted and validated
    * Since the main issue when rotating tokens is concurrency a lock (mutex) is put into play
    * lock is initialized using the users id from token payload
    * A validation is ran based on the cached data receieved from the winner condition
    * If token is cached req.user is set to id and return is called stopping other concurrent requests attempting to rotate refresh token
    * Reuse abuse is monitored using the winner conditoins refresh token comparing the value to the currently stored token if they don't match user account is flagged and session is ended
    * Refresh token is deleted successfully rotating and generating new credentials 
    * sets winner condition with expiration of 5s
*/

interface CONFIG{
	token:TOKEN;
	tokenService:TOKEN_SERVICE;
	redis:Redis;
};

export class AuthMiddleware{
	private config:CONFIG;
	private mutex = new Mutex();

	constructor(config:CONFIG){
		this.config = config;
	}

	verifyToken = async(req:Request | any, res:Response, next:NextFunction) => {
		// obtain the cookies
		const accessToken = req.cookies.access_token;
		const refreshToken = req.cookies.refresh_token;

		try{
			// check if tokens are expired
			if(!accessToken && !refreshToken) throw new AuthError("Unauthorized user. Failed to provide valid token.", 401);	
			const decode = this.config.token.verify(accessToken);

			// declare request object 
			req.user = decode!.id;

			// move to next middleware 
			next();

		}catch(err:Error | any){
			// check if access is expired and there is a refreshToken
			if(err.name === "TokenExpiredError" && refreshToken) return await this._handleRefresh(req, res, next, refreshToken);
			if(err.message === "invalid signature") throw new AuthError("Invalid token", 401);

			// push error to global error handler
			next(err);
		};
	};

	private _handleRefresh = async(req:Request, res:Response, next:NextFunction, refreshToken:string) => {
		try{
			// decrypt token;
			const verified = this.config.token.verifyRefresh(crypt.decrypt(refreshToken));
			const newAccess = this.config.token.signAccess({ id:verified!.id })
			const newRefresh = await this._cycleRefresh(verified!.id);

			res.cookie("access_token", newAccess, {
				httpOnly: true,
				secure: true,
				sameSite: 'strict',
				maxAge: 900000 // 15M
			});

			res.cookie("refresh_token", newRefresh, {
				httpOnly: true,
				secure: true,
				sameSite: "strict",
				maxAge: 604800000 // 7D
			});

			req.user = verified!.id;
			next();

		}catch(err){
			next(err);
		}
	}

	private _cycleRefresh = async(id:string) => {
		// delete
		// create
		// encrypt
		// return
	};
}



