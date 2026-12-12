import assert from "node:assert"
import { test, describe, before, beforeEach, after, afterEach } from "node:test";
import { testDb } from "../../config/db.ts";
import { user } from "../mock/user.ts";
import { insertUser } from "../utils/user.ts";
import { insertCustomers } from "../utils/customer.ts";
import { truncate } from "../utils/truncate.ts";
import { customers, customer } from "../mock/customer.ts";
import { CustomerService } from "../../service/customer.ts";
import type { USER_QUERY } from "../../types/auth/user.d.ts";
import type { CUSTOMER_SERVICE } from "../../types/customer/service.d.ts";




describe("Customer unit tests", () => {
	let service:CUSTOMER_SERVICE;
	let mockUser:USER_QUERY;
	let data:any;

	before(async() => {
		mockUser = await insertUser(testDb, user);
		data = await insertCustomers(testDb, mockUser.id, customers);
		service = new CustomerService(testDb);
	});

	after(async() => {
		await truncate(testDb, "users");
		await truncate(testDb, "customers");
	});

	describe("Successful", async() => {

		test("Create new customer", async() => {
			assert.ok(await service.createCustomer(mockUser.id, customer));
		});

		test("Delete customer", async() => {
			const firstEntry = data[0].id;
			await assert.doesNotReject(async() => await service.delete(mockUser.id, firstEntry));
		});

		test("Get customer all ids", async() => {
			const res = await service.getAllCustomerIds(mockUser.id);
			assert.strictEqual(Array.isArray(res), true);
			assert.strictEqual(res.length, 10);
		});

		test("Get all customer info", async() => {
			const res = await service.getAllCustomerInfo(mockUser.id);	
			const firstEntry = res[0];

			if(firstEntry === undefined) throw new Error(`All Customer Info, undefined variable. Test failed.`);

			assert.strictEqual(Array.isArray(res), true);
			assert.strictEqual(res.length, 10);
			assert.strictEqual(typeof firstEntry, "object");
			assert.strictEqual(Object.keys(firstEntry).length, 7);
		});

		test("Get customer using customer id", async() => {
			const id = data[0].id
			const res = await service.getCustomerInfo(mockUser.id, id);

			assert.strictEqual(typeof res, "object");
			assert.strictEqual(Object.keys(res).length, 7);
			assert.strictEqual(typeof res.id, "string");
			assert.strictEqual(typeof res.first_name, "string");
			assert.strictEqual(typeof res.last_name, "string");
			assert.strictEqual(typeof res.email, "string");
			assert.strictEqual(typeof res.phone, "string");
			assert.strictEqual(typeof res.address, "string");
		});

	});	

	describe("Failures", async() => {
		test("Fail to provide userId", async() => {
			const id = data[0].id;

			await assert.rejects(service.createCustomer(mockUser.id, customer), "Invalid user.");
			await assert.rejects(service.getAllCustomerInfo(mockUser.id), "Invalid user.");
			await assert.rejects(service.getAllCustomerIds(mockUser.id), "Invalid user.");
			await assert.rejects(service.getCustomerInfo(mockUser.id, id), "Invalid user.");
		});

		test("Delete customer that doesn't exist", async() => {
			assert.strictEqual(await service.getCustomerInfo(mockUser.id, "superFakeCustomer"), []);
		});

		test("Delete customer that doesn't belong to user", async() => {
			const id = data[0].id
			await assert.rejects(service.delete(mockUser.id, id))
		});
	});	
});
