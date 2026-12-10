import type { CONTROLLER_CONFIG } from "../customer.d.ts";
import type { TOKEN } from "../auth/token.d.ts";
import type { TOKEN_SERVICE } from "../auth/tokenService.d.ts";
import type { EMAIL_SERVICE } from "../"
import type { AUTH_SERVICE } from "../auth/authService.d.ts";
import type { QUOTE_SERVICE } from "../quote/service.d.ts";


interface EMAIL_CONFIG extends CONTROLLER_CONFIG{
	emailService:EMAIL_SERVICE;
	authService:AUTH_SERVICE;
	token:TOKEN;
	tokenService:TOKEN_SERVICE;
	quoteService:QUOTE_SERVICE;
};

interface EMAIL_CONTROLLER{

};

export { EMAIL_CONFIG, EMAIL_CONTROLLER };
