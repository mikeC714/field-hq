import assert from "node:assert"
import { test, describe, before, after } from "node:test";
import { testDb } from "../../config/db.ts";
import { user } from "../mock/user.ts";
import { quote, quotes } from "../mock/quote.ts";
import { customers, customer } from "../mock/customer.ts";
import { insertUser } from "../utils/user.ts";
import { insertCustomers, insertCustomer } from "../utils/customer.ts";
import { insertQuote, insertQuotes } from "../utils/quote.ts";
import { truncate } from "../utils/truncate.ts";
import { QuoteService } from "../../service/quote.ts";
import { CustomerService } from "../../service/customer.ts";
import type { USER_QUERY } from "../../types/auth/user.d.ts";
import type { NEW_QUOTE } from "../../types/quote/quote.d.ts";
import type { QUOTE_SERVICE } from "../../types/quote/service.d.ts";
import type { CUSTOMER_SERVICE } from "../../types/customer/service.d.ts";


describe("Unit tests", () => {
	let mUser:USER_QUERY;
	let cusIds:Array<string>;
	let mQuotes:any;
	let service:QUOTE_SERVICE;
	let customerService:CUSTOMER_SERVICE;

	before(async() => {
		mUser = await insertUser(testDb, user);
		customerService = new CustomerService(testDb);
		service = new QuoteService({ db:testDb, customerService });
		cusIds = await insertCustomers(testDb, mUser.id, customers);
		mQuotes = await insertQuotes(testDb, cusIds, quotes);
	});

	after(async() => {
		await truncate(testDb, "users"); 
		await truncate(testDb, "customers"); 
		await truncate(testDb, "quotes"); 
		await testDb.end();
	});

	describe("Successful", () => {

		test("Get quotes", async() => {
			const res = await service.getQuotes({
				userId:mUser.id,
				customerIds:cusIds,
				filter:"all",
				limit:15,
				offset:15
			}); 
			
			assert.strictEqual(Object.keys(res).length, 2);
			assert.strictEqual(Array.isArray(res.quotes), true);
			assert.strictEqual(typeof res.total, "number");
			assert.strictEqual(res.total > 0, true);
		});

		test("Get quote by id", async() => {
			const quoteId = mQuotes[0];
			const quote = await service.getQuoteById(mUser.id, quoteId);

			assert.strictEqual(Array.isArray(quote), true);
			assert.strictEqual(Object.keys(quote).length, 5);
			assert.strictEqual(Object.keys(quote.customer).length, 6);	
		});

		test("Get quote status count", async() => {
			const quotes = await service.getQuoteCountByStatus(mUser.id, ["completed", "approved", "unpaid"]);	
			const [ completed, approved, unpaid ] = quotes;
			
			assert.strictEqual(typeof completed, "number");
			assert.strictEqual(typeof approved, "number");
			assert.strictEqual(typeof unpaid, "number");
			assert.strictEqual(quotes.length, 3);
		});

		test("Get quote monthly total", async() => {
			const total = await service.getMonthlyTotal(mUser.id);

			assert.strictEqual(typeof total, "number");
			assert.strictEqual(total > 0, true);
		});

		test("Change quote status", async() => {
			const quoteId = mQuotes[0];	
				
			assert.doesNotReject(async() => await service.changeQuoteStatus(quoteId, "approved"));
			assert.ok(async() => await service.changeQuoteStatus(quoteId, "unpaid"));
		});

		test("Delete quote", async() => {
			const quoteId = mQuotes[0];	

			assert.doesNotReject(async() => await service.deleteQuote(mUser.id, quoteId));
			assert.rejects(async() => await service.deleteQuote(mUser.id, quoteId));
		});

		test("Create quote", async() => {
			const quote:NEW_QUOTE = {
				userId:mUser.id,
				quote:{
					status:"approved",
					hourlyRate:12,
					markup:10,
					total:400000,
				},
				customer:{
					firstName:"",
					lastName:"",
					email:"",
					address:"",
					phone:"",
				},
				labor:[

				],
				materials:[

				]
			};

			const newQuote = await service.createQuote(quote);

			assert.strictEqual(Object.keys(newQuote).length, 2);
			assert.strictEqual(Object.keys(newQuote.quote), 2);
			assert.strictEqual(newQuote.customerId, "string");
			assert.strictEqual(newQuote.quote.id, "string");
			assert.strictEqual(newQuote.quote.createdAt, "string");
			assert.doesNotReject(async() => await service.createQuote(quote));
		});
	});

	describe("Failures", () => {

		test("Get quotes", async() => {
		});

		test("Change quote status", async() => {
			assert.rejects();
		});

		test("Delete quote", async() => {
			const userId = await insertUser(testDb, user);
			const customerId = await insertCustomer(testDb, userId, customer);
			const quoteId = await insertQuote(testDb, customerId, quote);

			await assert.rejects(service.deleteQuote(mUser.id, quoteId));
			await assert.rejects(service.deleteQuote("fakeUser", quoteId));
				
			await service.deleteQuote(userId, quoteId);
			await assert.rejects(service.deleteQuote(userId, quoteId), "Quote not found.");
		});

		test("Create quote", async() => {
			const userId = undefined;
			const quote:NEW_QUOTE = {
				userId,
				quote:{
					status:"approved",
					hourlyRate:12,
					markup:10,
					total:400000,
				},
				customer:{
					firstName:"",
					lastName:"",
					email:"",
					address:"",
					phone:"",
				},
				labor:[

				],
				materials:[

				]
			};

			await assert.rejects(async() => await service.createQuote(quote));
		});

		test("Get monthly total", async() => {
			await assert.rejects(service.getMonthlyTotal(mUser.id), "Invalid user.");
		});

		test("Get quote status count", async() => {
			await assert.rejects(service.getQuoteCountByStatus(mUser.id, []), "Failed to provide status.")
			await assert.rejects(service.getQuoteCountByStatus("fakeUser123", ["completed", "approved", "unpaid"]), "Invalid user.")
			await assert.rejects(service.getQuoteCountByStatus("fakeUser123", ["completed", "approved", "unpaid"]), "Invalid user.")
		});
	});
});
