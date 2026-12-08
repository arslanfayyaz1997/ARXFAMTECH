import {useEffect,useRef,useState,FormEvent} from 'react';
import {motion,useInView,AnimatePresence} from 'framer-motion';
import {Menu,X,ArrowUp,ChevronLeft,ChevronRight,BadgeCheck,Clock,Award,Mail,Linkedin,Instagram,Facebook,MessageCircle,Sparkles,Cpu,Layers} from 'lucide-react';
import {CONFIG} from './config';import {tracks,trackFilters,services,steps,projects,partners} from './data';

const nav=[['Home','home'],['Internships','internships'],['Services','services'],['Courses','courses'],['Projects','projects'],['About Us','founder']];
const scene=(h:number)=>({background:`radial-gradient(circle at 30% 20%,hsl(${h} 70% 85%),transparent 60%),linear-gradient(135deg,hsl(${h} 60% 92%),hsl(${h} 55% 72%))`});
const Logo=()=>(<a href="#home" className="flex items-center gap-2"><img src="/logo-symbol.png" alt="" className="h-9 w-auto"/><span className="font-display text-xl font-extrabold tracking-tight">ARSFAMTECH</span></a>);

function Header(){const[s,setS]=useState(false);const[o,setO]=useState(false);const[a,setA]=useState('home');
useEffect(()=>{const f=()=>setS(scrollY>20);f();addEventListener('scroll',f);
const io=new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&setA(x.target.id)),{rootMargin:'-45% 0px -50% 0px'});
nav.forEach(([,id])=>{const el=document.getElementById(id);el&&io.observe(el)});return()=>{removeEventListener('scroll',f);io.disconnect()}},[]);
return(<header className={`fixed inset-x-0 top-0 z-50 transition ${s||o?'bg-white/90 shadow-sm backdrop-blur':'bg-transparent'}`}>
<div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3"><Logo/>
<nav aria-label="Main" className="hidden items-center gap-1 lg:flex">{nav.map(([l,id])=><a key={id} href={'#'+id} className="relative px-3 py-2 text-sm font-medium">{l}{a===id&&<motion.span layoutId="ind" className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded bg-leaf-500"/>}</a>)}
<a href="#portal" className="btn btn-p ml-3 !py-2 text-sm">Internship Portal</a></nav>
<button className="lg:hidden" aria-label="Toggle menu" aria-expanded={o} onClick={()=>setO(!o)}>{o?<X/>:<Menu/>}</button></div>
{o&&<nav className="grid gap-1 px-5 pb-4 lg:hidden">{[...nav,['Internship Portal','portal']].map(([l,id])=><a key={id} onClick={()=>setO(false)} href={'#'+id} className="rounded-lg px-3 py-2 hover:bg-leaf-100">{l}</a>)}</nav>}</header>)}

function Slider({items,h=320}:{items:{t:string;sub:string;hue:number}[];h?:number}){const[i,setI]=useState(0);const[p,setP]=useState(false);
useEffect(()=>{if(p)return;const id=setInterval(()=>setI(x=>(x+1)%items.length),4000);return()=>clearInterval(id)},[p,items.length]);
return(<div className="relative overflow-hidden rounded-[2rem] ring-1 ring-leaf-200" style={{height:h}} onMouseEnter={()=>setP(true)} onMouseLeave={()=>setP(false)} aria-roledescription="carousel">
<AnimatePresence mode="wait"><motion.div key={i} initial={{opacity:0,scale:1.05}} animate={{opacity:1,scale:1}} exit={{opacity:0}} transition={{duration:.5}} className="absolute inset-0 flex flex-col justify-end p-7" style={scene(items[i].hue)}>
<Cpu className="absolute right-8 top-8 h-24 w-24 text-white/60 motion-safe:animate-pulse"/><h3 className="font-display text-3xl font-extrabold">{items[i].t}</h3><p className="mt-1 max-w-sm">{items[i].sub}</p></motion.div></AnimatePresence>
<div className="absolute bottom-4 right-4 flex gap-2"><button aria-label="Previous slide" className="rounded-full bg-white/90 p-2" onClick={()=>setI((i+items.length-1)%items.length)}><ChevronLeft size={18}/></button><button aria-label="Next slide" className="rounded-full bg-white/90 p-2" onClick={()=>setI((i+1)%items.length)}><ChevronRight size={18}/></button></div></div>)}

function Hero(){return(<section id="home" className="relative overflow-hidden px-5 pb-20 pt-32"><div aria-hidden className="absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-leaf-200/60 blur-3xl"/>
<div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.15fr_1fr]"><div>
<motion.h1 initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:.7}} className="font-display text-5xl font-extrabold leading-[1.02] md:text-7xl">Build skills.<br/>Create technology.<br/><span className="text-leaf-700">Shape your future.</span></motion.h1>
<p className="mt-6 max-w-xl text-lg text-leaf-900/80">ARSFAMTECH is a technology and innovation platform for students, beginners, developers, creators and businesses. Explore practical internships, professional courses, AI-powered solutions and digital services in one ecosystem.</p>
<div className="mt-8 flex flex-wrap gap-3"><a href="#internships" className="btn btn-p">Explore Internships</a><a href="#services" className="btn btn-s">Discover Our Services</a><a href="#how" className="btn btn-s">See How It Works</a></div>
<ol className="mt-10 grid gap-3 text-sm font-medium sm:grid-cols-3">{['Internships & career development','Technology & AI solutions','Learning & professional growth'].map((x,i)=><li key={x} className="rounded-2xl bg-white/70 p-4 ring-1 ring-leaf-200 backdrop-blur"><span className="font-display text-leaf-500">0{i+1}</span><br/>{x}</li>)}</ol></div>
<div className="relative"><Slider h={420} items={[{t:'Learn by building',sub:'Practical projects across 15 internship tracks.',hue:140},{t:'AI that does the work',sub:'Agents, chatbots and automation for business.',hue:160},{t:'Ship real software',sub:'Web, mobile and SaaS from idea to launch.',hue:120},{t:'Get recognised',sub:'Certificate and Letter of Recommendation.',hue:175}]}/>
<motion.div animate={{y:[0,-10,0]}} transition={{repeat:Infinity,duration:4}} className="absolute -left-4 top-10 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold shadow-lg"><Sparkles size={16} className="text-leaf-500"/>AI-powered</motion.div></div></div></section>)}

