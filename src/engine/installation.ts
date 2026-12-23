// Reversible normalized paths, in board-local scene units.
const ramp=(p:number,a:number,b:number)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
const ease=(p:number)=>p*p*(3-2*p);
export const INSTALL_DURATION=1200;
export function memoryPose(p:number){
 const approach=ease(ramp(p,0,.55));
 return {height:4.15*(1-approach),a: .18*(1-ease(ramp(p,.55,.75))),b:.18*(1-ease(ramp(p,.75,1)))};
}
export function ssdPose(p:number){
 const angle=Math.PI/6*(1-ease(ramp(p,.65,1)));
 const approach=ease(ramp(p,0,.5));
 const insert=ease(ramp(p,.5,.65));
 const half=.8015/2;
 return {angle,x:.10*(1-insert)+half*(Math.cos(angle)-1),y:4.3*(1-approach)+half*Math.sin(angle)};
}
export function coolerPose(p:number){
 return {height:4.45*(1-ease(ramp(p,0,.82))),screw:ease(ramp(p,.82,1))};
}

// Offsets from the existing mounting anchors. The open horizontal chassis
// permits top-down insertion; align horizontally before lowering.
export const CHASSIS_INSTALL_DURATION=800;
export function boardPose(p:number){
 return {x:0,y:.43*(1-ease(ramp(p,0,1))),z:0};
}
export function psuPose(p:number){
 return {x:0,y:4.75*(1-ease(ramp(p,.25,1))),z:.08*(1-ease(ramp(p,0,.25)))};
}
export function gpuPose(p:number){
 return {x:.04*(1-ease(ramp(p,0,.25))),y:4.9*(1-ease(ramp(p,.25,1))),z:0};
}
