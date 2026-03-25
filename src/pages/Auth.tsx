import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { useAuthActions } from "@convex-dev/auth/react";
import { ArrowLeft, ArrowRight, KeyRound, Loader2, Mail, UserRound } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useConvexAuth } from "convex/react";

interface AuthProps {
  redirectAfterAuth?: string;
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

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center justify-center h-full flex-col">
          {step === "identifier" ? (
            <Card key="identifier" className="min-w-[350px] pb-0 border shadow-md">
              <CardHeader className="text-center">
                <div className="flex justify-center">
                  <img
                    src="/logo-love-bydgoszcz.png"
                    alt="Lock Icon"
                    width={64}
                    height={64}
                    className="rounded-lg mb-4 mt-4 cursor-pointer"
                    onClick={() => navigate("/")}
                  />
                </div>
                <CardTitle className="text-xl">Logowanie</CardTitle>
              </CardHeader>
              <form onSubmit={handleIdentifierSubmit}>
                <CardContent>
                  <div className="relative flex items-center gap-2">
                    <div className="relative flex-1">
                      <UserRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        value={identifier}
                        onChange={(event) => setIdentifier(event.target.value)}
                        placeholder="email lub nazwa użytkownika"
                        type="text"
                        className="pl-9"
                        disabled={isLoading}
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      variant="outline"
                      size="icon"
                      disabled={isLoading}
                    >
                      <Loader2 className={`h-4 w-4 animate-spin ${isLoading ? 'block' : 'hidden'}`} />
                      <ArrowRight className={`h-4 w-4 ${!isLoading ? 'block' : 'hidden'}`} />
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
                    className="mt-4 text-sm font-medium text-primary hover:underline"
                  >
                    Mam problem z hasłem, zaloguj kodem email
                  </button>
                </CardContent>
              </form>
            </Card>
          ) : step === "password" ? (
            <Card key="password" className="min-w-[350px] pb-0 border shadow-md">
              <CardHeader className="text-center mt-4">
                <CardTitle>Hasło</CardTitle>
              </CardHeader>
              <form onSubmit={handlePasswordSubmit}>
                <CardContent className="pb-4">
                  <Input
                    value={identifier}
                    disabled
                    className="mb-3"
                  />
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="hasło"
                      type="password"
                      autoComplete="current-password"
                      disabled={isLoading}
                      className="pl-9"
                    />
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
                      className="flex-1"
                    >
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Wstecz
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={isLoading || password.length === 0}
                    >
                      <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? 'inline-block' : 'hidden'}`} />
                      <span className={isLoading ? 'hidden' : 'inline-block'}>Zaloguj</span>
                      <span className={isLoading ? 'inline-block' : 'hidden'}>Logowanie...</span>
                      <ArrowRight className={`ml-2 h-4 w-4 ${!isLoading ? 'inline-block' : 'hidden'}`} />
                    </Button>
                  </div>
                </CardContent>
              </form>
            </Card>
          ) : step === "otpEmail" ? (
            <Card key="otp-email" className="min-w-[350px] pb-0 border shadow-md">
              <CardHeader className="text-center mt-4">
                <CardTitle>Kod email</CardTitle>
              </CardHeader>
              <form onSubmit={handleOtpEmailSubmit}>
                <CardContent className="pb-4">
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={otpEmail}
                      onChange={(event) => setOtpEmail(event.target.value)}
                      placeholder="name@example.com"
                      type="email"
                      disabled={isLoading}
                      className="pl-9"
                    />
                  </div>
                  <p className={`mt-2 text-sm text-red-500 text-center ${error ? 'block' : 'hidden'}`}>
                    {error || " "}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Button type="button" variant="ghost" onClick={() => { setError(null); setStep("identifier"); }} disabled={isLoading} className="flex-1">
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Wstecz
                    </Button>
                    <Button type="submit" className="flex-1" disabled={isLoading || otpEmail.trim().length === 0}>
                      <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? 'inline-block' : 'hidden'}`} />
                      <span className={isLoading ? 'hidden' : 'inline-block'}>Wyślij kod</span>
                      <span className={isLoading ? 'inline-block' : 'hidden'}>Wysyłanie...</span>
                    </Button>
                  </div>
                </CardContent>
              </form>
            </Card>
          ) : (
            <Card key="otp" className="min-w-[350px] pb-0 border shadow-md">
              <CardHeader className="text-center mt-4">
                <CardTitle>Sprawdź email</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Wysłaliśmy kod na {otpEmail}
                </p>
              </CardHeader>
              <form onSubmit={handleOtpSubmit}>
                <CardContent className="pb-4">
                  <Input
                    value={otp}
                    onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="000000"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    disabled={isLoading}
                    className="text-center text-2xl tracking-[0.45em] font-bold"
                  />
                  <p className={`mt-2 text-sm text-red-500 text-center ${error ? 'block' : 'hidden'}`}>
                    {error || " "}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Button type="button" variant="ghost" onClick={() => { setError(null); setStep("otpEmail"); }} disabled={isLoading} className="flex-1">
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Wstecz
                    </Button>
                    <Button type="submit" className="flex-1" disabled={isLoading || otp.length !== 6}>
                      <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? 'inline-block' : 'hidden'}`} />
                      <span className={isLoading ? 'hidden' : 'inline-block'}>Potwierdź</span>
                      <span className={isLoading ? 'inline-block' : 'hidden'}>Sprawdzanie...</span>
                    </Button>
                  </div>
                </CardContent>
              </form>
            </Card>
          )}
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