function Counter(){const r=useRef(null);const v=useInView(r,{once:true});const[n,setN]=useState(0);
useEffect(()=>{if(!v)return;const T=147184,d=1800,t0=performance.now();let f=0;const step=(t:number)=>{const k=Math.min(1,(t-t0)/d);setN(Math.round(T*(1-Math.pow(1-k,3))));if(k<1)f=requestAnimationFrame(step)};f=requestAnimationFrame(step);return()=>cancelAnimationFrame(f)},[v]);
return(<section ref={r} className="relative overflow-hidden bg-white px-5 py-24 text-center"><img src="/logo-symbol.png" alt="" aria-hidden className="absolute left-1/2 top-1/2 w-[34rem] -translate-x-1/2 -translate-y-1/2 opacity-[.06]"/>
<div className="relative"><p className="font-display text-7xl font-extrabold tabular-nums text-leaf-700 md:text-9xl" aria-label="147,184">{n.toLocaleString('en-US')}</p><p className="mt-2 text-xl font-bold">Students &amp; Beginners Helped</p><p className="text-leaf-900/70">Across the world, and counting.</p></div></section>)}

function Internships(){const[f,setF]=useState('All');const[all,setAll]=useState(false);const list=tracks.filter(t=>f==='All'||t.c===f);const shown=all?list:list.slice(0,6);
return(<section id="internships" className="mx-auto max-w-7xl px-5 py-24"><h2 className="font-display text-4xl font-extrabold md:text-5xl">Explore Our Internship Programs</h2><p className="mt-3 max-w-xl">Choose your path, develop practical skills, and turn your learning into real-world experience.</p>
<div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter tracks">{trackFilters.map(x=><button key={x} aria-pressed={f===x} onClick={()=>setF(x)} className={`rounded-full px-4 py-1.5 text-sm font-medium ring-1 ring-leaf-200 ${f===x?'bg-leaf-900 text-white':'bg-white'}`}>{x}</button>)}</div>
<div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{shown.map(t=><motion.article layout key={t.n} className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-leaf-200 transition hover:shadow-xl">
<div className="relative h-40 overflow-hidden"><div className="h-full transition duration-500 group-hover:scale-110" style={scene(t.h)}/><Layers className="absolute right-4 top-4 text-white"/><span className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold"><BadgeCheck size={14} className="text-leaf-500"/>Verified</span></div>
<div className="p-5"><p className="text-xs font-bold text-leaf-700">Internship</p><h3 className="font-display text-lg font-bold">{t.n}</h3><p className="mt-1 text-sm">{t.d}</p>
<p className="mt-3 flex items-center gap-1 text-sm"><Clock size={14}/>3 Weeks</p><p className="flex items-center gap-1 text-sm"><Award size={14}/>Certificate + Letter of Recommendation</p>
<a href="#apply" className="btn btn-s mt-4 !py-2 text-sm">Explore Track</a></div></motion.article>)}</div>
{list.length>6&&<button className="btn btn-s mx-auto mt-8 flex" onClick={()=>setAll(!all)}>{all?'Show fewer':'View All Internships'}</button>}
<div className="mt-16 rounded-3xl bg-gradient-to-br from-leaf-200 to-leaf-100 p-10 text-center"><h3 className="font-display text-3xl font-extrabold">Ready to Start Your Journey?</h3><a href="#apply" className="btn btn-p mt-5">Apply Now</a></div></section>)}

