import Link from 'next/link';
export default function SectionHeader({title,href,label='See all'}:{title:string,href?:string,label?:string}){return <div className="flex items-center justify-between mb-3"><h2 className="section-title">{title}</h2>{href&&<Link className="text-sm font-bold text-[#176b4d]" href={href}>{label}</Link>}</div>}
