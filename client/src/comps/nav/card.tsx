export function Card({ img, para }:{ img:any, para:string }){
	return(
		<div className="navCard">
			<div className="navCardImg">{img}</div>	
			<div className="navCardPara">{para}</div>	
		</div>
	)
}
