export const steps=['CPU','RAM','SSD','Cooler','Motherboard','PSU','GPU'];
export const advance=(n)=>Math.min(steps.length,Math.max(0,n+1));
export const retreat=(n)=>Math.max(0,n-1);
