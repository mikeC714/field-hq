import { hash } from "bcrypt";
import type { USER } from "../../types/auth/user.d.ts";
import type { Pool } from "pg";

async function insertUser(testDb:Pool, user:USER, override?:any){
	const data = {
		...user,
		...override
	};

	const safe = await hash(data.password, 4); 
	const { rows } = await testDb.query(
		`INSERT INTO users
		(first_name, last_name, email, password)
		VALUES($1, $2, $3, $4)
		RETURNING id, first_name, last_name, email, password
		`,[data.firstName, data.lastName, data.email, safe]
	);

	return rows[0];
};

export { insertUser };
