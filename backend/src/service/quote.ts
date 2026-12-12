import { date } from "../lib/lib.ts";
import { AppError, AuthError } from "../error/error.ts";
import type { QUOTE_CONFIG } from "../types/quote/quote.d.ts";
import type { NEW_QUOTE } from "../types/quote/quote.d.ts";
import type { FETCH_QUOTES, QUOTE } from "../types/quote/quote.d.ts";
import type { QUOTE_SERVICE } from "../types/quote/service.d.ts";


export class QuoteService implements QUOTE_SERVICE{
	private config:QUOTE_CONFIG;

	constructor(config:QUOTE_CONFIG){
		this.config = config; 
	}

	getQuotes = async(data:FETCH_QUOTES):Promise<{ quotes:Array<QUOTE>, total:number }> => {
		const { userId, customerIds, filter, limit, offset } = data;

		if(!userId) throw new AuthError("Invalid user", 404);

		try{

			/*
			 * WHAT NEEDS TO BE DONE
			 *
			 * QUERY quotes 
			 * - id
			 * - customer_id
			 * - status
			 * - total
			 * - markup 
			 * - description
			 * - created_at
			 *
			 * LEFT JOIN materials ON quotes.id 
			 * - quote_id  
			 * - material
			 * - total
			 * - quantity
			 * 
			 * LEFT JOIN labor ON quotes.id 
			 * - quote_id
			 * - hours
			 * - hourly_rate
			 * - total
			 *
			 * 
			*/	
			

			const results = filter !== "all" ? 
			(
				await this.config.db.query(
					`
						SELECT 
							qt.id, qt.customer_id, 
							qt.status, qt.total, 
							qt.markup, qt.created_at,
							COALESCE(mat.items, '[]'::json) AS materials,
							COALESCE(lab.items, '[]'::json) AS labor,
							COUNT(*) OVER() AS total_count
						FROM quotes qt
						LEFT JOIN LATERAL (
							SELECT json_agg(m.*) AS items 
							FROM materials m
							WHERE m.quote_id = qt.id 
						) mat ON true	
						LEFT JOIN LATERAL (
							SELECT json_agg(l.*) AS items
							FROM labor l
							WHERE l.quote_id = qt.id
						) lab ON true
						WHERE user_id = $1
							AND status = $2
							AND customer_id = ANY ($3::uuid[])
						ORDER BY created_at ASC
						LIMIT $4 OFFSET $5
					`, [userId, filter, customerIds, limit, offset]
				)
			):(
				await this.config.db.query(
					`
						SELECT 
							qt.id, qt.customer_id, 
							qt.status, qt.total, 
							qt.markup, qt.created_at,
							COALESCE(mat.items, '[]'::json) AS materials,
							COALESCE(lab.items, '[]'::json) AS labor,
							COUNT(*) OVER() AS total_count
						FROM quotes qt
						LEFT JOIN LATERAL (
							SELECT json_agg(m.*) AS items 
							FROM materials m
							WHERE m.quote_id = qt.id 
						) mat ON true	
						LEFT JOIN LATERAL (
							SELECT json_agg(l.*) AS items
							FROM labor l
							WHERE l.quote_id = qt.id
						) lab ON true
						WHERE user_id = $1
							AND status = $2
							AND customer_id = ANY ($3::uuid[])
						ORDER BY created_at ASC
						LIMIT $4 OFFSET $5
				  `, [userId, customerIds, limit, offset]
				) 
			);

			return {
			    quotes: results?.rows,
			    total: parseInt(results?.rows[0].total_count) ?? 0
			}

		}catch(err){
			throw err;
		};
	};

	changeQuoteStatus = async(quoteId:string, status:string):Promise<void> => {
		if(!quoteId) throw new AppError("Quote not found.", 404);
		try{    
			await this.config.db.query(
			    `UPDATE quotes 
			    SET status = $1::quote_status_type
			    WHERE id = $2
			    `, [status, quoteId]
			);
		}catch(err){
			throw err;
		};
	};

