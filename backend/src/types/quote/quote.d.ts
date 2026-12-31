import { Redis } from "ioredis";
import type { LABOR } from "./labor.d.ts";
import type { MATERIALS } from "./materials.d.ts";
import type { CUSTOMER } from "../customer/customer.d.ts";
import type { QUOTE_SERVICE } from "./service.d.ts";
import type { TOKEN } from "../auth/token.d.ts";
import type { TOKEN_SERVICE } from "../auth/tokenService.d.ts";


type STATUS_FILTER = "all" | "draft" | "pending" | "completed" | "approved" | "unpaid";

interface FETCH_QUOTES{
	userId:string;
	customerIds:Array<string>;
	filter:STATUS_FILTER;
	limit:number;
	offset:number;
}

interface QUOTE{
	id?:string;
	status:STATUS_FILTER;
	hourlyRate:number;
	markup:number;
	total:number;
};

interface QUOTE_QUERY{
	id:string;
	status:STATUS_FILTER;
	hourlyRate:number;
	markup:number;
	subTotal:number;
	total:number;
	created_at:string;
	customer:CUSTOMER;
	materials:Array<MATERIALS>;
	labor:Array<LABOR>;
};

interface NEW_QUOTE{
	userId:string;
	quote:QUOTE;
	customer:CUSTOMER;
	labor:Array<LABOR>;
	materials:Array<MATERIALS>;
};

interface QUOTE_CONFIG{
	db:Pool;
	customerService:CUSTOMER_SERVICE;
}

export{ QUOTE, QUOTE_QUERY, NEW_QUOTE, QUOTE_CONFIG, FETCH_QUOTES, STATUS_FILTER };
