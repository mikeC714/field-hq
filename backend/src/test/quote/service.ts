import assert from "node:assert"
import { test, describe, before, after } from "node:test";
import { testDb } from "../../config/db.ts";
import { user } from "../mock/user.ts";
import { insertUser } from "../utils/user.ts";
import { insertCustomers } from "../utils/customer.ts";
import { truncate } from "../utils/truncate.ts";
import { customers } from "../mock/customer.ts";
import { QuoteService } from "../../service/quote.ts";
import { CustomerService } from "../../service/customer.ts";
import type { USER_QUERY } from "../../types/auth/user.d.ts";
import type { QUOTE_SERVICE } from "../../types/quote/service.d.ts";
import type { CUSTOMER_SERVICE } from "../../types/customer/service.d.ts";


describe("Unit tests", () => {
	let mUser:USER_QUERY;
	let mQuotes:any;
	let service:QUOTE_SERVICE;
	let customerService:CUSTOMER_SERVICE;

	before(async() => {
		mUser = await insertUser(testDb, user);
		customerService = new CustomerService(testDb);
		service = new QuoteService({ db:testDb, customerService });
		const cusIds = await insertCustomers(testDb, mUser.id, customers);
		mQuotes = await insertQuotes(testDb, quotes, cusIds);
	});

	after(async() => {
		await truncate(testDb, "users"); 
		await truncate(testDb, "customers"); 
		await truncate(testDb, "quotes"); 
		await testDb.end();
	});

	describe("Successful", () => {

		test("Get quotes", async() => {

		});

		test("Get quote by id", async() => {
			const quoteId = mQuotes[0];
			const quote = await service.getQuoteById(mUser.id, quoteId);

			assert.strictEqual(Array.isArray(quote), true);
			assert.strictEqual(Object.keys(quote).length, 5);
			assert.strictEqual(Object.keys(quote.customer).length, 6);	
		});

		test("Get quote status count", async() => {

		});

		test("Get quote monthly total", async() => {

		});

		test("Change quote status", async() => {

		});

		test("Delete quote", async() => {

		});

		test("Create quote", async() => {

		});

		test("Get all quote info", async() => {

		});

	});

	describe("Failures", () => {
		
	});
});
