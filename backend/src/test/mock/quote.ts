const quote = {
	quote:{
		hourlyRate:"2000",
		markup:"10.2",
		total:"100",
		status:"pending",
	},
	customer:{
		firstName:"Joe",
		lastName:"Smith",
		email:"superDuperFakeemial@email.com",
		phone:"(410) 888-1240",
		address:"123 Happy St.",
	},
	labor:[
		{
			desc:"Changed light bulb",
			hours:1,
		},
		{
			desc:"Changed outlet",
			hours:4,
		},
		{
			desc:"Pool install",
			hours:10,
		},
		{
			desc:"Panel install",
			hours:12,
		},
	],
	materials:[
		{
			desc:"light bulb",
			quantity:1,
			unitCost:200,
		},
		{
			desc:"2 AWG Wire 50ft",
			quantity:1,
			unitCost:500,
		},
		{
			desc:"Panel",
			quantity:1,
			unitCost:220,
		},
		{
			desc:"Pool",
			quantity:1,
			unitCost:10000,
		},
	]
};

const quotes = [ 
	{
		hourlyRate:2000,
		markup:10.2,
		total:100,
		status:"pending",
	},
	{
		hourlyRate:4000,
		markup:12.2,
		total:8200,
		status:"approved",
	},
	{
		hourlyRate:100,
		markup:0,
		total:100,
		status:"completed",
	},
	{
		hourlyRate:10000,
		markup:20,
		total:200000,
		status:"unpaid",
	},
	{
		hourlyRate:100,
		markup:8,
		total:800,
		status:"unpaid",
	},
	{
		hourlyRate:2200,
		markup:15,
		total:2530,
		status:"sent",
	},
]

export { quote, quotes };
