import type { Request } from "express";


interface TOKEN_SERVICE{
	genCookies: (res:Response | any, userId:string) => Promise<void>;	
	storeRefreshToken: (userId:string, token:string) => Promise<string>;	
	deleteRefreshToken: (userId:string, token:string) => Promise<void>;	
	getRefreshToken: (userId:string) => Promise<string>;	
	verifyRefreshToken: (token:string) => Promise<string>;	
	storeRefreshToken: (userId:string, token:string) => Promise<void>;	
	storeQuoteToken: (quoteId:string, token:string) => Promise<{ expiry:string, token:string }>;
	getQuoteToken: (id:string, quoteId:string) => Promise<string>;	
};

export { TOKEN_SERVICE };
