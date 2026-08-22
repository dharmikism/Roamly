import { TripDay } from './types';
export const inr = (n:number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n);
export const daysBetween = (a:string,b:string) => Math.max(1, Math.round((new Date(b).getTime()-new Date(a).getTime())/86400000)+1);
export const uid = () => Math.random().toString(36).slice(2,9);
export function routeUrl(day: TripDay){
  const pts = day.activities.map(a=>encodeURIComponent(`${a.lat},${a.lng}`));
  if(!pts.length) return 'https://maps.google.com';
  if(pts.length===1) return `https://www.google.com/maps/search/?api=1&query=${pts[0]}`;
  const origin=pts[0], destination=pts[pts.length-1], waypoints=pts.slice(1,-1).join('%7C');
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${waypoints?`&waypoints=${waypoints}`:''}&travelmode=driving`;
}
export function haversineKm(a:{lat:number,lng:number},b:{lat:number,lng:number}){const R=6371; const dLat=(b.lat-a.lat)*Math.PI/180; const dLon=(b.lng-a.lng)*Math.PI/180; const x=Math.sin(dLat/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLon/2)**2; return 2*R*Math.asin(Math.sqrt(x));}
export function dayDistance(day:TripDay){return day.activities.slice(1).reduce((s,a,i)=>s+haversineKm(day.activities[i],a),0)}
