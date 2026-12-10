interface AUTH{
	signAccess: (payload:{ id:string }) => void; 
	signRefresh: (payload:{ id:string }) => void;
	signEmail: ()
};

export { AUTH };
