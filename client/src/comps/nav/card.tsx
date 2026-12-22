export function Card({ img, para }:any){
	return(
		<div className="navCard">
			<div className="navCardImg">{img}</div>	
			<div className="navCardPara">{para}</div>	
		</div>
	)
}
