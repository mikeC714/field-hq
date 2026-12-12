import type { CUSTOMER } from "../../types/customer/customer.d.ts";
import { Pool } from "pg";


async function insertCustomers(db:Pool, userId:string, customers:Array<CUSTOMER>){
	let res:any;
	try{
		db.query("BEGIN");	
			for(const customer of customers){
				res = await db.query(
					`
					INSERT INTO customers
					(user_id, first_name, last_name, phone, email, address)
					VALUES ($1, $2, $3, $4, $5, $6)
					RETURNING * 
					`,[userId, customer.firstName, customer.lastName, customer.phone, customer.email, customer.address]
				);
			};	
		db.query("COMMIT");

		return res.rows;

	}catch(e:Error | any){
		db.query("ROLLBACK");
		throw e;
	}
};

export{ insertCustomers };
