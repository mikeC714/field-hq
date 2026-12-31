import type { Dispatch, SetStateAction } from "react";

interface NAVBAR{
	hovered:{ id:string | null, open:boolean };
	showDrop:boolean;
	setShow:Dispatch<SetStateAction<{ id:string | null, open:boolean }>>
	openAuth:Dispatch<SetStateAction<boolean>>;
};

export { NAVBAR };