const field='mt-1 w-full rounded-xl border border-leaf-200 bg-white px-4 py-2.5';
function Apply(){const[msg,setMsg]=useState('');const on=(e:FormEvent)=>{e.preventDefault();setMsg(CONFIG.applyEndpoint?'':'Applications are not open yet: no form backend is connected.')};
return(<section id="apply" className="bg-white px-5 py-20"><div className="mx-auto max-w-3xl"><h2 className="font-display text-3xl font-extrabold">Apply for an internship</h2>
<form onSubmit={on} className="mt-6 grid gap-4 sm:grid-cols-2">{[['Full name','text'],['Email','email'],['WhatsApp number','tel'],['Country','text'],['Education','text'],['LinkedIn profile','url']].map(([l,t])=><label key={l} className="text-sm font-medium">{l}<input className={field} type={t} required={l!=='LinkedIn profile'}/></label>)}
<label className="text-sm font-medium sm:col-span-2">Preferred internship track<select className={field}>{tracks.map(t=><option key={t.n}>{t.n}</option>)}</select></label>
<label className="text-sm font-medium sm:col-span-2">Why do you want to join?<textarea rows={4} className={field}/></label>
<button className="btn btn-p sm:col-span-2 justify-center">Submit application</button>{msg&&<p role="status" className="text-sm sm:col-span-2">{msg}</p>}</form></div></section>)}

