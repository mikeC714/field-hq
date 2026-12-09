import { rateLimit } from 'express-rate-limit';


const limiters = {
	base: rateLimit({
		message: { error: "Too many request, please try again later." },
		windowMs: 15 * 60 * 1000, 
		limit: 20,
		statusCode: 429,
		ipv6Subnet: 56,
		skipSuccessfulRequests: true,
	}),
	auth:rateLimit({
		message: { error: "Too many request, please try again later." },
		windowMs: 15 * 60 * 1000, 
		limit: 3,
		statusCode: 429,
		ipv6Subnet: 56,
		skipSuccessfulRequests: true,
	})
};


export { limiters };
