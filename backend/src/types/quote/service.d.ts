import type { NEW_QUOTE, STATUS_FILTER, FETCH_QUOTES, QUOTE } from "./quote.d.ts";


interface QUOTE_SERVICE{
	getQuotes:(data:FETCH_QUOTES) => Promise<{ quotes:Array<QUOTE>, total:number; }>;
	createQuote:(quote:NEW_QUOTE) => Promise<{ customerId:string, quote:{ id:string, createdAt:string | Date } }>;
	changeQuoteStatus:(quoteId:string, status:string) => Promise<void>;
	deleteQuote:(quoteId:string, userId:string) => Promise<void>;
	monitorQuotes:(userId:string) => Promise<void>;
	getQuoteById:(quoteId:string, userId:string) => Promise<QUOTE>;
	getQuoteCountByStatus:(userId:string, status:Array<Partial<STATUS_FILTER>>) => Promise<Array<{ completed:number, unpaid:number, approved:number }>>;
	getMonthlyTotal:(userId:string) => Promise<number>;
	getAllQuoteInfo:(quoteId:Array<string>) => Promise<Array<QUOTE> | Array<string>>;
};


export { QUOTE_SERVICE };
