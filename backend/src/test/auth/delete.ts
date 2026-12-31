import request from "supertest";
import assert from "node:assert"
import { build } from "../../app.ts";
import { test, describe, before, beforeEach, after, afterEach } from "node:test";
import { AuthService } from "../../auth/service/auth.ts";
import { testDb } from "../../config/db.ts";
import { resend } from "../../config/resend.ts";
import { user } from "../mock/user.ts";
import { insertUser } from "../utils/user.ts";
import { signTokens } from "../utils/token.ts";
import { truncate } from "../utils/truncate.ts";
import type { AUTH_SERVICE } from "../../types/auth/authService.d.ts";
import type { USER } from "../../types/auth/user.d.ts";


describe("delete user", () => {
	let app:any;
	let req:any;
	let mockUser:USER;
	let tokens:{ access:string, refresh:string };
	let service:AUTH_SERVICE;

	async function deleteReq(data:{ mockUser:USER, tokens:{ access:string, refresh:string }}){
		const res = req(app)
				.delete("api/auth/delete")
				.set("user", [`user=${data.mockUser.id}`])
				.set(`Cookie`,[`access_token=${data.tokens.access}; refresh_token=${data.tokens.refresh}`])
				.send({ password: data.mockUser.password });

		return res;
	};

	before(async() => {
		app = await build(testDb, resend);	
		req = request(app);
		service = new AuthService(testDb);
	});

	beforeEach(async() => {
		mockUser = await insertUser(testDb, user);
		tokens = await signTokens(mockUser.id!);
	});

	afterEach(async() => {
		await truncate(testDb, "users");
	});

	after(async() => {
		await truncate(testDb, "users");
	});

	test("Unit", async() => {
		await assert.doesNotReject(() => service.deleteUser(mockUser.id!)); 
		await assert.rejects(() => service.deleteUser(""), "User not found");
	});

	describe("Integration", () => {

		test("Successful delete", async() => {
			const res = await deleteReq({
				mockUser,
				tokens
			});
		
			assert.strictEqual(res.status, 200);
		});

		test("Fail due to providing invalid password", async() => {
			mockUser = {
				...mockUser,
				password:"superDuperFakePassword"
			};

			const res = await deleteReq({
				mockUser,
				tokens
			});

			assert.strictEqual(res.status, 401);
		});

		test("Fail due to not providing a password", async() => {
			mockUser = {
				...mockUser,
				password:""
			};

			const res = await deleteReq({
				mockUser,
				tokens
			});

			assert.strictEqual(res.status, 401);
		});

		test("Fail due to not providing tokens", async() => {
			const res = await deleteReq({
				mockUser,
				tokens
			});

			assert.strictEqual(res.status, 401);
		});

	});
});
