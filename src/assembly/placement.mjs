export const initialPlacement=Object.freeze({x:30,z:20,rotation:90});
export function checkPlacement(p){
 if(![p.x,p.z,p.rotation].every(Number.isFinite))return 'Invalid placement';
 const angle=Math.abs(((p.rotation%360)+540)%360-180);
 if(angle>5)return 'Incorrect orientation: rotate to 0°.';
 if(Math.hypot(p.x,p.z)>5)return 'Outside snap range: align within 5 mm.';
 return 'Aligned: ready to snap.';
}
