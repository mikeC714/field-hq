import { AuthError } from "../error/error.ts";

// change to cron job
export async function monitorQuotes(req, res, next){
	const user = req.user;
	if(!user) throw new AuthError("Unauthorized user. Failed to provide user ID");
    try{
        await quoteService.monitorQuotes(user);
        next();
    }catch(err){
        next(err);
    }
}
