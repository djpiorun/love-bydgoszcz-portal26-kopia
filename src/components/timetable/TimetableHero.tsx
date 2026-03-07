import React from "react";

export default function TimetableHero() {
  return (
    <div className="relative bg-blue-600 overflow-hidden rounded-3xl shadow-2xl">
      <div className="absolute inset-0 bg-blue-700">
        <img 
          src="https://harmless-tapir-303.convex.cloud/api/storage/279b9aed-06a2-4f90-8ec6-6631b64751e7" 
          alt="Tramwaj" 
          className="absolute right-0 top-1/2 -translate-y-1/2 w-full md:w-1/2 h-auto object-cover opacity-40 blur-md scale-110 z-0 pointer-events-none mix-blend-overlay" 
        />
        <img 
          src="https://harmless-tapir-303.convex.cloud/api/storage/3fa75e41-1cde-48ef-88ad-cd2da549887a" 
          alt="Autobus" 
          className="absolute left-0 top-1/2 -translate-y-1/2 w-full md:w-1/2 h-auto object-cover opacity-40 blur-md scale-110 z-0 pointer-events-none mix-blend-overlay" 
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/60 via-blue-600/70 to-blue-900/90 z-10" />
      </div>
      <div className="relative px-4 pt-10 pb-24 sm:px-10 sm:pt-14 sm:pb-28 flex flex-col items-center text-center z-20">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight mb-3 sm:mb-4 drop-shadow-lg">
          Rozkład Jazdy MZK
        </h1>
        <p className="text-blue-50 text-sm sm:text-lg font-medium max-w-2xl drop-shadow-md">
          Bydgoska Komunikacja - sprawdź odjazdy na żywo.
        </p>
      </div>
    </div>
  );
}
