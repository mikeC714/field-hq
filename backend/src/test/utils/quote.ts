import { Pool } from "pg";


async function insertQuote(db:Pool, customerId:string, quote:any){
	try{
		const { rows } = await db.query(
			`
			INSERT INTO quotes
			(customer_id, status, hourly, markup, total)
			VALUES($1, $2, $3, $4, $5)
			RETURNING id, customer_id, created_at;
			`,[customerId, quote.status, quote.hourlyRate, quote.markup, quote.total]	
		);

		return rows[0].id;

	}catch(e:Error | any){
		db.query("ROLLBACK");
		throw e;
	}
};

async function insertQuotes(db:Pool, customers:Array<string>, quotes:Array<any>){
	let res:any;
	
	quotes.forEach((qt:any, i:number) => {
		qt.customerId = customers[i];
	});

	try{
		await db.query("BEGIN")
			
			for(const qt of quotes){
				res = await db.query(
					`
					INSERT INTO quotes
					(customer_id, status, hourly, markup, total)
					VALUES($1, $2, $3, $4, $5)
					RETURNING id
					`,[qt.customerId, qt.status, qt.hourlyRate, qt.markup, qt.total]	
				);
			}

		await db.query("COMMIT");

		return res.rows;

	}catch(e:Error | any){
		db.query("ROLLBACK");
		throw e;
	}
};

export{ insertQuote, insertQuotes };
