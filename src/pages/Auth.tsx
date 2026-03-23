import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { useAuthActions } from "@convex-dev/auth/react";
import { ArrowRight, Loader2, Mail } from "lucide-react";
import { Suspense, useEffect, useState, useRef } from "react";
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
  const [step, setStep] = useState<"signIn" | { email: string }>("signIn");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const redirectTarget = searchParams.get("redirect") || redirectAfterAuth || "/";
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirectTarget, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate, redirectTarget]);
  const handleEmailSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData(event.currentTarget);
      const email = String(formData.get("email") || "").trim();
      await signIn("email-otp", { email });
      setStep({ email });
      setIsLoading(false);
    } catch (error) {
      console.error("Email sign-in error:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Failed to send verification code. Please try again.",
      );
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Prevent double submission (React StrictMode issue)
    if (isSubmittingRef.current) {
      console.log("Already submitting, skipping duplicate call");
      return;
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const email = typeof step === "string" ? "" : step.email;
      console.log("Attempting sign in with email:", email, "code:", otp);

      const result = await signIn("email-otp", { email, code: otp });
      console.log("Sign in result:", result);

      if (!result) {
        throw new Error("Nie otrzymano odpowiedzi z serwera.");
      }

      if (result.signingIn === false) {
        console.error("Sign in failed - signingIn is false");
        throw new Error("Nieprawidłowy kod weryfikacyjny.");
      }

      // Successful login - wait a bit for auth state to update, then redirect
      console.log("Sign in successful!");
      await new Promise(resolve => setTimeout(resolve, 500));
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      console.error("OTP verification error:", error);
      setError("Podany kod weryfikacyjny jest nieprawidłowy.");
      setIsLoading(false);
      setOtp("");
      isSubmittingRef.current = false;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Auth Content */}
      <div className="flex-1 flex items-center justify-center">
        <div className="flex items-center justify-center h-full flex-col">
          {step === "signIn" ? (
            <Card key="sign-in" className="min-w-[350px] pb-0 border shadow-md">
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
                <CardTitle className="text-xl">Get Started</CardTitle>
                <CardDescription>
                  Enter your email to log in to the admin panel
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleEmailSubmit}>
                <CardContent>
                  
                  <div className="relative flex items-center gap-2">
                    <div className="relative flex-1">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        name="email"
                        placeholder="name@example.com"
                        type="email"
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
                </CardContent>
              </form>
              <div className="py-4 px-6 text-xs text-center text-muted-foreground bg-muted border-t rounded-b-lg">
                Secured by{" "}
                <a
                  href="https://vly.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-primary transition-colors"
                >
                  vly.ai
                </a>
              </div>
            </Card>
          ) : (
            <Card key="otp" className="min-w-[350px] pb-0 border shadow-md">
              <CardHeader className="text-center mt-4">
                <CardTitle>Check your email</CardTitle>
                <CardDescription>
                  We've sent a code to {step.email}
                </CardDescription>
              </CardHeader>
              <form onSubmit={handleOtpSubmit}>
                <CardContent className="pb-4">
                  <input type="hidden" name="email" value={step.email} />
                  <input type="hidden" name="code" value={otp} />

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
                  <p className="text-sm text-muted-foreground text-center mt-4">
                    Didn't receive a code?{" "}
                    <Button
                      variant="link"
                      className="p-0 h-auto"
                      onClick={() => setStep("signIn")}
                    >
                      Try again
                    </Button>
                  </p>
                </CardContent>
                <CardFooter className="flex-col gap-2">
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading || otp.length !== 6}
                  >
                    <Loader2 className={`mr-2 h-4 w-4 animate-spin ${isLoading ? 'inline-block' : 'hidden'}`} />
                    <span className={isLoading ? 'hidden' : 'inline-block'}>Verify code</span>
                    <span className={isLoading ? 'inline-block' : 'hidden'}>Verifying...</span>
                    <ArrowRight className={`ml-2 h-4 w-4 ${!isLoading ? 'inline-block' : 'hidden'}`} />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setStep("signIn")}
                    disabled={isLoading}
                    className="w-full"
                  >
                    Use different email
                  </Button>
                </CardFooter>
              </form>
              <div className="py-4 px-6 text-xs text-center text-muted-foreground bg-muted border-t rounded-b-lg">
                Secured by{" "}
                <a
                  href="https://vly.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-primary transition-colors"
                >
                  vly.ai
                </a>
              </div>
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
