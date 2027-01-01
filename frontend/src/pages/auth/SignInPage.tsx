import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiClientError } from '../../api/client';
import { BrandLogo } from '../../components/common/BrandLogo';
import { getDefaultRouteForUser } from '../../context/auth.context';
import { useAuth } from '../../hooks/useAuth';
import {
  extractFieldErrors,
  loginFormSchema,
  type LoginFormValues,
} from '../../validators/auth.validator';

export function SignInPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof LoginFormValues, string>>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const parsed = loginFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(extractFieldErrors<LoginFormValues>(parsed.error.issues));
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const { user, organization } = await login(parsed.data);
      navigate(getDefaultRouteForUser(user, organization), { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
      } else {
        setServerError('Unable to sign in right now. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-light-surface text-light-on-surface font-body min-h-screen flex flex-col">
      {/* Minimal Auth Header */}
      <header className="h-16 px-gutter-lg flex items-center justify-between max-w-[1200px] w-full mx-auto">
        <BrandLogo to="/" />

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            arrow_back
          </span>
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center px-gutter-lg py-gutter-xl">
        <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-1">
            <h1 className="font-headline font-bold text-[24px] leading-8 tracking-tight text-light-on-surface">
              Sign in to INVENTRO
            </h1>
            <p className="text-[14px] leading-5 text-light-on-surface-variant">
              Enter your credentials to access your Admin or Retailer portal.
            </p>
          </header>

          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-light-error/30 bg-light-error-container px-3.5 py-2.5 text-[13px] text-light-on-error-container flex items-start gap-2"
            >
              <span
                className="material-symbols-outlined text-[18px] shrink-0 mt-0.5"
                aria-hidden="true"
              >
                error
              </span>
              <span>{serverError}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-gutter-md"
          >
            <label className="flex flex-col gap-1.5">
              <span className="text-[12px] font-semibold text-light-on-surface">
                Email Address
              </span>
              <div className="relative">
                <span
                  className="material-symbols-outlined text-[18px]! text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  mail
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  placeholder="you@business.com"
                  inputMode="email"
                  autoComplete="email"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className={`w-full pl-9 pr-3 py-2 rounded-lg border bg-light-surface-container-lowest text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-1 ${
                    fieldErrors.email
                      ? 'border-light-error focus:border-light-error focus:ring-light-error'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <span className="text-[12px] text-light-error">
                  {fieldErrors.email}
                </span>
              )}
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-gutter-sm">
                <label
                  htmlFor="signin-password"
                  className="text-[12px] font-semibold text-light-on-surface"
                >
                  Password
                </label>
                <span className="text-[12px] font-semibold text-light-on-surface-variant/70">
                  Forgot password? (Coming soon)
                </span>
              </div>
              <div className="relative">
                <span
                  className="material-symbols-outlined text-[18px]! text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: undefined,
                      }));
                    }
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  className={`w-full pl-9 pr-10 py-2 rounded-lg border bg-light-surface-container-lowest text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-1 ${
                    fieldErrors.password
                      ? 'border-light-error focus:border-light-error focus:ring-light-error'
                      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant hover:text-light-on-surface p-1 cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
              {fieldErrors.password && (
                <span className="text-[12px] text-light-error">
                  {fieldErrors.password}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change mt-gutter-xs cursor-pointer"
            >
              <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
            </button>
          </form>

          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-3 flex items-start gap-gutter-sm">
            <span
              className="material-symbols-outlined text-[18px] text-light-primary shrink-0 mt-0.5"
              aria-hidden="true"
            >
              info
            </span>
            <p className="text-[13px] leading-[18px] text-light-on-surface-variant">
              Pending, rejected, or suspended retailer accounts are routed to
              the Registration Status page instead of the business portal.
            </p>
          </div>

          <footer className="pt-gutter-sm border-t border-light-outline-variant text-center">
            <p className="text-[14px] text-light-on-surface-variant">
              New retailer?
              <Link
                to="/register"
                className="font-semibold text-light-primary hover:underline ml-1"
              >
                Register your business
              </Link>
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
