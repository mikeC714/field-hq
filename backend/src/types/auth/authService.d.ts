import type { USER, USER_QUERY } from "./user.d.ts";


interface AUTH_SERVICE{
	hashPass: (password:string, rounds:number) => Promise<string>;	
	storeNewUser: (user:USER) => Promise<USER>;
	getUser: (email:string) => Promise<USER_QUERY>;
	getUserById: (userId:string) => Promise<USER>;
	deleteUser: (userId:string) => Promise<void>;
	flagUser: (userId:string) => Promise<void>; 
	validatePassword: (userId:string, password:string) => Promise<boolean>; 
	updatePassword: (userId:string, password:string) => Promise<void>; 
};

export { AUTH_SERVICE } 
