import type { TOKEN } from "./auth/token.d.ts";
import type { TOKEN_SERVICE } from "./auth/tokenService.d.ts";
import type { AUTH_SERVICE } from "./auth/authService.d.ts";
import type { Redis } from "ioredis";


interface CONTROLLER_CONFIG{
	authService?:AUTH_SERVICE;	
	tokenService?:TOKEN_SERVICE;	
	token?:TOKEN;
};



export { CONTROLLER_CONFIG };
