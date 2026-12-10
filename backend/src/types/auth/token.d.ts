interface TOKEN{
	signAccess: (payload:{ id:string }) => string; 
	signRefresh: (payload:{ id:string }) => string;
	signEmail: (payload:{ id:string, customerId:string }, expiresIn:string) => void;
	verify: (token:string) => { id:string } | void;
	verifyRefresh: (token:string) => { id:string } | void;
	verifyEmail: (token:string) => { id:string, customerId:string } | void;
	decode: (token:string) => { id:string } | { id:string, customerId:string } | any;
};

export { TOKEN };
