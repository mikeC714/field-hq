import type { NEW_QUOTE, STATUS_FILTER, FETCH_QUOTES, QUOTE_QUERY } from "./quote.d.ts";


interface QUOTE_SERVICE{
	getQuotes:(data:FETCH_QUOTES) => Promise<{ quotes:Array<QUOTE_QUERY>, total:number; }>;
	createQuote:(quote:NEW_QUOTE) => Promise<{ customerId:string, quote:{ id:string, idSlice:string, createdAt:string | Date } }>;
	changeQuoteStatus:(quoteId:string, status:string) => Promise<void>;
	deleteQuote:(quoteId:string, userId:string) => Promise<void>;
	monitorQuotes:(userId:string) => Promise<void>;
	getQuoteById:(userId:string, quoteId:string) => Promise<QUOTE_QUERY>;
	getQuoteCountByStatus:(userId:string, status:Array<Partial<STATUS_FILTER>>) => Promise<Array<{ completed:number, unpaid:number, approved:number }>>;
	getMonthlyTotal:(userId:string) => Promise<number>;
};


export { QUOTE_SERVICE };
