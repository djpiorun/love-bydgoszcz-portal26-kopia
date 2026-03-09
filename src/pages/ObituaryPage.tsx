import { useParams, Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowLeft } from "lucide-react";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const CrossIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 36" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M10 0V10H4V14H10V36H14V14H20V10H14V0H10Z" />
  </svg>
);

const RealisticCandle = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 60 140" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Glow */}
    <circle cx="30" cy="35" r="30" fill="url(#glow-realistic-page)" className="animate-pulse opacity-50" />
    
    {/* Flame Outer */}
    <path d="M30 10 C30 10 40 30 40 45 C40 55 30 55 30 55 C30 55 20 55 20 45 C20 30 30 10 30 10Z" fill="url(#flame-outer-page)" className="animate-flicker" />
    
    {/* Flame Inner */}
    <path d="M30 25 C30 25 35 38 35 48 C35 52 30 52 30 52 C30 52 25 52 25 48 C25 38 30 25 30 25Z" fill="url(#flame-inner-page)" className="animate-flicker" style={{ animationDelay: '0.1s' }} />
    
    {/* Wick */}
    <path d="M30 50 V58" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" />
    
    {/* Candle Body */}
    <path d="M20 56 C20 56 30 52 40 56 V135 C40 138 30 140 20 135 V56Z" fill="url(#candle-body-page)" />
    
    {/* Melted wax top */}
    <ellipse cx="30" cy="56" rx="10" ry="3" fill="#fdfbf7" />
    <path d="M22 56 Q25 65 28 57" stroke="#fdfbf7" strokeWidth="1.5" fill="none" />
    
    <defs>
      <radialGradient id="glow-realistic-page" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stopColor="#ffaa00" stopOpacity="0.8" />
        <stop offset="50%" stopColor="#ff5500" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#ff0000" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="flame-outer-page" x1="30" y1="10" x2="30" y2="55" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffcc00" stopOpacity="0.9"/>
        <stop offset="50%" stopColor="#ff6600" stopOpacity="0.9"/>
        <stop offset="100%" stopColor="#cc0000" stopOpacity="0.8"/>
      </linearGradient>
      <linearGradient id="flame-inner-page" x1="30" y1="25" x2="30" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="40%" stopColor="#ffff00" />
        <stop offset="100%" stopColor="#ff9900" />
      </linearGradient>
      <linearGradient id="candle-body-page" x1="20" y1="56" x2="40" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#e6e4e0" />
        <stop offset="20%" stopColor="#fdfbf7" />
        <stop offset="50%" stopColor="#ffffff" />
        <stop offset="80%" stopColor="#f0eee9" />
        <stop offset="100%" stopColor="#dcdad5" />
      </linearGradient>
    </defs>
  </svg>
);
  const renderWspomnienie = () => (
    <div className="max-w-4xl mx-auto bg-slate-900/80 text-slate-200 relative shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-amber-500/20 backdrop-blur-sm overflow-hidden">
      {obituary.image && (
        <div className="absolute top-0 left-0 w-full h-[400px] z-0">
          <img src={obituary.image} alt="" className="w-full h-full object-cover object-top grayscale hover:grayscale-0 transition-all duration-700" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent"></div>
        </div>
      )}
      
      <div className={`relative z-10 p-8 sm:p-12 flex flex-col md:flex-row gap-12 ${obituary.image ? 'pt-[250px]' : ''}`}>
        <div className="md:w-1/3 flex flex-col items-center">
          {!obituary.image && (
            <div className="mb-8 flex items-center justify-center">
              <RealisticCandle className="w-20 h-40 opacity-80" />
            </div>
          )}
          <div className="text-center font-serif">
            <h2 className="text-3xl font-bold uppercase mb-3 text-amber-400 tracking-wider drop-shadow-md">{obituary.firstName}<br/>{obituary.lastName}</h2>
            <p className="text-slate-300 font-bold tracking-widest text-sm drop-shadow-md">
              {obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'} <span className="mx-2 text-amber-500/50">-</span> {obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}
            </p>
          </div>
        </div>
        
        <div className="md:w-2/3 flex flex-col">
          <div className="border-b border-amber-500/20 pb-6 mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-500/70 bg-slate-900/80 backdrop-blur-sm px-4 py-1.5 rounded-full border border-amber-500/20 inline-block mb-4">Wspomnienie</span>
            {obituary.title && <h1 className="text-3xl sm:text-4xl font-serif font-bold mt-2 text-slate-100 leading-tight drop-shadow-md">{obituary.title}</h1>}
          </div>
          
          <div className="whitespace-pre-wrap font-serif text-lg leading-relaxed text-slate-300 flex-1 italic font-light drop-shadow-sm">
            {obituary.content}
          </div>

          <div className="mt-12 pt-8 border-t border-amber-500/20 flex justify-between items-end font-serif">
            <div className="text-left">
              <p className="text-slate-500 text-xs font-sans">Dodano: {new Date(obituary._creationTime).toLocaleDateString('pl-PL')}</p>
            </div>
            <div className="text-right">
              <p className="text-amber-500/60 text-xs uppercase tracking-widest mb-2">Wspomina</p>
              <p className="text-xl font-bold text-amber-400">{obituary.submitterName}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPozegnanie = () => (
    <div className="max-w-3xl mx-auto bg-slate-900/80 text-slate-200 relative shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-amber-500/20 backdrop-blur-sm overflow-hidden">
      {obituary.image && (
        <div className="absolute top-0 left-0 w-full h-[400px] z-0">
          <img src={obituary.image} alt="" className="w-full h-full object-cover object-top grayscale hover:grayscale-0 transition-all duration-700" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent"></div>
        </div>
      )}

      <div className={`relative z-10 p-8 sm:p-16 text-center ${obituary.image ? 'pt-[250px]' : ''}`}>
        <div className="mb-10">
          <span className="inline-block px-5 py-2 rounded-full border border-amber-500/30 text-xs font-bold uppercase tracking-widest text-amber-500/80 bg-slate-900/80 backdrop-blur-sm">
            Pożegnanie
          </span>
        </div>
        
        {!obituary.image && (
          <div className="mb-10 flex items-center justify-center">
            <RealisticCandle className="w-16 h-32 opacity-80" />
          </div>
        )}

        <h1 className="text-4xl sm:text-5xl font-serif font-bold mb-10 uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200 drop-shadow-md">
          Śp. {obituary.firstName} {obituary.lastName}
        </h1>
        
        <div className="flex items-center justify-center gap-4 mb-12 opacity-60">
          <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-500"></div>
          <div className="w-1.5 h-1.5 rotate-45 bg-amber-500"></div>
          <div className="w-16 h-px bg-gradient-to-l from-transparent to-amber-500"></div>
        </div>
        
        <div className="whitespace-pre-wrap font-serif text-xl sm:text-2xl leading-relaxed text-slate-300 max-w-2xl mx-auto mb-16 italic font-light drop-shadow-sm">
          "{obituary.content}"
        </div>

        <div className="flex items-center justify-center gap-4 mb-12 opacity-60">
          <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-500"></div>
          <div className="w-1.5 h-1.5 rotate-45 bg-amber-500"></div>
          <div className="w-16 h-px bg-gradient-to-l from-transparent to-amber-500"></div>
        </div>

        <div className="font-serif flex justify-between items-end">
          <div className="text-left">
            <p className="text-slate-500 text-xs font-sans">Dodano: {new Date(obituary._creationTime).toLocaleDateString('pl-PL')}</p>
          </div>
          <div className="text-right">
            <p className="mb-2 text-slate-400 italic font-light text-sm">Z wyrazami głębokiego współczucia</p>
            <p className="text-2xl font-bold text-amber-400">{obituary.submitterName}</p>
          </div>
        </div>
      </div>
    </div>
  );

export default function ObituaryPage() {
  const { slug } = useParams();
  const obituary = useQuery(api.obituaries.getObituaryBySlug, { slug: slug || "" });

  if (obituary === undefined) {
    return <div className="min-h-screen bg-[#080c17] flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full"></div></div>;
  }

  if (obituary === null) {
    return <div className="min-h-screen bg-[#080c17] flex items-center justify-center text-slate-200 font-serif text-xl">Nie znaleziono wpisu.</div>;
  }

  const isDarkTheme = obituary.type !== 'nekrolog';

  const renderNekrolog = () => (
    <div className="max-w-2xl mx-auto bg-[#fcfbf9] text-black p-2 relative shadow-2xl bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
      <div className="border-[8px] border-black p-1">
        <div className="border-2 border-black p-8 sm:p-12 flex flex-col items-center text-center relative bg-white/80 backdrop-blur-sm">
          
          {/* Decorative corners */}
          <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-black"></div>
          <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-black"></div>
          <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-black"></div>
          <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-black"></div>

          <CrossIcon className="w-10 h-16 mb-6 text-black" />
          
          <p className="text-lg sm:text-xl italic font-serif mb-8 text-gray-800">
            Z głębokim żalem zawiadamiamy, że w dniu {obituary.deathDate ? new Date(obituary.deathDate).toLocaleDateString('pl-PL') : '...'} zmarł{obituary.firstName.endsWith('a') ? 'a' : ''}
          </p>
          
          <h1 className="text-4xl sm:text-6xl font-serif font-bold mb-4 uppercase tracking-wider text-black leading-tight">
            Śp.<br/>{obituary.firstName} {obituary.lastName}
          </h1>
          
          {(obituary.birthDate || obituary.deathDate) && (
            <p className="text-xl font-serif mb-10 text-gray-800">
              przeżywszy {obituary.birthDate && obituary.deathDate ? Math.floor((Number(new Date(obituary.deathDate)) - Number(new Date(obituary.birthDate))) / (1000 * 60 * 60 * 24 * 365.25)) : '...'} lat
            </p>
          )}
          
          <div className="w-32 h-px bg-black mx-auto mb-10"></div>
          
          <div className="whitespace-pre-wrap font-serif text-lg sm:text-xl leading-relaxed mb-12 max-w-xl mx-auto text-gray-900">
            {obituary.content}
          </div>

          {(obituary.funeralDate || obituary.funeralPlace || obituary.cemeteryPlace) && (
            <div className="font-serif text-lg sm:text-xl space-y-3 mb-16 text-gray-900">
              {obituary.funeralDate && (
                <p>Msza Święta żałobna odprawiona zostanie w dniu<br/><strong>{new Date(obituary.funeralDate).toLocaleDateString('pl-PL')}</strong> o godz. <strong>{obituary.funeralTime || '...'}</strong></p>
              )}
              {obituary.funeralPlace && (
                <p>w <strong>{obituary.funeralPlace}</strong></p>
              )}
              {obituary.cemeteryPlace && (
                <p>po czym nastąpi odprowadzenie Zmarł{obituary.firstName.endsWith('a') ? 'ej' : 'ego'} na<br/><strong>{obituary.cemeteryPlace}</strong>.</p>
              )}
            </div>
          )}

          <div className="w-32 h-px bg-black mx-auto mb-10"></div>

          <p className="italic font-serif text-xl text-gray-800">
            O pogrzebie zawiadamia pogrążona w smutku<br/>
            <strong className="text-black mt-3 block text-2xl">{obituary.submitterRelation || 'Rodzina'}</strong>
          </p>
        </div>
      </div>
    </div>
  );

  const renderWspomnienie = () => (
    <div className="max-w-4xl mx-auto bg-slate-900/80 text-slate-200 p-1.5 relative shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-amber-500/20 backdrop-blur-sm">
      <div className="border border-amber-500/10 p-6 sm:p-12 flex flex-col md:flex-row gap-12 bg-gradient-to-b from-transparent to-slate-950/80">
        <div className="md:w-1/3 flex flex-col items-center">
          {obituary.image ? (
            <div className="w-full aspect-[3/4] border border-amber-500/30 p-1 mb-8 bg-slate-950 relative group overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.8)]">
              <img src={obituary.image} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent opacity-90"></div>
            </div>
          ) : (
            <div className="w-full aspect-[3/4] border border-amber-500/30 p-1 mb-8 flex items-center justify-center bg-slate-950/50 shadow-[0_0_30px_rgba(0,0,0,0.8)] relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
              <RealisticCandle className="w-16 h-24 opacity-60" />
            </div>
          )}
          <div className="text-center font-serif">
            <h2 className="text-2xl font-bold uppercase mb-3 text-amber-400 tracking-wider">{obituary.firstName}<br/>{obituary.lastName}</h2>
            <p className="text-slate-400 font-bold tracking-widest text-sm">
              {obituary.birthDate ? new Date(obituary.birthDate).getFullYear() : '*'} <span className="mx-2 text-amber-500/50">-</span> {obituary.deathDate ? new Date(obituary.deathDate).getFullYear() : '†'}
            </p>
          </div>
        </div>
        
        <div className="md:w-2/3 flex flex-col">
          <div className="border-b border-amber-500/20 pb-6 mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-500/70 bg-amber-500/5 px-3 py-1 border border-amber-500/20 inline-block mb-4">Wspomnienie</span>
            {obituary.title && <h1 className="text-3xl sm:text-4xl font-serif font-bold mt-2 text-slate-100 leading-tight">{obituary.title}</h1>}
          </div>
          
          <div className="whitespace-pre-wrap font-serif text-lg leading-relaxed text-slate-300 flex-1 italic font-light">
            {obituary.content}
          </div>

          <div className="mt-12 pt-8 border-t border-amber-500/20 text-right font-serif">
            <p className="text-amber-500/60 text-xs uppercase tracking-widest mb-2">Wspomina</p>
            <p className="text-xl font-bold text-amber-400">{obituary.submitterName}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPozegnanie = () => (
    <div className="max-w-3xl mx-auto bg-slate-900/80 text-slate-200 p-1.5 relative shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-amber-500/20 backdrop-blur-sm">
      <div className="border border-amber-500/10 p-8 sm:p-16 text-center relative bg-gradient-to-b from-transparent to-slate-950/80">
        <div className="mb-10">
          <span className="inline-block px-4 py-1.5 border border-amber-500/30 text-xs font-bold uppercase tracking-widest text-amber-500/80 bg-amber-500/5">
            Pożegnanie
          </span>
        </div>
        
        {obituary.image ? (
          <div className="w-40 h-40 mx-auto mb-10 rounded-full border-2 border-amber-500/30 p-1 relative group overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.8)]">
            <img src={obituary.image} alt="" className="w-full h-full object-cover rounded-full grayscale group-hover:grayscale-0 transition-all duration-700" />
            <div className="absolute inset-0 rounded-full bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent opacity-80"></div>
          </div>
        ) : (
          <div className="w-32 h-32 mx-auto mb-10 rounded-full border-2 border-amber-500/30 p-1 flex items-center justify-center bg-slate-950/50 shadow-[0_0_30px_rgba(0,0,0,0.8)] relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
            <RealisticCandle className="w-12 h-16 opacity-60" />
          </div>
        )}

        <h1 className="text-4xl sm:text-5xl font-serif font-bold mb-10 uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-200">
          Śp. {obituary.firstName} {obituary.lastName}
        </h1>
        
        <div className="flex items-center justify-center gap-4 mb-12 opacity-60">
          <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-500"></div>
          <div className="w-1.5 h-1.5 rotate-45 bg-amber-500"></div>
          <div className="w-16 h-px bg-gradient-to-l from-transparent to-amber-500"></div>
        </div>
        
        <div className="whitespace-pre-wrap font-serif text-xl sm:text-2xl leading-relaxed text-slate-300 max-w-2xl mx-auto mb-16 italic font-light">
          "{obituary.content}"
        </div>

        <div className="flex items-center justify-center gap-4 mb-12 opacity-60">
          <div className="w-16 h-px bg-gradient-to-r from-transparent to-amber-500"></div>
          <div className="w-1.5 h-1.5 rotate-45 bg-amber-500"></div>
          <div className="w-16 h-px bg-gradient-to-l from-transparent to-amber-500"></div>
        </div>

        <div className="font-serif">
          <p className="mb-4 text-slate-400 italic font-light">Z wyrazami głębokiego współczucia</p>
          <p className="text-2xl font-bold text-amber-400">{obituary.submitterName}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex flex-col relative font-serif ${isDarkTheme ? 'text-slate-200' : 'text-black'}`}>
      {/* Fixed background to prevent white flash/scroll issues */}
      <div className={`fixed inset-0 z-[-2] ${isDarkTheme ? 'bg-[#080c17]' : 'bg-[#e5e5e5]'}`}></div>
      
      {isDarkTheme ? (
        <>
          <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none z-[-1]"></div>
          <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-amber-900/10 rounded-full blur-[120px] pointer-events-none z-[-1]"></div>
        </>
      ) : (
        <>
          <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/white-wall.png')] opacity-40 pointer-events-none z-[-1]"></div>
          <div className="fixed inset-0 bg-gradient-to-b from-transparent to-black/5 pointer-events-none z-[-1]"></div>
        </>
      )}
      
      <SEO 
        title={`${obituary.firstName} ${obituary.lastName} - ${obituary.type === 'nekrolog' ? 'Nekrolog' : obituary.type === 'wspomnienie' ? 'Wspomnienie' : 'Pożegnanie'} | Love Bydgoszcz`}
        description={obituary.shortDescription || obituary.content.substring(0, 150) + '...'}
        image={obituary.image}
      />
      <Navbar />
      
      <main className="flex-1 pt-32 pb-24 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-7xl mx-auto relative z-10">
          <Link to="/nekrolog" className={`inline-flex items-center text-sm font-bold uppercase tracking-widest mb-12 transition-colors border-b border-transparent pb-1 ${isDarkTheme ? 'text-amber-500 hover:text-amber-400 hover:border-amber-400' : 'text-black hover:text-gray-600 hover:border-black'}`}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Powrót do tablicy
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