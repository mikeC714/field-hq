interface CUSTOMER{
	id?:string;
	firstName:string;
	lastName:string;
	email:string;
	address:string;
	phone:string;
};

interface CUSTOMER_QUERY{
	id?:string;
	first_name:string;
	last_name:string;
	email:string;
	address:string;
	phone:string;
};


export{ CUSTOMER, CUSTOMER_QUERY };
