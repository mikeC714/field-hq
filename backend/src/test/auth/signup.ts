import request from "supertest";
import assert from "node:assert";
import { describe, before, after, afterEach, test } from "node:test";
import { compare } from "bcrypt";
import { build } from "../../app.ts";
import { AuthService } from "../../auth/service/auth.ts";
import { validateEmail } from "../../lib/lib.ts";
import { testDb } from "../../config/db.ts";
import { resend } from "../../config/resend.ts";
import { user } from "../mock/user.ts";
import { insertUser } from "../utils/user.ts";
import type { USER } from "../../types/auth/user.d.ts";
import type { AUTH_SERVICE } from "../../types/auth/authService.d.ts";



describe("POST. Auth Signup testing", async() => {
	let server:any;
	let req:any;
	let service:AUTH_SERVICE;

	async function signupReq(user?:USER, override?:object){
		const mock =  override ? { 
			...override,
			...user,
		} : user; 

		const res = await req
					.post("/api/auth/signup")
					.set("Content-type", "application/json")
					.send(mock);
				
		return res;

	};

	before(async() => {
		server = await build(testDb, resend)
		req = request(server);
		service = new AuthService(testDb);
	});

	afterEach(async() => {
		await testDb.query("TRUNCATE users CASCADE");
	});

	after(async() => {
		await testDb.query("TRUNCATE users CASCADE")
		await testDb.query("TRUNCATE tokens CASCADE")
		await testDb.end();
	});

	describe("Unit", () => {
		let newUser:USER;

		test("New User", async() => {
			newUser = await service.storeNewUser(user);
			assert.strictEqual(newUser, user);
		});

		test("Password hash", async() => {
			const pass = "superDuperFake"		
			const hash = await service.hashPass(pass, 8);
			const valid = await compare(pass, hash);

			assert.strictEqual(valid, true);
		});

		test("Validate email", async() => {
			const valid = validateEmail(user.email);
			assert.strictEqual(valid, true);
		});
	});

	describe("Integration", () => {
		
		test("Sucessful signup", async() => {
			const res = await signupReq(user);
			assert.strictEqual(res.statusCode, 201);
		});	

		test("Fail due to duplicate user", async() => {

			before(async() => {
				try{
					await insertUser(testDb, user);
				}catch(e){
					throw e;
				}
			});

			const res = await signupReq(user); 			
			assert.strictEqual(res.statusCode, 409);

		});

		test("Fail due to invalid email domain", async() => {
			const res = await signupReq(user, { email:"superDuperFake@email.com" });
			assert.strictEqual(res.statusCode, 400);
		});

		test("Fial due to not providing all fields", async() => {
			const res = await signupReq(user, { firstName: "", lastName: "" });
			assert.strictEqual(res.status, 400);
		});
	});
});



