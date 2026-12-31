import request from "supertest";
import { describe, before, after, test } from "node:test";
import assert from "node:assert";
import { build } from "../../app.ts";
import { testDb } from "../../config/db.ts";
import { resend } from "../../config/resend.ts"
import { AuthService } from "../../auth/service/auth.ts";
import { user } from "../mock/user.ts";
import { insertUser } from "../utils/user.ts";
import { truncate } from "../utils/truncate.ts";
import type { AUTH_SERVICE } from "../../types/auth/authService.d.ts";
import type { USER } from "../../types/auth/user.d.ts";



describe("POST. Auth Login testing", async() => {
	let req:any;
	let app:any;
	let service:AUTH_SERVICE;
	let mockUser:USER;

	async function loginReq(mockUser:USER, override?:object){
		mockUser = override ?
			{
				...mockUser,
				...override
			} : mockUser;

		const res = await req(app)
				.post("api/auth/login")
				.set("Content-type", "application/json")
				.send({ email: mockUser.email, password: mockUser.password  });

		return res;
	};

	before(async() => {
		app = await build(testDb, resend);
		req = request(app);
		service = new AuthService(testDb);
		mockUser = await insertUser(testDb, user);
	});

	after(async() => {
		await truncate(testDb, "users");
	});

	test("Unit", async() => {
		assert.strictEqual(service.getUser(mockUser.email), mockUser);
		assert.rejects(service.getUser(""), "Invalid Credentials");	
	});

	describe("Integration", () => {

		test("Successful login", { timeout:5000 }, async() => {
			const res = await loginReq(mockUser);
			assert.strictEqual(res.statusCode, 200);
		});

		test("Fail due to invalid user", { timeout:5000 }, async() => {
			const res = await loginReq(mockUser, { email:"superDuperFake@yahoo.com" });
			assert.strictEqual(res.statusCode, 401);
		});

		test("Fail due to invalid user", { timeout:5000 }, async() => {
			const res = await loginReq(mockUser, { password:"dangerouspassword" });
			assert.strictEqual(res.statusCode, 401);
		});

		test("Fail due to excessive requests", { timeout:5000 }, async() => {
			for(let i = 0; i <= 5; i++){
				await loginReq(mockUser,{ email:"fakeEmail", password:"fakePassword"} )
			};

			const res = await loginReq(mockUser);
			assert.strictEqual(res.statusCode, 429);
		});

	});	
});


