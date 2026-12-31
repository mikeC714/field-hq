import type { Pool } from "pg";

async function truncate(db:Pool, table:string){
	try{
		await db.query(`TRUNCATE ${table} ON CASCADE`);
	}catch(e){
		throw e;
	}
};

export { truncate };
