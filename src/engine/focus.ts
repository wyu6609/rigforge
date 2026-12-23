import {motherboardLayout,mmToUnits as u} from "../data/catalog";
import {PSU_ANCHOR} from "./models/chassis";
type V=[number,number,number];
export function focusPose(step:number,boardY:number,aspect:number){
 const socket=motherboardLayout.socket;
 const m2=motherboardLayout.m2[0],pcie=motherboardLayout.pcie[0];
 const targets:V[]=[[u(socket[0]),boardY+.35,u(socket[2])],[.51,boardY+.55,-.74],[u(m2[0]),boardY+.25,u(m2[2])],[u(socket[0]),boardY+1,u(socket[2])],[.4,1,.5],[PSU_ANCHOR[0],.8,PSU_ANCHOR[2]],[u(pcie[0])+.4,boardY+.9,u(pcie[2])],[.4,1,.5]];
 const distances=[2.5,3.5,2.8,4.8,9,4.2,6,9];
 const i=Math.max(0,Math.min(7,step)),target=targets[i];
 const d=distances[i]*Math.max(1,1/Math.max(.35,aspect));
 return {target,position:[target[0]+d*.48,target[1]+d*.55,target[2]+d*.68] as V};
}
