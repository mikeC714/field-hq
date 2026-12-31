import assert from "node:assert"
import request from "supertest";
import { build } from "../../app.ts";
import { resend } from "../../config/resend.ts";
import { test, describe, before, after } from "node:test";
import { testDb } from "../../config/db.ts";
import { user } from "../mock/user.ts";
import { quote, quotes } from "../mock/quote.ts";
import { customers, customer } from "../mock/customer.ts";
import { insertUser } from "../utils/user.ts";
import { insertCustomers, insertCustomer } from "../utils/customer.ts";
import { insertQuote, insertQuotes } from "../utils/quote.ts";
import { signTokens } from "../utils/token.ts";
import { truncate } from "../utils/truncate.ts";
import { QuoteService } from "../../service/quote.ts";
import { CustomerService } from "../../service/customer.ts";
import type { USER_QUERY } from "../../types/auth/user.d.ts";
import type { QUOTE_QUERY } from "../../types/quote/quote.d.ts";
import type { QUOTE_SERVICE } from "../../types/quote/service.d.ts";
import type { CUSTOMER_SERVICE } from "../../types/customer/service.d.ts";


describe("Quote integration tests", () => {
	let app:any;
	let req:any;
	let tokens:any;
	let mUser:USER_QUERY;
	let cusIds:Array<string>;
	let mQuotes:Array<QUOTE_QUERY>;
	let service:QUOTE_SERVICE;
	let customerService:CUSTOMER_SERVICE;

	async	function quoteReq(path:string, method:"get" | "getP" | "post" | "delete", data?:{ quote?:any, tokens?:any }, overrides?:any):Promise<any>{
		const values = {
			...data,
			...overrides,
		};
	
		switch (method){
			case "get":
				return async() => await req(app)
							.get(path)
							.set("Cookie", [`access_token=${values.tokens.access}; refresh_token=${values.tokens.refresh}`]);
			case "getP":
				return async() => await req(app)
							.get(path)
							.set("Cookie", [`access_token=${values.tokens.access}; refresh_token=${values.tokens.refresh}`]);
			case "post":
				return async() => await req(app)
							.post(path)
							.set("Cookie", [`access_token=${values.tokens.access}; refresh_token=${values.tokens.refresh}`])
							.set("Content-type", "application/json")
							.send(values.quote);
			case "delete":
				return async() => await req(app)
							.delete(path)
							.set("Cookie", [`access_token=${values.tokens.access}; refresh_token=${values.tokens.refresh}`])
							.set("Content-type", "application/json");
		};
	}

	before(async() => {
		mUser = await insertUser(testDb, user);
		customerService = new CustomerService(testDb);
		service = new QuoteService({ db:testDb, customerService });
		cusIds = await insertCustomers(testDb, mUser.id, customers);
		mQuotes = await insertQuotes(testDb, cusIds, quotes);
		tokens = await signTokens(mUser.id); 
		app = await build(testDb, resend)
		req = request(app);
	});

	after(async() => {
		await truncate(testDb, "users"); 
		await truncate(testDb, "customers"); 
		await truncate(testDb, "quotes"); 
		await testDb.end();
	});
	  
	describe("Success", () => {

		test("Fetch quotes", async() => {
			const res = await quoteReq("api/quote", "get", { tokens });
			assert.strictEqual(res.status, 200);
		});

		test("Fetch monthly info ", async() => {
			const res = await quoteReq(`api/quote/monthly`, "get", { tokens });
			assert.strictEqual(res.status, 200);
		});

		test("Fetch quote info using id", async() => {
			const quoteId = mQuotes[0]?.id;
			const res = await quoteReq(`api/quote/info/${quoteId}`, "getP", { tokens });
			assert.strictEqual(res.status, 200);

		});
		
		test("Create a new quote", async() => {
			const res = await quoteReq(`api/quote/create`, "post", { quote, tokens });
			assert.strictEqual(res.status, 201);
			assert.strictEqual(Object.entries(res.body).length, 3);
		});

		test("Delete quote using id", async() => {
			const quoteId = mQuotes[0]?.id;
			const res = await quoteReq(`api/quote/delete/${quoteId}`, "delete", { tokens });
			assert.strictEqual(res.status, 200);
		});
	});

	describe("Failures", () => {

		test("Fetch quotes", async(t) => {
			await t.test("Fails to provide valid cookies", async() => {
				const res = await quoteReq("api/quote", "get", { quote }); 
				assert.strictEqual(res.status, 401)
							
			});

			await t.test("Fails to provide req params", async() => {
				const res = await quoteReq("api/quote/info", "get", { quote, tokens }); 
				assert.strictEqual(res.status, 400)
			});

			await t.test("Provide an id that isn't found", async() => {
				const res = await quoteReq(`api/quote/info/${123}`, "get", { quote, tokens }); 
				assert.strictEqual(res.status, 400)
			});
		});

		test("Fetch monthly info ", async() => {
			const res = await quoteReq("api/quote/monthly", "get");
			assert.strictEqual(res.status, 401);
		});

		test("Fetch quote info using id", async(t) => {
			const quoteId = mQuotes[0]?.id;

			await t.test("Fails to provide valid cookies", async() => {
				const res = await quoteReq(`api/quote/info/${quoteId}`, "get");
				assert.strictEqual(res.status, 400);
			});

			await t.test("Fails to provide quoteId", async() => {
				const res = await quoteReq(`api/quote/info/`, "get", { tokens });
				assert.strictEqual(res.status, 401);
			});

		});
		
		test("Create a new quote", async(t) => {
			await t.test("Failed to provide all required fields", async() => {

			});

			await t.test("Invalid cookies", async() => {

			});
		});

		test("Delete quote using id", async(t) => {
			await t.test("Failed to provide id", async() => {
				const res = await quoteReq(`api/quote/delete/`, "delete", { tokens });
				assert.strictEqual(res.status, 400);
			});

			await t.test("Provided id that doesn't exist", async() => {
				const res = await quoteReq(`api/quote/delete/${123}`, "delete", { tokens });
				assert.strictEqual(res.status, 400);
			})

			await t.test("Invalid cookies", async() => {
				const res = await quoteReq(`api/quote/delete/`, "delete");
				assert.strictEqual(res.status, 400);
			})

		});
	});


});
