import { useParams, Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowLeft } from "lucide-react";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ObituaryPage() {
  const { slug } = useParams();
  const obituary = useQuery(api.obituaries.getObituaryBySlug, { slug: slug || "" });

  if (obituary === undefined) {
    return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-white/20 border-t-white rounded-full"></div></div>;
  }

  if (obituary === null) {
    return <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center text-slate-500">Nie znaleziono wpisu.</div>;
  }

  const renderNekrolog = () => (
    <div className="max-w-3xl mx-auto bg-white text-black p-8 sm:p-16 rounded-sm shadow-2xl relative border-[12px] border-double border-black/90">
      <div className="absolute inset-4 border-2 border-black/80 pointer-events-none"></div>
      <div className="text-center relative z-10">
        <div className="mb-8 flex justify-center">
          <svg width="60" height="80" viewBox="0 0 60 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-black">
            <path d="M25 0H35V25H60V35H35V80H25V35H0V25H25V0Z" fill="currentColor"/>
          </svg>
        </div>
        <p className="text-lg italic font-serif mb-8">Z głębokim żalem zawiadamiamy, że w dniu {obituary.deathDate ? new Date(obituary.deathDate).toLocaleDateString('pl-PL') : '...'} zmarł{obituary.firstName.endsWith('a') ? 'a' : ''}</p>
        <h1 className="text-5xl sm:text-6xl font-serif font-bold mb-6 uppercase tracking-wider">
          Śp. {obituary.firstName} {obituary.lastName}
        </h1>
        {(obituary.birthDate || obituary.deathDate) && (
          <p className="text-xl font-serif mb-12">
            przeżywszy {obituary.birthDate && obituary.deathDate ? Math.floor((Number(obituary.deathDate) - Number(obituary.birthDate)) / (1000 * 60 * 60 * 24 * 365.25)) : '...'} lat
          </p>
        )}
        
        <div className="whitespace-pre-wrap font-serif text-lg leading-relaxed mb-12 max-w-2xl mx-auto">
          {obituary.content}
        </div>

        {(obituary.funeralDate || obituary.funeralPlace || obituary.cemeteryPlace) && (
          <div className="font-serif text-lg space-y-4 mb-12">
            {obituary.funeralDate && (
              <p>Msza Święta żałobna odprawiona zostanie w dniu <strong>{new Date(obituary.funeralDate).toLocaleDateString('pl-PL')}</strong> o godz. <strong>{obituary.funeralTime || '...'}</strong></p>
            )}
            {obituary.funeralPlace && (
              <p>w <strong>{obituary.funeralPlace}</strong></p>
            )}
            {obituary.cemeteryPlace && (
              <p>po czym nastąpi odprowadzenie Zmarł{obituary.firstName.endsWith('a') ? 'ej' : 'ego'} na <strong>{obituary.cemeteryPlace}</strong>.</p>
            )}
          </div>
        )}

        <p className="italic font-serif text-xl mt-16">
          O pogrzebie zawiadamia pogrążona w smutku<br/>
          <strong>{obituary.submitterRelation || 'Rodzina'}</strong>
        </p>
      </div>
    </div>
  );

  const renderWspomnienie = () => (
    <div className="max-w-6xl mx-auto bg-black text-white rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row border border-white/10">
      <div className="md:w-1/2 relative min-h-[400px] md:min-h-[600px]">
        {obituary.image ? (
          <img src={obituary.image} alt="" className="absolute inset-0 w-full h-full object-cover grayscale" />
        ) : (
          <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
            <svg width="80" height="100" viewBox="0 0 60 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white/10">
              <path d="M25 0H35V25H60V35H35V80H25V35H0V25H25V0Z" fill="currentColor"/>
            </svg>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent md:bg-gradient-to-r md:from-transparent md:via-black/50 md:to-black"></div>
      </div>
      <div className="md:w-1/2 p-8 md:p-16 flex flex-col justify-center relative z-10 bg-black">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-400 mb-4">Na zawsze w naszych sercach</p>
        <h1 className="text-4xl sm:text-5xl font-serif mb-4">
          {obituary.firstName} {obituary.lastName}
        </h1>
        <div className="text-lg text-slate-400 font-serif mb-12 tracking-widest">
          {obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'} - {obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}
        </div>
        
        <div className="whitespace-pre-wrap font-serif text-xl leading-loose text-slate-300 mb-12">
          {obituary.content}
        </div>

        <div className="mt-auto pt-8 border-t border-white/10">
          <p className="text-slate-500 text-sm">Wspomina: {obituary.submitterName}</p>
        </div>
      </div>
    </div>
  );

  const renderPozegnanie = () => (
    <div className="max-w-4xl mx-auto bg-[#111] text-slate-200 p-8 sm:p-16 rounded-3xl shadow-2xl border border-white/5 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
      <div className="text-center relative z-10">
        <div className="inline-block px-4 py-1 rounded-full border border-white/10 text-xs uppercase tracking-widest mb-8 text-slate-400">
          Pożegnanie
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif mb-8 text-white">
          {obituary.firstName} {obituary.lastName}
        </h1>
        
        <div className="w-24 h-px bg-white/20 mx-auto mb-12"></div>
        
        <div className="whitespace-pre-wrap font-serif text-xl leading-loose text-slate-300 max-w-2xl mx-auto mb-16">
          {obituary.content}
        </div>

        <div className="w-24 h-px bg-white/20 mx-auto mb-12"></div>

        <div className="text-slate-400 font-serif">
          <p className="mb-2">Z wyrazami współczucia dla Rodziny i Bliskich</p>
          <p className="text-white text-lg">{obituary.submitterName}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col">
      <SEO 
        title={`${obituary.firstName} ${obituary.lastName} - ${obituary.type === 'nekrolog' ? 'Nekrolog' : obituary.type === 'wspomnienie' ? 'Wspomnienie' : 'Pożegnanie'} | Love Bydgoszcz`}
        description={obituary.shortDescription || obituary.content.substring(0, 150) + '...'}
        image={obituary.image}
      />
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1501159599894-15598227fe06?q=80&w=2000&auto=format&fit=crop')] opacity-5 bg-cover bg-center mix-blend-luminosity pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <Link to="/nekrolog" className="inline-flex items-center text-sm font-medium text-slate-400 hover:text-white mb-12 transition-colors bg-white/5 hover:bg-white/10 px-6 py-3 rounded-full backdrop-blur-sm border border-white/10">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Powrót do Strefy Pamięci
          </Link>

          {obituary.type === 'nekrolog' && renderNekrolog()}
          {obituary.type === 'wspomnienie' && renderWspomnienie()}
          {obituary.type === 'pozegnanie' && renderPozegnanie()}
          
        </div>
      </main>
      
      <Footer />
    </div>
  );
}