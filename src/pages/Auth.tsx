import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useConvexAuth } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { ArrowLeft, ArrowRight, KeyRound, Loader2, Mail, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface AuthProps {
  redirectAfterAuth?: string;
}

const LOGIN_BACKGROUND_URL = "https://harmless-tapir-303.convex.cloud/api/storage/26397ddd-aeaa-4b97-9ad0-99ff757fc17f";
const primaryButtonClass = "h-12 rounded-[1rem] border-0 bg-[linear-gradient(135deg,#f59e0b,#f97316)] px-5 text-sm font-black text-slate-950 shadow-[0_18px_40px_-20px_rgba(249,115,22,0.75)] hover:opacity-95";
const secondaryButtonClass = "h-12 rounded-[1rem] border border-white/12 bg-white/6 px-5 text-sm font-bold text-white hover:bg-white/10";
const inputClass = "h-13 rounded-[1rem] border border-white/10 bg-white/6 pl-11 text-white placeholder:text-white/34 focus-visible:border-amber-300/30 focus-visible:ring-amber-300/20";

function LoginLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#070b14] text-white">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${LOGIN_BACKGROUND_URL})` }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(140deg,rgba(4,6,12,0.82),rgba(6,10,20,0.74)_36%,rgba(7,10,18,0.92)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(245,158,11,0.16),transparent_22%),radial-gradient(circle_at_80%_16%,rgba(239,68,68,0.1),transparent_24%),radial-gradient(circle_at_50%_82%,rgba(56,189,248,0.08),transparent_28%)]" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-[28rem]">{children}</div>
      </div>
    </div>
  );
}

