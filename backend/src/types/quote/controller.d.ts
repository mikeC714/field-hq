import type { Redis } from "ioredis";
import type { CONTROLLER_CONFIG } from "../server/controller.d.ts";
import type { CUSTOMER_SERVICE } from "../customer.d.ts";
import type { QUOTE_SERVICE } from "./service.d.ts";
import type { EMAIL_SERVICE } from "./email/service.d.ts";

interface QUOTE_CONFIG extends CONTROLLER_CONFIG{
	customerService:CUSTOMER_SERVICE;
	quoteService?:QUOTE_SERVICE;
	emailService?:EMAIL_SERVICE;	
	redis:Redis;
};



export { QUOTE_CONFIG };
