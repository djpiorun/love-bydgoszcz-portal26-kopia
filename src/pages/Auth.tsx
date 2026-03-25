import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { useAuthActions } from "@convex-dev/auth/react";
import { ArrowLeft, ArrowRight, KeyRound, Loader2, Mail, ShieldCheck, UserRound } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useConvexAuth } from "convex/react";

interface AuthProps {
  redirectAfterAuth?: string;
}

const LOGIN_BACKGROUND_URL = "https://harmless-tapir-303.convex.cloud/api/storage/26397ddd-aeaa-4b97-9ad0-99ff757fc17f";

function Auth({ redirectAfterAuth }: AuthProps = {}) {
  const { isLoading: authLoading, isAuthenticated } = useConvexAuth();
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [step, setStep] = useState<"identifier" | "password" | "otpEmail" | "otpCode">("identifier");
  const [identifier, setIdentifier] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const redirectTarget = searchParams.get("redirect") || redirectAfterAuth || "/";

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirectTarget, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate, redirectTarget]);

  const handleIdentifierSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const nextIdentifier = identifier.trim();
    if (!nextIdentifier) {
      setError("Podaj email lub nazwę użytkownika");
      return;
    }
    setIdentifier(nextIdentifier);
    setPassword("");
    setStep("password");
  };

  const handlePasswordSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const result = await signIn("username-password", {
        identifier: identifier.trim(),
        password,
      });

      if (!result || result.signingIn === false) {
        throw new Error("Nieprawidłowy login lub hasło");
      }

      await new Promise((resolve) => setTimeout(resolve, 250));
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Nie udało się zalogować");
      setIsLoading(false);
    }
  };

  const handleOtpEmailSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const email = otpEmail.trim();
      await signIn("email-otp", { email });
      setOtpEmail(email);
      setStep("otpCode");
      setIsLoading(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Nie udało się wysłać kodu");
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const result = await signIn("email-otp", { email: otpEmail, code: otp });
      if (!result || result.signingIn === false) {
        throw new Error("Podany kod weryfikacyjny jest nieprawidłowy");
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setError(error instanceof Error ? error.message : "Podany kod weryfikacyjny jest nieprawidłowy");
      setIsLoading(false);
      setOtp("");
    }
  };

  const panelEyebrow = step === "password"
    ? "Krok 2 z 2"
    : step === "otpEmail" || step === "otpCode"
      ? "Tryb awaryjny"
      : "Krok 1 z 2";

  const panelTitle = step === "password"
    ? "Podaj hasło"
    : step === "otpEmail"
      ? "Kod logowania"
      : step === "otpCode"
        ? "Potwierdź kod"
        : "Zaloguj się";

  const panelDescription = step === "password"
    ? "Zaloguj się emailem lub nazwą użytkownika. Obie opcje działają tak samo."
    : step === "otpEmail"
      ? "Jeśli nie pamiętasz hasła, wyślemy jednorazowy kod na email przypisany do konta."
      : step === "otpCode"
        ? `Sprawdź skrzynkę dla ${otpEmail} i wpisz sześciocyfrowy kod.`
        : "Panel redakcyjny Love Bydgoszcz z szybkim logowaniem i bez zbędnych kroków.";

  const BrandAside = () => (
    <div className="relative hidden min-h-[640px] overflow-hidden rounded-[2rem] border border-white/10 lg:flex lg:flex-col lg:justify-between">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${LOGIN_BACKGROUND_URL})` }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(17,24,39,0.2),rgba(8,12,22,0.72)_42%,rgba(9,14,24,0.94)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(251,191,36,0.34),transparent_24%),radial-gradient(circle_at_82%_24%,rgba(236,72,153,0.26),transparent_28%),radial-gradient(circle_at_50%_86%,rgba(56,189,248,0.22),transparent_32%)]" />

      <div className="relative z-10 flex items-center gap-4 p-8">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center gap-4 text-left"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-[1.35rem] border border-white/20 bg-white/10 backdrop-blur-xl">
            <img
              src="/logo-love-bydgoszcz.png"
              alt="Love Bydgoszcz"
              className="h-11 w-11 object-contain"
            />
          </div>
          <div className="text-white">
            <p className="text-[0.7rem] font-black uppercase tracking-[0.34em] text-white/60">Panel redakcyjny</p>
            <p className="mt-1 text-2xl font-black leading-none">Love Bydgoszcz</p>
          </div>
        </button>
      </div>

      <div className="relative z-10 p-8 pb-10 text-white">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/16 bg-white/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.24em] backdrop-blur-xl">
          <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
          Strefa redakcji
        </div>
        <h1 className="mt-6 max-w-lg text-5xl font-black leading-[0.95] tracking-[-0.05em]">
          Logowanie do nowego panelu
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-white/74">
          Jedno miejsce do zarządzania artykułami, relacjami, użytkownikami i publikacją treści. Projekt dopasowany do pracy mobilnej i desktopowej.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-3">
          <div className="rounded-[1.4rem] border border-white/12 bg-black/20 p-4 backdrop-blur-xl">
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-white/50">Login</p>
            <p className="mt-2 text-sm font-semibold text-white/88">Email lub nazwa użytkownika</p>
          </div>
          <div className="rounded-[1.4rem] border border-white/12 bg-black/20 p-4 backdrop-blur-xl">
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-white/50">Dostęp</p>
            <p className="mt-2 text-sm font-semibold text-white/88">Hasło lub kod awaryjny</p>
          </div>
        </div>
      </div>
    </div>
  );

  const LoginShell = ({ children }: { children: React.ReactNode }) => (
    <Card className="border-white/10 bg-[linear-gradient(180deg,rgba(12,18,31,0.9),rgba(14,22,38,0.82))] text-white shadow-[0_30px_90px_-34px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
      <CardHeader className="space-y-5 border-b border-white/10 px-6 pb-5 pt-6 sm:px-7">
        <div className="flex items-center gap-4 lg:hidden">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex h-14 w-14 items-center justify-center rounded-[1.15rem] border border-white/14 bg-white/8 backdrop-blur-xl"
          >
            <img
              src="/logo-love-bydgoszcz.png"
              alt="Love Bydgoszcz"
              className="h-9 w-9 object-contain"
            />
          </button>
          <div>
            <p className="text-[0.65rem] font-black uppercase tracking-[0.3em] text-white/45">Love Bydgoszcz</p>
            <p className="mt-1 text-lg font-black">Panel logowania</p>
          </div>
        </div>
        <div className="inline-flex w-fit items-center rounded-full border border-amber-300/22 bg-amber-400/12 px-3 py-1 text-[11px] font-black uppercase tracking-[0.24em] text-amber-100">
          {panelEyebrow}
        </div>
        <div>
          <CardTitle className="text-3xl font-black tracking-[-0.04em] text-white">
            {panelTitle}
          </CardTitle>
          <p className="mt-2 text-sm leading-relaxed text-white/62">
            {panelDescription}
          </p>
        </div>
      </CardHeader>
      <CardContent className="px-6 py-6 sm:px-7">
        {children}
      </CardContent>
    </Card>
  );

  const primaryButtonClass = "h-12 rounded-[1rem] border-0 bg-[linear-gradient(135deg,#f59e0b,#f97316)] px-5 text-sm font-black text-slate-950 shadow-[0_18px_40px_-20px_rgba(249,115,22,0.75)] hover:opacity-95";
  const secondaryButtonClass = "h-12 rounded-[1rem] border border-white/12 bg-white/6 px-5 text-sm font-bold text-white hover:bg-white/10";
  const inputClass = "h-13 rounded-[1rem] border border-white/10 bg-white/6 pl-11 text-white placeholder:text-white/34 focus-visible:border-amber-300/30 focus-visible:ring-amber-300/20";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070b14] text-white">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${LOGIN_BACKGROUND_URL})` }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(130deg,rgba(4,6,12,0.82),rgba(6,10,20,0.72)_36%,rgba(7,10,18,0.92)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(251,191,36,0.16),transparent_22%),radial-gradient(circle_at_82%_18%,rgba(236,72,153,0.14),transparent_26%),radial-gradient(circle_at_48%_78%,rgba(56,189,248,0.12),transparent_28%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl items-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full gap-6 lg:grid-cols-[1.15fr_minmax(380px,0.72fr)]">
          <BrandAside />

          <div className="flex items-center justify-center">
            <div className="w-full max-w-[30rem]">
          {step === "identifier" ? (
            <LoginShell key="identifier">
              <form onSubmit={handleIdentifierSubmit}>
                  <div className="space-y-4">
                    <div className="relative">
                      <UserRound className="absolute left-4 top-4 h-4 w-4 text-white/42" />
                      <Input
                        value={identifier}
                        onChange={(event) => setIdentifier(event.target.value)}
                        placeholder="email lub nazwa użytkownika"
                        type="text"
                        className={inputClass}
                        disabled={isLoading}
                        required
                      />
                    </div>
                    <Button type="submit" disabled={isLoading} className={`w-full ${primaryButtonClass}`}>
                      <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? 'inline-block' : 'hidden'}`} />
                      <span className={isLoading ? "hidden" : "inline-block"}>Przejdź dalej</span>
                      <span className={isLoading ? "inline-block" : "hidden"}>Przetwarzanie...</span>
                      <ArrowRight className={`ml-2 h-4 w-4 ${!isLoading ? "inline-block" : "hidden"}`} />
                    </Button>
                  </div>
                  <p className={`mt-2 text-sm text-red-500 ${error ? 'block' : 'hidden'}`}>
                    {error || " "}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep("otpEmail");
                    }}
                    className="mt-5 text-sm font-semibold text-amber-100/82 transition-colors hover:text-white"
                  >
                    Mam problem z hasłem, zaloguj kodem email
                  </button>
              </form>
            </LoginShell>
          ) : step === "password" ? (
            <LoginShell key="password">
              <form onSubmit={handlePasswordSubmit}>
                <div className="space-y-4">
                  <Input
                    value={identifier}
                    disabled
                    className="h-12 rounded-[1rem] border border-white/8 bg-white/[0.04] text-white/66"
                  />
                  <div className="relative">
                    <KeyRound className="absolute left-4 top-4 h-4 w-4 text-white/42" />
                    <Input
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="hasło"
                      type="password"
                      autoComplete="current-password"
                      disabled={isLoading}
                      className={inputClass}
                    />
                  </div>
                </div>
                  <p className={`mt-2 text-sm text-red-500 text-center ${error ? 'block' : 'hidden'}`}>
                    {error || " "}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => {
                        setError(null);
                        setStep("identifier");
                      }}
                      disabled={isLoading}
                      className={`flex-1 ${secondaryButtonClass}`}
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Wstecz
                    </Button>
                    <Button
                      type="submit"
                      className={`flex-1 ${primaryButtonClass}`}
                      disabled={isLoading || password.length === 0}
                    >
                      <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? 'inline-block' : 'hidden'}`} />
                      <span className={isLoading ? 'hidden' : 'inline-block'}>Zaloguj</span>
                      <span className={isLoading ? 'inline-block' : 'hidden'}>Logowanie...</span>
                      <ArrowRight className={`ml-2 h-4 w-4 ${!isLoading ? 'inline-block' : 'hidden'}`} />
                    </Button>
                  </div>
              </form>
            </LoginShell>
          ) : step === "otpEmail" ? (
            <LoginShell key="otp-email">
              <form onSubmit={handleOtpEmailSubmit}>
                <div className="space-y-4">
                  <div className="relative">
                    <Mail className="absolute left-4 top-4 h-4 w-4 text-white/42" />
                    <Input
                      value={otpEmail}
                      onChange={(event) => setOtpEmail(event.target.value)}
                      placeholder="name@example.com"
                      type="email"
                      disabled={isLoading}
                      className={inputClass}
                    />
                  </div>
                </div>
                  <p className={`mt-2 text-sm text-red-500 text-center ${error ? 'block' : 'hidden'}`}>
                    {error || " "}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Button type="button" onClick={() => { setError(null); setStep("identifier"); }} disabled={isLoading} className={`flex-1 ${secondaryButtonClass}`}>
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Wstecz
                    </Button>
                    <Button type="submit" className={`flex-1 ${primaryButtonClass}`} disabled={isLoading || otpEmail.trim().length === 0}>
                      <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? 'inline-block' : 'hidden'}`} />
                      <span className={isLoading ? 'hidden' : 'inline-block'}>Wyślij kod</span>
                      <span className={isLoading ? 'inline-block' : 'hidden'}>Wysyłanie...</span>
                    </Button>
                  </div>
              </form>
            </LoginShell>
          ) : (
            <LoginShell key="otp">
              <div className="mb-4 rounded-[1rem] border border-white/10 bg-white/6 px-4 py-3 text-sm text-white/68">
                Wysłaliśmy kod na <span className="font-bold text-white">{otpEmail}</span>
              </div>
              <form onSubmit={handleOtpSubmit}>
                <div className="space-y-4">
                  <Input
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    disabled={isLoading}
                    className="h-16 rounded-[1rem] border border-white/10 bg-white/6 text-center text-2xl font-bold tracking-[0.45em] text-white placeholder:text-white/20"
                  />
                </div>
                <p className={`mt-2 text-sm text-red-500 text-center ${error ? 'block' : 'hidden'}`}>
                  {error || " "}
                </p>
                <div className="mt-4 flex gap-2">
                  <Button type="button" onClick={() => { setError(null); setStep("otpEmail"); }} disabled={isLoading} className={`flex-1 ${secondaryButtonClass}`}>
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Wstecz
                  </Button>
                  <Button type="submit" className={`flex-1 ${primaryButtonClass}`} disabled={isLoading || otp.length !== 6}>
                    <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? 'inline-block' : 'hidden'}`} />
                    <span className={isLoading ? 'hidden' : 'inline-block'}>Potwierdź</span>
                    <span className={isLoading ? 'inline-block' : 'hidden'}>Sprawdzanie...</span>
                  </Button>
                </div>
              </form>
            </LoginShell>
          )}

              <div className="mt-4 px-2 text-center text-xs text-white/42">
                Love Bydgoszcz • panel redakcyjny • bezpieczne logowanie
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage(props: AuthProps) {
  return (
    <Suspense>
      <Auth {...props} />
    </Suspense>
  );
}
