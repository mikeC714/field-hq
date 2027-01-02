import { useState, memo } from "react";
import { Nav } from "../comps/nav/nav.tsx";
import { Auth } from "./auth.tsx";
import { Hero } from "../comps/display/hero.tsx";
import { Body } from "../comps/display/body.tsx";
import { useUnmount } from "../hooks/unmount.tsx";


export function Display(){
	const [openAuth, setOpenAuth] = useState<boolean>(false);
	const [hovered, setHovered] = useState<{id:string | null, open:boolean}>({ id:null, open:false });
	const MemoNav = memo(Nav); 

	const showDrop = useUnmount(hovered?.open, 440_000);

	return(
		<div className="display">
			{ openAuth && <Auth closeAuth={setOpenAuth} /> }	
			<header className="displayHeader">
				<MemoNav 
					hovered={hovered}
					showDrop={showDrop}
					setShow={setHovered}
					openAuth={setOpenAuth} 
				/>
			</header>
			<main className="displayMain">
				<Hero />
				<Body />
			</main>
		</div>
	)
};
