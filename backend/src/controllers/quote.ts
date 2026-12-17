import { catchAsync, crypt } from "../lib/lib.ts";
import { AppError, AuthError } from "../error/error.ts";
import type { Request, Response } from "express";
import type { CUSTOMER } from "../types/customer/customer.d.ts";
import type { STATUS_FILTER } from "../types/quote/quote.d.ts";
import type { QUOTE_CONFIG } from "../types/quote/controller.d.ts";

interface CACHED{
	customerData:object;
	total:number;
	totalPages:number;
};

interface QUOTE_PARAMS{
	quoteId:string;
} 

export class QuoteController{
	private config:QUOTE_CONFIG

	constructor(config:QUOTE_CONFIG){
		this.config = config;
	};

	getQuoteInfo = catchAsync(async(req:Request<QUOTE_PARAMS>, res:Response) => {
		const userId = req.user;
		const quoteId = req.params.quoteId;
		
		if(!userId) throw new AppError("Invalid user");
		if(!quoteId) throw new AppError("Failed to provided required contents.");

		const quote = await this.config.quoteService.getQuoteById(quoteId, userId);

		return res.status(200).json({ quote });
	});


    getAllQuotes = catchAsync(async(req:Request<{}, {}, {}, { filter:STATUS_FILTER, page:string, limit:string }>, res:Response) => {
		const userId = req.user;
		const filter = req.query.filter || "all";
		const page  = parseInt(req.query.page)  || 1;
		const limit = parseInt(req.query.limit) || 15;
		const offset = (page - 1) * limit;

		if(!userId) throw new AuthError("Invalid user.");

		// check cache
		let cached = await this.config.redis.get(`${userId}`);

		//if there is cache data return that immediately
		if(cached && cached !== null){
			const parsed:CACHED = JSON.parse(cached);

			return res.status(200).json({
				success: true,
				customer: parsed.customerData,
				paginated:{
					total: parsed.total,
					page,
					limit,
					totalPages: parsed.totalPages,
					nextPage: page < Math.ceil(parsed.total / limit),
					prevPage: page > 1 
				}
			});
		};

		const [customerIds, customers] = await Promise.all([
			this.config.customerService.getAllCustomerIds(userId), 
			this.config.customerService.getAllCustomerInfo(userId)
		]);

		//no customers just return
		if(!customers || customers.length === 0){
			return{
				customer: {
					quote:{
						job:{}		
					},
				},
				paginated:{
					total:0,
					page:1,
					limit,
					totalPages:1,
					nextPage: false,
					prevPage: false
				}
			};
		};

		const { quotes, total } = await this.config.quoteService.getQuotes({ customerIds, userId, filter, limit, offset });

		const totalPages = Math.ceil(total / limit);      

		// set cache value
		// cache will expire in 10mins
		// next function call will redefine cache
		await this.config.redis.set(`${userId}`, JSON.stringify({ quotes, total, totalPages }), 'EX', 10_000);

		// this return is strictly assuming that the cache is null  
		return res.status(200).json({
			success: true,
			quotes,
			paginated: {
				total,
				page,
				limit,
				totalPages,
				nextPage: page < Math.ceil(total / limit),
				prevPage: page > 1
			}
		});
	});

	createQuote = catchAsync(async(req:Request, res:Response) =>{
		const userId = req.user;
		const { customer } = req.body;

		for(const [_, val] of Object.entries(customer as CUSTOMER)){
			if(val.length === 0) throw new AppError("Missing Customer Input. Please fill all input fields.", 400);
		};
		const { quote , customerId } = await this.config.quoteService.createQuote({ ...req.body, userId });

		const emailToken = this.config.token.signEmail({ id:userId, quoteId:quote.id, customerId }, "1d");
		await this.config.tokenService.storeQuoteToken(quote.id , emailToken);

		return res.status(201).json({
			quoteId: quote.id,
		});
	});

	deleteQuote = catchAsync(async(req:Request<QUOTE_PARAMS>, res:Response) => {
		const userId = req.user;
		const quoteId = req.params.quoteId
		if(!userId) throw new AuthError("Invalid user.");

		await this.config.quoteService.deleteQuote(quoteId, userId);

		return res.sendStatus(200);
	});

	monthlyQuoteInfo = catchAsync(async(req:Request, res:Response) => {
		const user = req.user;
		if(!user) throw new AuthError("User not found.", 404);

		const [ quotes, monthlyTotal ] = await Promise.all([
			this.config.quoteService.getQuoteCountByStatus(user, ["completed", "approved", "unpaid"]),
			this.config.quoteService.getMonthlyTotal(user)
		]);

		const [ completed, approved, unpaid ] = quotes; 

		return res.status(200).json({ 
			quote:{ 
				completed,
				approved,
				unpaid
			},
			monthlyTotal 
		});
	});

	quoteAccept = catchAsync(async(req:Request<{}, {}, {}, { token:string }>, res:Response) => {
		const token = req.query.token;
		if(!token) return res.status(400).json({ error:"Link has expired. Get in contact with sender inorder to send link again" });

		const decrypted = crypt.decrypt(token);

		const valid:any = this.config.token.verifyEmail(decrypted);
		if(valid.payload.purpose !== "quote_acceptance") return res.redirect(302, `${process.env.FRONTEND_URL}/404`);

		const quote = await this.config.quoteService.getQuoteById(valid.customerId, valid.quoteId)
		if(!quote) return res.status(400).json({ error:"Failed to find valid quote." });

		return res.sendStatus(200);
	});

	quoteAcceptConfirm = catchAsync(async(req:Request<{}, {}, {}, { token:string }>,res:Response) => {
		const token = req.query.token;
		if(!token) return res.redirect(302, `${process.env.FRONTEND_URL}/404`);

		const decrypted = crypt.decrypt(token);
		const valid:any = this.config.token.verifyEmail(decrypted);
		if(valid.payload.purpose !== "quote_acceptance") return res.redirect(302, `${process.env.FRONTEND_URL}/404`);


		const quote = await this.config.quoteService.getQuoteById(valid.customerId, valid.quoteId);
		if(!quote) return res.status(400).json({ error:"Failed to find valid quote." });
		if(quote.status === "approved") return res.status(200);

		await this.config.quoteService.changeQuoteStatus(valid.payload.quoteId, "APPROVED");
		return res.sendStatus(200);
	});
}
