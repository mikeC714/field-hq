import { crypt } from "../../lib/lib.ts";
import { AppError, AuthError } from "../../error/error.ts";
import type { Pool } from "pg";
import type { Response } from "express";
import type { TOKEN } from "../../types/auth/token.d.ts";
import type { TOKEN_SERVICE } from "../../types/auth/tokenService.d.ts";

export class TokenService implements TOKEN_SERVICE{
	private db:Pool;
	private token:TOKEN;

	constructor(db:Pool, token:TOKEN){ 
		this.db = db
		this.token = token;
	};

	genCookies = async(res:Response, userId:string):Promise<void> => {
		if(!userId) throw new AppError("Failed to provide userId"); 
		try{
			const token = this.token.signAccess({ id:userId });	
			const rToken = this.token.signRefresh({ id:userId });	
			const safeRToken = crypt.encrypt(rToken);

			await this.storeRefreshToken(userId, safeRToken);

			res.cookie("access_token", token, {
				httpOnly: true,
				secure: true,
				sameSite: 'strict',
				maxAge: 900000 // 15M
			});

			res.cookie("refresh_token", safeRToken, {
				httpOnly: true,
				secure: true,
				sameSite: "strict",
				maxAge: 604800000 // 7D
			});

		}catch(e){
			throw e;
		};
	};

	storeRefreshToken = async(userId:string, token:string):Promise<string> => {
		if(!token) throw new AuthError("Failed to provide valid token.", 401);
		if(!userId) throw new AppError("User not found.", 404);
		try{
			 await this.db.query(
				`INSERT INTO tokens(user_id, token) 
				VALUES($1, $2)
				RETURNING token`
				, [userId, token]
			);

			return token;
		}catch(err){
			throw err;
		}
	};

	deleteRefreshToken = async(userId:string, token:string) => {
		if(!userId) throw new AuthError("User not found.", 404);
		if(!token) throw new AppError("Failed to provide valid token.", 401);
		try{
			await this.db.query( "DELETE FROM tokens WHERE user_id = $1",[userId]);
		}catch(err){
			throw err;
		};
	};

	getRefreshToken = async(userId:string):Promise<string> => {
		if(!userId) throw new AppError("User not found.", 404);
		try{
			const { rows } = await this.db.query( "SELECT token FROM tokens WHERE user_id = $1", [userId]);

			const decrypted = crypt.decrypt(rows[0].token);
			return decrypted;
		}catch(err){
			throw err;
		};
	};

	verifyRefreshToken = async(token:string):Promise<string> => {
		if(!token) throw new AuthError("Failed to provide valid token.");
		try{
			const decryptedRefresh = crypt.decrypt(token);

			const verified = this.token.verifyRefresh(decryptedRefresh);
			if(!verified) throw new AuthError("Failed to provide valid token.");	

			const { id } = this.token.decode(decryptedRefresh) as { id:string, iat:number, exp:number };

			return id;
		}catch(e:Error | any){
			throw e;
		};
	};

	storeQuoteToken = async(quoteId:string, token:string):Promise<{ expiry:string, token:string }> => {
		if(!quoteId) throw new AppError("Failed to provide quote id.", 400);
		if(!token) throw new AppError("Failed to provide valid token.", 400);
		try{
			const encrypted = crypt.encrypt(token);
			const results = await this.db.query(
			    `INSERT INTO quote_tokens (quote_id, token) 
			    VALUES($1, $2) 
			    RETURNING expires_at::date::text, token
			    `, [quoteId, encrypted]
			);

		return {
			expiry:results.rows[0].expires_at,
			token:results.rows[0].token
		};
		}catch(err){
			throw err;
		}
	};

	getQuoteToken = async(id:string, quoteId:string):Promise<string> => {
		if(!id) throw new AppError("User not found.", 404);
		if(!quoteId) throw new AppError("Quote not found.", 404);
		try{
			const results = await this.db.query(
			    `SELECT token FROM quote_tokens
			    WHERE user_id = $1
			    AND quote_id = $2
			    `, [id, quoteId]
			);

			const decrypted = crypt.decrypt(results.rows[0].token);
			return decrypted;
		}catch(err){
			throw err;
		}
    };
};


