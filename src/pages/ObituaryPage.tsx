import { useParams, Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Calendar, MapPin, ArrowLeft } from "lucide-react";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ObituaryPage() {
  const { slug } = useParams();
  const obituary = useQuery(api.obituaries.getObituaryBySlug, { slug: slug || "" });

  if (obituary === undefined) {
    return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div></div>;
  }

  if (obituary === null) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Nie znaleziono wpisu.</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <SEO 
        title={`${obituary.firstName} ${obituary.lastName} - ${obituary.type === 'nekrolog' ? 'Nekrolog' : obituary.type === 'wspomnienie' ? 'Wspomnienie' : 'Pożegnanie'} | Love Bydgoszcz`}
        description={obituary.shortDescription || obituary.content.substring(0, 150) + '...'}
        image={obituary.image}
      />
      <Navbar />
      
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/nekrologi" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 mb-8 transition-colors bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Powrót do Strefy Pamięci
          </Link>

          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
          {/* Header */}
          <div className="relative h-64 sm:h-80 bg-slate-900 flex items-center justify-center overflow-hidden">
            {obituary.image ? (
              <>
                <img src={obituary.image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40 grayscale" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent"></div>
              </>
            ) : (
              <div className="absolute inset-0 bg-slate-800"></div>
            )}
            <div className="relative z-10 text-center px-4">
              <div className="inline-block bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-white/90 text-sm font-medium uppercase tracking-widest mb-6 border border-white/20">
                {obituary.type}
              </div>
              <h1 className="text-4xl sm:text-5xl font-serif text-white mb-4">
                {obituary.firstName} {obituary.lastName}
              </h1>
              {(obituary.birthDate || obituary.deathDate) && (
                <div className="text-lg text-white/80 font-serif">
                  {obituary.birthDate ? new Date(obituary.birthDate).toLocaleDateString('pl-PL') : '*'} 
                  {' - '} 
                  {obituary.deathDate ? new Date(obituary.deathDate).toLocaleDateString('pl-PL') : '†'}
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-8 sm:p-12">
            <div className="prose prose-slate max-w-none prose-p:leading-relaxed prose-p:text-slate-600">
              {obituary.title && <h2 className="text-2xl font-serif text-slate-900 mb-6 text-center">{obituary.title}</h2>}
              <div className="whitespace-pre-wrap font-serif text-lg text-center leading-loose text-slate-700">
                {obituary.content}
              </div>
            </div>

            {/* Funeral Info */}
            {obituary.type === "nekrolog" && (obituary.funeralDate || obituary.funeralPlace || obituary.cemeteryPlace) && (
              <div className="mt-12 pt-12 border-t border-slate-100">
                <h3 className="text-xl font-serif text-slate-900 mb-6 text-center">Informacje o ceremonii pogrzebowej</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
                  {(obituary.funeralDate || obituary.funeralTime) && (
                    <div className="bg-slate-50 p-6 rounded-2xl text-center">
                      <Calendar className="w-6 h-6 text-slate-400 mx-auto mb-3" />
                      <div className="font-medium text-slate-900">{obituary.funeralDate ? new Date(obituary.funeralDate).toLocaleDateString('pl-PL') : ''}</div>
                      <div className="text-slate-500">{obituary.funeralTime}</div>
                    </div>
                  )}
                  {obituary.funeralPlace && (
                    <div className="bg-slate-50 p-6 rounded-2xl text-center">
                      <MapPin className="w-6 h-6 text-slate-400 mx-auto mb-3" />
                      <div className="font-medium text-slate-900">Miejsce ceremonii</div>
                      <div className="text-slate-500">{obituary.funeralPlace}</div>
                    </div>
                  )}
                  {obituary.cemeteryPlace && (
                    <div className="bg-slate-50 p-6 rounded-2xl text-center sm:col-span-2">
                      <MapPin className="w-6 h-6 text-slate-400 mx-auto mb-3" />
                      <div className="font-medium text-slate-900">Miejsce pochówku</div>
                      <div className="text-slate-500">{obituary.cemeteryPlace}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="mt-12 pt-8 border-t border-slate-100 text-center text-sm text-slate-400">
              <p>Dodane przez: {obituary.submitterRelation ? `${obituary.submitterRelation} ` : ''}({obituary.submitterName})</p>
              <p className="mt-1">Opublikowano: {new Date(obituary.publishedAt || obituary.createdAt).toLocaleDateString('pl-PL')}</p>
            </div>
          </div>
        </div>
      </div>
      </main>
      
      <Footer />
    </div>
  );
}