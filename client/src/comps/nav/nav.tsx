import { About } from "./about.tsx"
import { Features } from "./features.tsx"
import { DropDown } from "./dropdown.tsx"
import { Card } from "./card.tsx";
import { features, about } from "../../utils/nav.tsx";
import { ChevronDown } from "lucide-react";
import type { NAVBAR } from "../../types/nav.d.ts";
import type { ElementType } from "react";


export function Nav({ hovered, showDrop, setShow, openAuth }:NAVBAR){

	const NAV = ["Features", "About"];	

	const DROP_DOWN_CONFIG:Record<string, { wrapper:ElementType, items:Array<{ img:any, para:string }> }> = {
		Features:{ wrapper:Features, items:features },
		About:{ wrapper:About, items:about },
	};

	const ACTIVE = hovered?.id ? DROP_DOWN_CONFIG[hovered?.id] : null;
	const ACTIVE_WRAPPER = ACTIVE?.wrapper;

	return(
		<div className="nav">
			<div className="navLogo">Field HQ</div>	
			<ul className="navList">
				{NAV.map((key:string) => (
					<li 
						key={key} 
						onMouseEnter={() => setShow({ id:key, open:true }) }
						onMouseLeave={() => setShow({ id:key, open:false })}
						className="navListItem"
					>
						{key} <ChevronDown 
								className="navArrow" 
								size={14}
							/>
					</li>
				))}
				{showDrop && ACTIVE_WRAPPER && (
					<DropDown>
						<ACTIVE_WRAPPER>
							{ACTIVE.items.map((val, i) => (
								<Card 
									key={i}
									img={val.img}
									para={val.para}
								/>
							))}
						</ACTIVE_WRAPPER>
					</DropDown>
				)}
				<li className="navListItem">
					<button className="loginBtn" onClick={() => openAuth(true)}>Login</button>
				</li>
			</ul>
		</div>
	)
}
