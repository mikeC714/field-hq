import { AuthError, AppError } from "../error/error.ts";
import type { Pool } from "pg";
import type { CUSTOMER, CUSTOMER_QUERY } from "../types/customer/customer.d.ts";
import type { CUSTOMER_SERVICE } from "../types/customer/service.d.ts";

export class CustomerService implements CUSTOMER_SERVICE{
	private db:Pool;

	constructor(db:Pool){
		this.db = db;
	};

	createCustomer = async(userId:string, customer:CUSTOMER):Promise<string> => {
		if(!userId) throw new AuthError("Invalid user.", 404);
		try{
			const { rows } = await this.db.query(
				` INSERT INTO customers
					(user_id, first_name, last_name, email, phone, address)
				VALUES($1, $2, $3, $4, $5, $6)
				RETURNING id
				`, [userId, customer.firstName, customer.lastName, customer.email, customer.phone, customer.address]
			);

			return rows[0].id;
		}catch(e:Error | any){
			throw e;
		}
	};

	delete = async(userId:string, customerId:string):Promise<void> => {
		if(!userId) throw new AuthError("Invalid user.", 404);
		try{
			await this.db.query(
				`DELETE FROM customers
				WHERE user_id = $1
				AND id = $2
				`,[userId, customerId]
			);
		}catch(e:Error | any){
			throw e;
		}
	};

	getAllCustomerIds = async(userId:string):Promise<Array<string>> => {
		if(!userId) throw new AuthError("Invalid user.", 404);
		try{
			const { rows } = await this.db.query(
				`SELECT array_agg(id) AS ids
				FROM customers
				WHERE user_id = $1
				`,[userId]
			);

			return rows[0].ids;

		}catch(e:Error | any){
			throw e;
		};
	}; 

	getAllCustomerInfo = async(userId:string):Promise<Array<CUSTOMER_QUERY>> => {
		if(!userId) throw new AuthError("Invalid user.", 404);
		try{
			const { rows } = await this.db.query(
				`SELECT * 
				FROM customers
				WHERE user_id = $1
				`,[userId]
			);

			return rows;
		}catch(e:Error | any){
			throw e;
		};
	};

	getCustomerInfo = async(userId:string, customerId:string):Promise<CUSTOMER_QUERY> => {
		if(!userId) throw new AuthError("Invalid user.", 404);
		try{
			const { rows } = await this.db.query(
				`SELECT *
				FROM customers
				WHERE user_id = $1
				AND customer_id = $2
				`,[userId, customerId]
			);

			return rows[0];
		}catch(e:Error | any){
			throw e;
		};
	};
};


