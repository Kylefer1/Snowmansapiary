// Independent weather and event streams keep rendering and navigation from consuming randomness.
export function noise(seed,t,k=0){
  let x=seed^Math.imul(t+371,0x9e3779b1)^Math.imul(k+11,0x85ebca6b);
  x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
  return ((x^(x>>>16))>>>0)/4294967296;
}
