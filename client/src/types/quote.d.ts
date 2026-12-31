import type { LABOR } from "./labor.d.ts";
import type { MATERIAL } from "./material.d.ts";
import type { CUSTOMER } from "./customer.d.ts";


type STATUS = "all" | "sent" | "approved" | "unpaid"| "pending"| "completed" | "draft";

interface QUOTE{
	hourlyRate:number;
	markup:number;
	total:number;
	customer:CUSTOMER;	
	labor:Array<LABOR>;
	material:Array<MATERIAL>;
};

export{ QUOTE, STATUS }; 
