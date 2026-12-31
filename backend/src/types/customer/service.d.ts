import type { CUSTOMER, CUSTOMER_QUERY } from "./customer.d.ts";

interface CUSTOMER_SERVICE{
	createCustomer:(userId:string, customer:CUSTOMER) => Promise<string>;
	getAllCustomerIds:(userId:string) => Promise<Array<string>>;
	getAllCustomerInfo:(userId:string) => Promise<Array<CUSTOMER_QUERY>>;
	getCustomerInfo:(userId:string, customerId:string) => Promise<CUSTOMER_QUERY>;
	delete:(userId:string, customerId:string) => Promise<void>;
};

export{ CUSTOMER_SERVICE };
