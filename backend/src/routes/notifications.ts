import { Router } from 'express';
import { CustomerService } from "../service/customer.ts";
import { NotificationService } from "../service/notifications.ts";
import { NotificationController } from "../controllers/notifications.ts";


export function NotificationRoutes(notificationService:NotificationService, customerService:CustomerService){
	const router = Router();

	const controller = new NotificationController(notificationService, customerService);

	router.get('/notifications', controller.allNotifications)

	return router; 
};
