import { destinations } from '@/lib/data'; import DestinationDetailClient from '@/components/DestinationDetailClient';
export function generateStaticParams(){return destinations.map(d=>({slug:d.slug}))}
export default async function DestinationPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params; const d=destinations.find(x=>x.slug===slug)||destinations[0]; return <DestinationDetailClient d={d}/>}
