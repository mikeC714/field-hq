import type { Response, Request } from "express";
import type { USER } from "./user.d.ts";

interface AUTH_CONTROLLER{
	signup:(req:Request, res:Request<Pick<USER, "id" | "firstName" | "lastName">>) => Promise<void>;	
	login:(req:Request, res:Request<Pick<USER, "id" | "firstName" | "lastName">>) => Promise<void>;	
	logout:(req:Request, res:Request) => Promise<void>;	
	deleteUser:(req:Request, res:Request) => Promise<void>;	
	passwordReset:(req:Request, res:Request) => Promise<void>;	
	passwordResetAccept:(req:Request, res:Request) => Promise<void>;	
}; 

export { AUTH_CONTROLLER };
