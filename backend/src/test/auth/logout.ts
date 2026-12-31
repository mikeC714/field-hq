import dotenv from "dotenv";
const envPath = new URL("./.env", import.meta.url).pathname;
dotenv.config({ path: envPath});
import request from "supertest";
import { describe, before, beforeEach, after, afterEach, test } from "node:test";
import assert from "node:assert";
import { build } from "../../app.ts";
import { testDb } from "../../config/db.ts";
import { resend } from "../../config/resend.ts";
import { user } from "../mock/user.ts";
import { signTokens } from "../mock/token.ts";
import { insertUser } from "../utils/user.ts";
import { insertTokens } from "../utils/tokens.ts";
import { truncate } from "../utils/truncate.ts";
import type { USER_QUERY } from "../../types/auth/user.d.ts";




describe("POST. Auth Logout testing", async() => {
	let server:any;
	let req:any;
	let tokens:any;
	let mockUser:USER_QUERY;


	before(async() => {
		try{
			server = await build(testDb, resend);
			req = request(server);
		}catch(e){
			throw e;
		}
	});

	beforeEach(async() => {
		mockUser = await insertUser(testDb, user);	
		tokens = await signTokens(mockUser.id!);
		await insertTokens(testDb, tokens, mockUser.id);
	})

	afterEach(async() => {
		await truncate(testDb, "users");
		await truncate(testDb, "tokens");
	});

	describe("Integration", () => {

		test("Sucessful logout", async() => {

			const res = await req
						.post("/api/auth/logout")
						.set("Cookie", [`access_token=${tokens?.access}`, `refresh_token=${tokens?.refresh}`])

			assert.strictEqual(res.statusCode, 200);
		});	

		test("Fail due to invalid cookies", async() => {

			const tokens = await signTokens(mockUser.id, { 
				access:"somethingSus", 
				refresh:"somethingEvenMoreSus" 
			});

			const res = await req
						.post("/api/auth/logout")
						.set("Cookie", [`access_token=${tokens?.access}`, `refresh_token=${tokens?.refresh}`])

			assert.strictEqual(res.statusCode, 401);

		});


		test("Fail due to expired cookies", async() => {
			const res = await req
						.post("/api/auth/logout")

			assert.strictEqual(res.statusCode, 401);
		});
	});

	after(async() => {
		await testDb.query("TRUNCATE users CASCADE")
		await testDb.query("TRUNCATE tokens CASCADE")
		await testDb.end();
	});
});



