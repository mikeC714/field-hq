import { AppError, AuthError } from "../error/error.ts";
import { catchAsync, crypt } from "../lib/lib.ts";
import type { Request, Response } from "express";
import type { VALIDATED_REQUEST } from "../types/param.d.ts";
import type { CONTROLLER_CONFIG } from "../types/controller.d.ts";



export class EmailController{
	private config:CONTROLLER_CONFIG;

	constructor(config:CONTROLLER_CONFIG){
		this.config = config;
	};

	sendPasswordReset = catchAsync(async(req:Request<{ email:string }>, res:Response) => {
		const { email } = req.body;
		if(!email) throw new AppError("Failed to provide email.", 400);

		const user = await this.config.authService.getUser(email);
		if(!user) throw new AuthError("Invalid credentials.");

		const token = this.config.token.signEmail({ id:user.id, purpose:"password_reset" }, "5m");
		const safe = crypt.encrypt(token!);

		await this.config.emailService.sendPassReset(user.email!, safe);

		return res.status(200).json({ success:true });
	});
	
	sendQuote = catchAsync(async(req:VALIDATED_REQUEST | any, res:Response) => { 
		const userId = req.user;
		const { quote, customerId } = await this.config.quoteService.createQuote({ userId, ...req.body });

		const emailToken = this.config.token.signEmail({ userId, quoteId:quote.id, customerId, purpose: "quote_acceptance" }, "2d")
		const { expiry, token } = await this.config.tokenService.storeQuoteToken(quote.id, emailToken);
		const link = `${process.env.FRONTEND_URL}/quote/acceptance?token=${token}`;

		const user = await this.config.authService.getUserById(userId);
			
		await this.config.emailService.sendQuote({ 
			...req.body, 
			user, 
			quote:{ 
				data:quote, 
				createdAt:quote.createdAt 
			}}, 
			link, 
			expiry 
		);

		return res.status(200).json({ success: true });
    });


};