	createQuote = async(newQuote:NEW_QUOTE):Promise<{ customerId:string, quote:{ id:string, createdAt:string } }> => {
		const { userId, customer, quote, labor, materials } = newQuote;
		if(!userId) throw new AuthError("User not found", 404);
		try{

			await this.config.db.query("BEGIN");
				const customerId = await this.config.customerService.createCustomer(userId, customer);

				const { rows } = await this.config.db.query(
					`
					INSERT INTO quotes
					(customer_id, status, hourly, markup, total)
					VALUES($1, $2, $3, $4, $5)
					RETURNING id, customer_id, created_at;
					`,[customerId, quote.status, quote.hourlyRate, quote.markup, quote.total]
				); 

				const quoteId = rows[0].id;
				const createdAt = rows[0].created_at;

				for(const lab of labor){
					await this.config.db.query(
						`INSERT INTO labor
						(quote_key, descr, hours)
						VALUES($1,$2,$3)
						`,[quoteId, lab.description, lab.hours]
					);
				}

				for(const mat of materials){
					await this.config.db.query(
						`INSERT INTO materials 
						(quote_key, descr, qty, unit_cost)
						VALUES($1,$2,$3,$4)
						`,[quoteId, mat.description, mat.quantity, mat.unitCost]
					);
				};

			await this.config.db.query("COMMIT");

			return{
				customerId,
				quote:{ 
					id:quoteId, 
					createdAt 
				}
			};
			
		}catch(err){
			await this.config.db.query("ROLLBACK");
			throw err;
		}
	}

	deleteQuote = async(quoteId:string, userId:string):Promise<void> => {
		if(!userId) throw new AppError("User not found.", 404);

		try{
			const { rowCount } = await this.config.db.query(
			    `DELETE FROM quotes 
			    WHERE id = $1 
			    AND user_key = $2`
			    , [quoteId, userId]
			);
			
			if(rowCount === 0) throw new AppError(`Quote:${quoteId} not found`, 404); 
 
		}catch(err){
			throw err;
		};
	};

	monitorQuotes = async(userId:string):Promise<void> => {
		if(!userId) throw new AppError("User not found.", 404);
		try{
			const { rows }  = await this.config.db.query(
				`SELECT id, status, created_at 
				FROM quotes 
				WHERE user_id = $1 
				AND status = 'APPROVED' 
				AND created_at <= NOW() - INTERVAL '6 days'
			    `, [userId]
			);

			// IF NO OVERDUE QUOTES RETURN

			if(!rows.length) return;	

			const qtIds = rows.map(qt => qt.id); 

			await this.config.db.query(
				`UPDATE quotes 
				SET status = 'UNPAID' 
				WHERE id = ANY($1::uuid[]) 
				`, [qtIds]
			);

		}catch(err){
			throw err;
		};
	};

	getQuoteById = async(quoteId:string, userId:string):Promise<QUOTE> => {
		if(!userId) throw new AuthError("User not found", 404);
		if(!quoteId) throw new AppError("Failed to provide quote Id. Please provide quote Id in order to get quote.", 400);
		try{
			const { rows } = await this.config.db.query(
				`SELECT * FROM quotes q
				WHERE id = $1
				INNER JOIN customers c
				ON c.id = q.customer_id
				AND c.user_id = $3
				`,[quoteId, userId]
			);

			return rows;
		}catch(err){
			throw err;
		}
	};

	getQuoteCountByStatus = async(userId:string, status:Array<string>):Promise<Array<{ completed:number, approved:number, unpaid:number }>> => {
		if(!userId) throw new AuthError("Invalid user.", 404);
		if(status.length === 0) throw new AppError("Failed to provide status", 400);

		try{
			const { rows } = await this.config.db.query(
				`SELECT status, COUNT(*) AS count
				FROM quotes
				WHERE user_key = $1
				AND status = ANY($2::text[])
				GROUP BY status
				ORDER BY count DESC
				`,[userId, status]
			);
	
			return rows;
		}catch(e:Error | any){
			throw e;	
		};
	};

	getMonthlyTotal = async(userId:string):Promise<number> => {
		if(!userId) throw new AuthError("Invalid user.", 404);
		try{
			const { rows } = await this.config.db.query(
				`SELECT SUM(total) AS total_value
				   FROM quotes
				   WHERE user_key = $1
				   AND created_at >= $2
				   AND created_at <= $3
				   AND status = 'completed'
				   `, [userId, date.startOfMonth, date.endOfMonth]
			);

			return rows[0]?.total_value ?? 0;
		}catch(e:Error | any){
			throw e;
		};
	};

	getAllQuoteInfo = async(quoteIds:Array<string>):Promise<Array<QUOTE> | Array<string>> => {
		try{
			const results = await this.config.db.query(
			    `SELECT description, hours, hourly_rate, quote_id
			    FROM labor
			    WHERE quote_id = ANY ($1)
			    `, [quoteIds]
			);
			
			return results.rows || []
		}catch(err){
			throw err;
		};
	};
};

