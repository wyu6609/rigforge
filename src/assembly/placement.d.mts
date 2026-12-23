export type Placement={x:number;z:number;rotation:number};
export const initialPlacement:Readonly<Placement>;
export function checkPlacement(p:Placement):string;