function Services(){const[i,setI]=useState(0);const vis=[0,1,2].map(k=>services[(i+k)%12]);
return(<section id="services" className="mx-auto max-w-7xl px-5 py-24"><h2 className="font-display text-4xl font-extrabold md:text-5xl">Ideas Into Digital Reality</h2><p className="mt-3 max-w-2xl">From software and websites to creative branding and AI-powered solutions, we build digital experiences that help businesses grow.</p>
<p className="mt-2 font-bold text-leaf-700">Technology. Creativity. Innovation. Your ideas, our expertise.</p>
<div className="mt-8 grid gap-6 md:grid-cols-3">{vis.map(([n,d],k)=><motion.div key={n} initial={{opacity:0}} animate={{opacity:1}} className="overflow-hidden rounded-3xl bg-white ring-1 ring-leaf-200"><div className="h-36" style={scene(110+((i+k)%12)*12)}/><div className="p-5"><h3 className="font-display font-bold">{n}</h3><p className="mt-1 text-sm">{d}</p><a href="#contact" className="mt-3 inline-block text-sm font-bold text-leaf-700 underline">Learn more</a></div></motion.div>)}</div>
<div className="mt-6 flex items-center gap-3"><button aria-label="Previous services" className="btn btn-s !p-3" onClick={()=>setI((i+11)%12)}><ChevronLeft size={18}/></button><button aria-label="Next services" className="btn btn-s !p-3" onClick={()=>setI((i+1)%12)}><ChevronRight size={18}/></button><span className="text-sm">{i+1} / 12</span></div>
<div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-leaf-900 p-8 text-white"><p className="font-display text-2xl font-bold">Have an idea or need a digital solution?</p><a href={`mailto:${CONFIG.email}`} className="btn bg-white text-leaf-900">Contact Us</a></div></section>)}

function Courses(){return(<section id="courses" className="mx-auto max-w-7xl px-5 py-16"><h2 className="font-display text-3xl font-extrabold">Courses</h2><p className="mt-2 text-leaf-900/80">Professional courses are coming soon. Add your course catalogue here.</p></section>)}

function How(){return(<section id="how" className="bg-gradient-to-b from-leaf-100 to-leaf-50 px-5 py-24"><div className="mx-auto max-w-4xl"><h2 className="font-display text-4xl font-extrabold">How Your Internship Works</h2><p className="mt-2">Your journey from application to achievement.</p>
<ol className="relative mt-12 space-y-8 border-l-2 border-leaf-400 pl-8">{steps.map(([t,d],i)=><motion.li key={t} initial={{opacity:0,x:-20}} whileInView={{opacity:1,x:0}} viewport={{once:true}} className="relative rounded-2xl bg-white p-5 ring-1 ring-leaf-200 transition hover:-translate-y-1" style={{marginLeft:i%2*32}}>
<span className="absolute -left-[3.15rem] top-5 grid h-9 w-9 place-items-center rounded-full bg-leaf-900 font-display text-sm text-white">{i+1}</span><h3 className="font-display font-bold">{t}</h3><p className="text-sm">{d}</p></motion.li>)}</ol></div></section>)}

function Founder(){return(<section id="founder" className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 md:grid-cols-[1fr_1.2fr]"><div className="aspect-[4/5] rounded-[2rem] bg-gradient-to-br from-leaf-200 to-leaf-400 p-1"><div className="grid h-full place-items-center rounded-[1.9rem] bg-white/60 text-center text-sm">Founder photo<br/>(add /public/founder.jpg)</div></div>
<div><h2 className="font-display text-4xl font-extrabold">Meet the Founder</h2><p className="mt-4 text-2xl font-bold">Arslan Fayyaz</p><p className="text-leaf-700">Founder &amp; CEO, ARSFAMTECH · Founded 2026</p>
<p className="mt-4">ARSFAMTECH was founded by Arslan Fayyaz with a vision to make technology, practical learning, and digital opportunities more accessible. The platform brings together internships, professional learning, software development, creative services, and AI-powered innovation under one ecosystem.</p>
<a href={CONFIG.founderLinkedIn} className="btn btn-p mt-6"><Linkedin size={18}/>LinkedIn</a></div></section>)}

function Projects(){const cats=['All',...Array.from(new Set(projects.map(p=>p[1])))];const[f,setF]=useState('All');
return(<section id="projects" className="bg-white px-5 py-24"><div className="mx-auto max-w-7xl"><h2 className="font-display text-4xl font-extrabold">Our Project Portfolio</h2><p className="mt-2 text-xl font-bold text-leaf-700">{CONFIG.projectsCount} Real Projects, Built and Shipped</p>
<div className="mt-6 flex flex-wrap gap-2">{cats.map(c=><button key={c} aria-pressed={f===c} onClick={()=>setF(c)} className={`rounded-full px-4 py-1.5 text-sm ring-1 ring-leaf-200 ${f===c?'bg-leaf-900 text-white':'bg-white'}`}>{c}</button>)}</div>
<div className="mt-8 grid gap-6 md:grid-cols-3">{projects.filter(p=>f==='All'||p[1]===f).map(([n,c,d,tech],k)=><article key={n} className="overflow-hidden rounded-3xl ring-1 ring-leaf-200"><div className="h-36" style={scene(100+k*20)}/><div className="p-5"><p className="text-xs font-bold text-leaf-700">{c}</p><h3 className="font-display font-bold">{n}</h3><p className="text-sm">{d}</p><p className="mt-2 text-xs">{tech.join(', ')}</p><a href="#contact" className="mt-3 inline-block text-sm font-bold underline">View project</a></div></article>)}</div></div></section>)}

function Partners(){const cats=['All Partners','Technology','Learning','Campus Network'];const[f,setF]=useState(cats[0]);const l=partners.filter(p=>f===cats[0]||p[1]===f);const row=[...l,...l,...l,...l];
return(<section className="overflow-hidden px-5 py-24"><div className="mx-auto max-w-4xl text-center"><h2 className="font-display text-4xl font-extrabold">The Platform Behind Every Internship</h2><p className="mt-1 font-bold text-leaf-700">Tools, Partners &amp; Campus Network</p><p className="mt-2">Industry platforms and learning resources connected in one practical talent ecosystem.</p>
<div className="mt-6 flex flex-wrap justify-center gap-2">{cats.map(c=><button key={c} aria-pressed={f===c} onClick={()=>setF(c)} className={`rounded-full px-4 py-1.5 text-sm ring-1 ring-leaf-200 ${f===c?'bg-leaf-900 text-white':'bg-white'}`}>{c}</button>)}</div></div>
<div className="mt-10"><div className="marquee flex w-max gap-4" key={f}>{row.map(([n],i)=><span key={i} className="whitespace-nowrap rounded-2xl bg-white px-6 py-4 font-display font-bold ring-1 ring-leaf-200">{n}</span>)}</div></div>
<p className="mx-auto mt-6 max-w-xl text-center text-xs text-leaf-900/60">Names shown are tools and learning platforms used in the ecosystem, not official partnerships or endorsements.</p>
<p className="mt-6 text-center font-display text-xl font-bold">One Network. Real Tools. Career-Ready Outcomes.</p></section>)}

function Contact(){const[m,setM]=useState('');const ic:Record<string,any>={LinkedIn:Linkedin,Instagram,Facebook,WhatsApp:MessageCircle};
const send=(e:FormEvent)=>{e.preventDefault();setM('No form backend is connected yet. Email us directly: '+CONFIG.email)};
return(<section id="contact" className="mx-auto grid max-w-6xl gap-10 px-5 py-24 md:grid-cols-2"><div><h2 className="font-display text-4xl font-extrabold">Let&apos;s Build Something Amazing</h2><p className="mt-3">Have a project, business idea, or collaboration opportunity? Let&apos;s connect.</p>
<a href={`mailto:${CONFIG.email}`} className="mt-4 flex items-center gap-2 font-bold"><Mail size={18}/>{CONFIG.email}</a><div className="mt-4 flex gap-3">{Object.entries(CONFIG.social).map(([k,u])=>{const I=ic[k];return<a key={k} href={u} aria-label={k} className="rounded-full bg-white p-3 ring-1 ring-leaf-200 hover:bg-leaf-100"><I size={18}/></a>})}</div></div>
<form onSubmit={send} className="grid gap-3">{['Name','Email','Subject'].map(l=><label key={l} className="text-sm font-medium">{l}<input required className={field} type={l==='Email'?'email':'text'}/></label>)}<label className="text-sm font-medium">Message<textarea required rows={4} className={field}/></label><button className="btn btn-p justify-center">Send message</button>{m&&<p role="status" className="text-sm">{m}</p>}</form></section>)}

function Footer(){const col=(t:string,l:[string,string][])=><div><h4 className="font-display font-bold">{t}</h4><ul className="mt-3 space-y-2 text-sm">{l.map(([a,h])=><li key={a}><a href={h} className="hover:underline">{a}</a></li>)}</ul></div>;
return(<footer id="portal" className="bg-gradient-to-b from-leaf-200 to-leaf-400/60 px-5 pt-16 pb-8"><div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-5"><div className="md:col-span-1"><Logo/><p className="mt-3 text-sm">Empowering learners, building digital solutions, and creating opportunities through technology and innovation.</p></div>
{col('Company',[['Home','#home'],['About Us','#founder'],['Founder','#founder'],['Contact','#contact']])}{col('Explore',[['Internships','#internships'],['Courses','#courses'],['Services','#services'],['Projects','#projects']])}
{col('Resources',[['Internship Portal','#portal'],['FAQs','#how'],['Privacy Policy','#portal'],['Terms & Conditions','#portal']])}{col('Connect',[...Object.entries(CONFIG.social),['Email','mailto:'+CONFIG.email]] as [string,string][])}</div>
{CONFIG.mapEmbedUrl&&<iframe title="Location" loading="lazy" src={CONFIG.mapEmbedUrl} className="mx-auto mt-10 h-56 w-full max-w-7xl rounded-2xl"/>}
<div className="mx-auto mt-10 flex max-w-7xl items-center justify-between border-t border-leaf-900/20 pt-6 text-sm"><p>© 2026 ARSFAMTECH</p><a href="#home" className="btn btn-s !py-2"><ArrowUp size={16}/>Back to top</a></div></footer>)}

export default function App(){return(<><Header/><main><Hero/><Counter/><Internships/><Apply/><Services/><Courses/><How/><Founder/><Projects/><Partners/><Contact/></main><Footer/></>)}