function LoginPanel({
  title,
  description,
  eyebrow,
  children,
}: {
  title: string;
  description?: string;
  eyebrow: string;
  children: ReactNode;
}) {
  return (
    <Card className="border-white/10 bg-[linear-gradient(180deg,rgba(12,18,31,0.92),rgba(14,22,38,0.84))] text-white shadow-[0_30px_90px_-34px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
      <CardHeader className="space-y-5 border-b border-white/10 px-6 pb-5 pt-6 sm:px-7">
        <div className="flex items-center justify-center">
          <img
            src="/logo-love-bydgoszcz.png"
            alt="Love Bydgoszcz"
            className="h-20 w-auto object-contain drop-shadow-[0_10px_30px_rgba(0,0,0,0.35)]"
          />
        </div>
        <div className="inline-flex w-fit items-center rounded-full border border-amber-300/22 bg-amber-400/12 px-3 py-1 text-[11px] font-black uppercase tracking-[0.24em] text-amber-100">
          {eyebrow}
        </div>
        <div className="text-center">
          <CardTitle className="text-3xl font-black tracking-[-0.04em] text-white">
            {title}
          </CardTitle>
          {description ? (
            <p className="mt-2 text-sm leading-relaxed text-white/62">{description}</p>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="px-6 py-6 sm:px-7">{children}</CardContent>
    </Card>
  );
}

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

  const handleIdentifierSubmit = (event: React.FormEvent<HTMLFormElement>) => {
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
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Nie udało się zalogować");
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
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Nie udało się wysłać kodu");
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
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Podany kod weryfikacyjny jest nieprawidłowy");
      setIsLoading(false);
      setOtp("");
    }
  };

  const eyebrow = step === "password" ? "Hasło" : step === "otpEmail" || step === "otpCode" ? "Kod Email" : "Logowanie";
  const title = step === "password" ? "Podaj hasło" : step === "otpEmail" ? "Kod logowania" : step === "otpCode" ? "Potwierdź kod" : "Zaloguj się";
  const description =
    step === "password"
      ? identifier
      : step === "otpCode"
        ? `Kod wysłany na ${otpEmail}`
        : "Wpisz email lub nazwę użytkownika.";

  return (
    <LoginLayout>
      {step === "identifier" ? (
        <LoginPanel eyebrow={eyebrow} title={title} description={description}>
          <form onSubmit={handleIdentifierSubmit}>
            <div className="space-y-4">
              <div className="relative">
                <UserRound className="absolute left-4 top-4 h-4 w-4 text-white/42" />
                <Input
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="Email lub nazwa użytkownika"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  className={inputClass}
                  disabled={isLoading}
                  required
                />
              </div>
              <Button type="submit" disabled={isLoading} className={`w-full ${primaryButtonClass}`}>
                <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? "inline-block" : "hidden"}`} />
                <span className={isLoading ? "hidden" : "inline-block"}>Przejdź dalej</span>
                <span className={isLoading ? "inline-block" : "hidden"}>Przetwarzanie...</span>
                <ArrowRight className={`ml-2 h-4 w-4 ${!isLoading ? "inline-block" : "hidden"}`} />
              </Button>
            </div>
            <p className={`mt-3 text-sm text-red-400 ${error ? "block" : "hidden"}`}>{error || " "}</p>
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
        </LoginPanel>
      ) : step === "password" ? (
        <LoginPanel eyebrow={eyebrow} title={title} description={description}>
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
                  placeholder="Hasło"
                  type="password"
                  autoComplete="current-password"
                  autoFocus
                  disabled={isLoading}
                  className={inputClass}
                />
              </div>
            </div>
            <p className={`mt-3 text-sm text-red-400 ${error ? "block" : "hidden"}`}>{error || " "}</p>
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
                <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? "inline-block" : "hidden"}`} />
                <span className={isLoading ? "hidden" : "inline-block"}>Zaloguj</span>
                <span className={isLoading ? "inline-block" : "hidden"}>Logowanie...</span>
                <ArrowRight className={`ml-2 h-4 w-4 ${!isLoading ? "inline-block" : "hidden"}`} />
              </Button>
            </div>
          </form>
        </LoginPanel>
      ) : step === "otpEmail" ? (
        <LoginPanel eyebrow={eyebrow} title={title} description="Wyślemy jednorazowy kod na email przypisany do konta.">
          <form onSubmit={handleOtpEmailSubmit}>
            <div className="space-y-4">
              <div className="relative">
                <Mail className="absolute left-4 top-4 h-4 w-4 text-white/42" />
                <Input
                  value={otpEmail}
                  onChange={(event) => setOtpEmail(event.target.value)}
                  placeholder="name@example.com"
                  type="email"
                  autoFocus
                  disabled={isLoading}
                  className={inputClass}
                />
              </div>
            </div>
            <p className={`mt-3 text-sm text-red-400 ${error ? "block" : "hidden"}`}>{error || " "}</p>
            <div className="mt-4 flex gap-2">
              <Button
                type="button"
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
              <Button type="submit" className={`flex-1 ${primaryButtonClass}`} disabled={isLoading || otpEmail.trim().length === 0}>
                <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? "inline-block" : "hidden"}`} />
                <span className={isLoading ? "hidden" : "inline-block"}>Wyślij kod</span>
                <span className={isLoading ? "inline-block" : "hidden"}>Wysyłanie...</span>
              </Button>
            </div>
          </form>
        </LoginPanel>
      ) : (
        <LoginPanel eyebrow={eyebrow} title={title} description={description}>
          <form onSubmit={handleOtpSubmit}>
            <div className="space-y-4">
              <Input
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                disabled={isLoading}
                className="h-16 rounded-[1rem] border border-white/10 bg-white/6 text-center text-2xl font-bold tracking-[0.45em] text-white placeholder:text-white/20"
              />
            </div>
            <p className={`mt-3 text-sm text-red-400 ${error ? "block" : "hidden"}`}>{error || " "}</p>
            <div className="mt-4 flex gap-2">
              <Button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep("otpEmail");
                }}
                disabled={isLoading}
                className={`flex-1 ${secondaryButtonClass}`}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Wstecz
              </Button>
              <Button type="submit" className={`flex-1 ${primaryButtonClass}`} disabled={isLoading || otp.length !== 6}>
                <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? "inline-block" : "hidden"}`} />
                <span className={isLoading ? "hidden" : "inline-block"}>Potwierdź</span>
                <span className={isLoading ? "inline-block" : "hidden"}>Sprawdzanie...</span>
              </Button>
            </div>
          </form>
        </LoginPanel>
      )}
    </LoginLayout>
  );
}

export default function AuthPage(props: AuthProps) {
  return (
    <Suspense>
      <Auth {...props} />
    </Suspense>
  );
}
