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
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-amber-500/20 border-t-amber-500 rounded-full"></div></div>;
  }

  if (obituary === null) {
    return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-500">Nie znaleziono wpisu.</div>;
  }

  const renderNekrolog = () => (
    <div className="max-w-3xl mx-auto bg-[#fdfbf7] text-black p-8 sm:p-16 rounded-sm shadow-2xl relative border-[16px] border-black">
      <div className="absolute inset-2 border-4 border-black pointer-events-none"></div>
      <div className="absolute inset-4 border border-black/50 pointer-events-none"></div>
      <div className="text-center relative z-10">
        <div className="mb-10 flex justify-center">
          <svg width="40" height="60" viewBox="0 0 40 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-black">
            <path d="M15 0H25V20H40V30H25V60H15V30H0V20H15V0Z" fill="currentColor"/>
          </svg>
        </div>
        <p className="text-xl italic font-serif mb-8 text-gray-800">Z głębokim żalem zawiadamiamy, że w dniu {obituary.deathDate ? new Date(obituary.deathDate).toLocaleDateString('pl-PL') : '...'} zmarł{obituary.firstName.endsWith('a') ? 'a' : ''}</p>
        <h1 className="text-5xl sm:text-6xl font-serif font-bold mb-6 uppercase tracking-widest text-black">
          Śp. {obituary.firstName} {obituary.lastName}
        </h1>
        {(obituary.birthDate || obituary.deathDate) && (
          <p className="text-2xl font-serif mb-12 text-gray-800">
            przeżywszy {obituary.birthDate && obituary.deathDate ? Math.floor((Number(new Date(obituary.deathDate)) - Number(new Date(obituary.birthDate))) / (1000 * 60 * 60 * 24 * 365.25)) : '...'} lat
          </p>
        )}
        
        <div className="whitespace-pre-wrap font-serif text-xl leading-relaxed mb-12 max-w-2xl mx-auto text-gray-900">
          {obituary.content}
        </div>

        {(obituary.funeralDate || obituary.funeralPlace || obituary.cemeteryPlace) && (
          <div className="font-serif text-xl space-y-4 mb-16 text-gray-900">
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

        <div className="w-32 h-px bg-black mx-auto mb-8"></div>

        <p className="italic font-serif text-2xl mt-8 text-gray-800">
          O pogrzebie zawiadamia pogrążona w smutku<br/>
          <strong className="text-black mt-2 block">{obituary.submitterRelation || 'Rodzina'}</strong>
        </p>
      </div>
    </div>
  );

  const renderWspomnienie = () => (
    <div className="max-w-6xl mx-auto bg-slate-900 text-slate-200 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row border border-slate-700 relative">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none"></div>
      <div className="md:w-1/2 relative min-h-[400px] md:min-h-[600px]">
        {obituary.image ? (
          <img src={obituary.image} alt="" className="absolute inset-0 w-full h-full object-cover grayscale opacity-80" />
        ) : (
          <div className="absolute inset-0 bg-slate-800 flex flex-col items-center justify-center">
            <svg width="60" height="80" viewBox="0 0 60 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-slate-600 mb-6">
              <path d="M25 0H35V25H60V35H35V80H25V35H0V25H25V0Z" fill="currentColor"/>
            </svg>
            <span className="font-serif text-slate-500 tracking-widest uppercase">Pamiętamy</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent md:bg-gradient-to-r md:from-transparent md:via-slate-900/80 md:to-slate-900"></div>
      </div>
      <div className="md:w-1/2 p-8 md:p-16 flex flex-col justify-center relative z-10 bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-px bg-amber-500/50 flex-1"></div>
          <p className="text-sm uppercase tracking-[0.3em] text-amber-500/80 font-medium">Wspomnienie</p>
          <div className="h-px bg-amber-500/50 flex-1"></div>
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif mb-4 text-white">
          {obituary.firstName} {obituary.lastName}
        </h1>
        <div className="text-lg text-slate-400 font-serif mb-12 tracking-widest flex items-center gap-4">
          <span>{obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'}</span>
          <span className="text-amber-500/50">•</span>
          <span>{obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}</span>
        </div>
        
        <div className="whitespace-pre-wrap font-serif text-xl leading-loose text-slate-300 mb-12 italic">
          "{obituary.content}"
        </div>

        <div className="mt-auto pt-8 border-t border-slate-700/50">
          <p className="text-slate-400 text-sm uppercase tracking-wider">Wspomina:</p>
          <p className="text-white font-serif text-xl mt-1">{obituary.submitterName}</p>
        </div>
      </div>
    </div>
  );

  const renderPozegnanie = () => (
    <div className="max-w-4xl mx-auto bg-slate-900 text-slate-200 p-8 sm:p-16 rounded-3xl shadow-2xl border border-slate-700 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none"></div>
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"></div>
      <div className="text-center relative z-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-800 border border-slate-700 mb-8 shadow-inner">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500/80">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <div className="mb-8">
          <span className="inline-block px-4 py-1 rounded-full border border-slate-700 text-xs uppercase tracking-widest text-slate-400 bg-slate-800/50">
            Pożegnanie
          </span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif mb-8 text-white">
          {obituary.firstName} {obituary.lastName}
        </h1>
        
        <div className="w-24 h-px bg-amber-500/30 mx-auto mb-12"></div>
        
        <div className="whitespace-pre-wrap font-serif text-xl leading-loose text-slate-300 max-w-2xl mx-auto mb-16">
          {obituary.content}
        </div>

        <div className="w-24 h-px bg-amber-500/30 mx-auto mb-12"></div>

        <div className="text-slate-400 font-serif">
          <p className="mb-2 italic">Z wyrazami współczucia dla Rodziny i Bliskich</p>
          <p className="text-white text-xl mt-4">{obituary.submitterName}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col relative">
      <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none"></div>
      <SEO 
        title={`${obituary.firstName} ${obituary.lastName} - ${obituary.type === 'nekrolog' ? 'Nekrolog' : obituary.type === 'wspomnienie' ? 'Wspomnienie' : 'Pożegnanie'} | Love Bydgoszcz`}
        description={obituary.shortDescription || obituary.content.substring(0, 150) + '...'}
        image={obituary.image}
      />
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1501159599894-15598227fe06?q=80&w=2000&auto=format&fit=crop')] opacity-5 bg-cover bg-center mix-blend-luminosity pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <Link to="/nekrolog" className="inline-flex items-center text-sm font-medium text-slate-400 hover:text-white mb-12 transition-colors bg-slate-900/50 hover:bg-slate-800 px-6 py-3 rounded-full backdrop-blur-sm border border-slate-700">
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