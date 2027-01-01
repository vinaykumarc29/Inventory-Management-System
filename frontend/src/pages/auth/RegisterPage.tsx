import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiClientError } from '../../api/client';
import { BrandLogo } from '../../components/common/BrandLogo';
import { getDefaultRouteForUser } from '../../context/auth.context';
import { useAuth } from '../../hooks/useAuth';
import {
  extractFieldErrors,
  registerFormSchema,
  type RegisterFormValues,
} from '../../validators/auth.validator';

const BUSINESS_TYPES = [
  'Grocery & Organic Retail',
  'Consumer Electronics',
  'Apparel & Footwear',
  'Home & Hardware',
  'General Merchandise',
];

const getInputClass = (hasError?: boolean) =>
  `w-full px-3 py-2 rounded-lg border bg-light-surface-container-lowest text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-1 ${
    hasError
      ? 'border-light-error focus:border-light-error focus:ring-light-error'
      : 'border-light-outline-variant focus:border-light-primary focus:ring-light-primary'
  }`;

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState<RegisterFormValues>({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    businessName: '',
    businessType: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    businessPhone: '',
    businessEmail: '',
    termsAccepted: false,
  });

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof RegisterFormValues, string>>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = <K extends keyof RegisterFormValues>(
    key: K,
    value: RegisterFormValues[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const parsed = registerFormSchema.safeParse(form);
    if (!parsed.success) {
      setFieldErrors(
        extractFieldErrors<RegisterFormValues>(parsed.error.issues)
      );
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const valid = parsed.data;
      const { user, organization } = await register({
        fullName: valid.fullName,
        email: valid.email,
        phone: valid.phone,
        password: valid.password,
        businessName: valid.businessName,
        businessType: valid.businessType,
        address: valid.address,
        city: valid.city,
        state: valid.state,
        postalCode: valid.postalCode,
        businessPhone: valid.businessPhone,
        businessEmail: valid.businessEmail || undefined,
        termsAccepted: true,
      });

      navigate(getDefaultRouteForUser(user, organization), { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        const firstDetail = err.details?.[0]?.message;
        setServerError(firstDetail || err.message);
      } else {
        setServerError(
          'Unable to submit registration right now. Please try again.'
        );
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

        <div className="flex items-center gap-gutter-md">
          <span className="hidden sm:inline text-[13px] text-light-on-surface-variant">
            Already approved?
          </span>
          <Link
            to="/login"
            className="px-gutter-md py-gutter-sm rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low text-[14px] font-semibold transition-colors duration-state-change"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* Centered Registration Form Card */}
      <main className="flex-1 flex items-center justify-center px-gutter-lg py-gutter-lg">
        <div className="w-full max-w-3xl bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-1 border-b border-light-outline-variant pb-gutter-md">
            <h1 className="font-headline font-bold text-[24px] leading-8 tracking-tight text-light-on-surface">
              Register your retail business
            </h1>
            <p className="text-[14px] leading-5 text-light-on-surface-variant">
              Submit your personal and business details. Accounts are activated
              after Super Admin review.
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
            className="flex flex-col gap-gutter-lg"
          >
            {/* Personal Information */}
            <fieldset className="flex flex-col gap-gutter-md">
              <legend className="font-headline font-bold text-[16px] text-light-on-surface mb-1">
                Personal Information
              </legend>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Full Name *
                  </span>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Priya Nair"
                    className={getInputClass(Boolean(fieldErrors.fullName))}
                  />
                  {fieldErrors.fullName && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.fullName}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Email Address *
                  </span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="priya@greenleafmart.com"
                    inputMode="email"
                    className={getInputClass(Boolean(fieldErrors.email))}
                  />
                  {fieldErrors.email && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.email}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Phone Number *
                  </span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+1 (415) 774-9032"
                    inputMode="tel"
                    className={getInputClass(Boolean(fieldErrors.phone))}
                  />
                  {fieldErrors.phone && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.phone}
                    </span>
                  )}
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Password *
                  </span>
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    className={getInputClass(Boolean(fieldErrors.password))}
                  />
                  {fieldErrors.password && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.password}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Confirm Password *
                  </span>
                  <input
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) =>
                      updateField('confirmPassword', e.target.value)
                    }
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    className={getInputClass(
                      Boolean(fieldErrors.confirmPassword)
                    )}
                  />
                  {fieldErrors.confirmPassword && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.confirmPassword}
                    </span>
                  )}
                </label>
              </div>
            </fieldset>

            {/* Business Information */}
            <fieldset className="flex flex-col gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
              <legend className="font-headline font-bold text-[16px] text-light-on-surface mb-1">
                Business Information
              </legend>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Business Name *
                  </span>
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) =>
                      updateField('businessName', e.target.value)
                    }
                    placeholder="GreenLeaf Organic Mart"
                    className={getInputClass(Boolean(fieldErrors.businessName))}
                  />
                  {fieldErrors.businessName && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.businessName}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Business Type *
                  </span>
                  <select
                    value={form.businessType}
                    onChange={(e) =>
                      updateField('businessType', e.target.value)
                    }
                    className={getInputClass(Boolean(fieldErrors.businessType))}
                  >
                    <option value="">Select retail category</option>
                    {BUSINESS_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.businessType && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.businessType}
                    </span>
                  )}
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  Business Address *
                </span>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                  placeholder="418 Valencia Street, Suite 2B"
                  className={getInputClass(Boolean(fieldErrors.address))}
                />
                {fieldErrors.address && (
                  <span className="text-[12px] text-light-error">
                    {fieldErrors.address}
                  </span>
                )}
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    City *
                  </span>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="San Francisco"
                    className={getInputClass(Boolean(fieldErrors.city))}
                  />
                  {fieldErrors.city && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.city}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    State *
                  </span>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    placeholder="CA"
                    className={getInputClass(Boolean(fieldErrors.state))}
                  />
                  {fieldErrors.state && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.state}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Postal Code *
                  </span>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => updateField('postalCode', e.target.value)}
                    placeholder="94103"
                    className={getInputClass(Boolean(fieldErrors.postalCode))}
                  />
                  {fieldErrors.postalCode && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.postalCode}
                    </span>
                  )}
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Business Contact Number *
                  </span>
                  <input
                    type="tel"
                    value={form.businessPhone}
                    onChange={(e) =>
                      updateField('businessPhone', e.target.value)
                    }
                    placeholder="+1 (415) 774-9032"
                    className={getInputClass(
                      Boolean(fieldErrors.businessPhone)
                    )}
                  />
                  {fieldErrors.businessPhone && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.businessPhone}
                    </span>
                  )}
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface">
                    Business Email (Optional)
                  </span>
                  <input
                    type="email"
                    value={form.businessEmail}
                    onChange={(e) =>
                      updateField('businessEmail', e.target.value)
                    }
                    placeholder="billing@greenleafmart.com"
                    className={getInputClass(
                      Boolean(fieldErrors.businessEmail)
                    )}
                  />
                  {fieldErrors.businessEmail && (
                    <span className="text-[12px] text-light-error">
                      {fieldErrors.businessEmail}
                    </span>
                  )}
                </label>
              </div>
            </fieldset>

            {/* Terms & Submit */}
            <div className="flex flex-col gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
              <div className="flex flex-col gap-1">
                <label className="flex items-start gap-gutter-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.termsAccepted}
                    onChange={(e) =>
                      updateField('termsAccepted', e.target.checked)
                    }
                    className="mt-1 rounded border-light-outline-variant accent-light-primary"
                  />
                  <span className="text-[13px] leading-[18px] text-light-on-surface-variant">
                    I agree to the{' '}
                    <span className="text-light-primary font-medium">
                      Terms & Conditions
                    </span>{' '}
                    and{' '}
                    <span className="text-light-primary font-medium">
                      Privacy Policy
                    </span>
                    , and understand that my account will start in Pending
                    Approval status.
                  </span>
                </label>
                {fieldErrors.termsAccepted && (
                  <span className="text-[12px] text-light-error">
                    {fieldErrors.termsAccepted}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-gutter-md">
                <div className="flex items-center gap-gutter-xs text-warning">
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    hourglass_top
                  </span>
                  <span className="text-[13px] text-light-on-surface-variant">
                    Admin review typically completes within 1 business day
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold hover:bg-light-primary-container disabled:opacity-60 disabled:cursor-not-allowed transition-colors duration-state-change cursor-pointer"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    how_to_reg
                  </span>
                  <span>
                    {isSubmitting
                      ? 'Submitting...'
                      : 'Submit Registration for Approval'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
