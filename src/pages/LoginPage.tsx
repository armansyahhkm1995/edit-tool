import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import rriLogo from '../assets/rri-logo.svg';
import cfBrand from '../assets/cloudflare-brand.svg';
import loginHero from '../assets/login-hero.png';
import { Check, Eye, EyeOff, AlertCircle } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useApp();

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isCaptchaVerified, setIsCaptchaVerified] = useState(false);
  const [isVerifyingCaptcha, setIsVerifyingCaptcha] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setErrorMsg('Harap masukkan NIP/email dan kata sandi.');
      return;
    }
    const result = login(identifier, password);
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Login gagal. Silakan coba lagi.');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-slate-50 font-sans">
      {/* Left Column: Hero Section (Matching Figma Node 950:34482) */}
      <div className="relative w-full md:w-1/2 min-h-[320px] md:min-h-screen bg-[#1866EF] text-white p-8 sm:p-12 md:p-16 flex flex-col justify-end overflow-hidden">
        {/* Background photo of people working with coffee & laptop */}
        <div
          className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-30 pointer-events-none"
          style={{ backgroundImage: `url(${loginHero})` }}
        />

        {/* Bottom Hero Text Block (Aligned to bottom as in Figma MAX primaryAxisAlign) */}
        <div className="relative z-10 space-y-4 max-w-lg mb-4 sm:mb-8">
          <h1 className="font-['Oxanium'] font-bold text-3xl sm:text-4xl md:text-[38px] text-white tracking-tight leading-tight">
            Portal Pemeriksa<br />Draft Berita RRI
          </h1>
          <p className="text-sm font-semibold text-white/90 max-w-sm leading-relaxed">
            Menjaga orisinalitas, standar redaksi, dan kualitas pemberitaan publik.
          </p>
          <div className="pt-2 text-xs font-normal text-white/70 font-sans">
            RRI Editools v0.1
          </div>
        </div>
      </div>

      {/* Right Column: Form Section */}
      <div className="w-full md:w-1/2 p-6 sm:p-12 md:p-16 flex flex-col justify-center items-center bg-white">
        <div className="max-w-md w-full">
          {/* RRI Logo Header */}
          <div className="mb-8">
            <img src={rriLogo} alt="RRI Radio Republik Indonesia" className="h-10 w-auto" />
          </div>

            <div className="animate-fade-in">
              <div className="mb-6">
                <h2 className="text-2xl sm:text-[26px] font-bold text-[#1866EF] tracking-tight">
                  Selamat datang
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Silakan masuk menggunakan NIP atau Email Anda.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Masukkan NIP / email pengguna <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder="Masukkan NIP / email pengguna di sini ..."
                    required
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                    Masukkan kata sandi penguna <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="Masukkan kata sandi di sini..."
                      required
                      className="w-full px-3.5 py-2.5 pr-10 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                      title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Cloudflare Turnstile Box */}
                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 flex items-center justify-between shadow-2xs">
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <button
                      type="button"
                      onClick={() => {
                        if (!isCaptchaVerified) {
                          setIsVerifyingCaptcha(true);
                          setTimeout(() => {
                            setIsVerifyingCaptcha(false);
                            setIsCaptchaVerified(true);
                          }, 400);
                        } else {
                          setIsCaptchaVerified(false);
                        }
                      }}
                      className={`w-6 h-6 rounded border flex items-center justify-center transition-colors ${
                        isCaptchaVerified
                          ? 'bg-[#1866EF] border-[#1866EF] text-white'
                          : 'bg-white border-slate-300 hover:border-slate-400'
                      }`}
                    >
                      {isCaptchaVerified && <Check className="w-4 h-4 stroke-[3]" />}
                      {isVerifyingCaptcha && (
                        <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                      )}
                    </button>
                    <span className="text-xs font-normal text-slate-700">Verify you are human</span>
                  </label>

                  <div className="flex flex-col items-end">
                    <img src={cfBrand} alt="Cloudflare" className="h-5 w-auto" />
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-px" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!isCaptchaVerified}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#1866EF] hover:bg-blue-700 text-white font-semibold text-sm transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                >
                  Masuk
                </button>
              </form>
            </div>
        </div>
      </div>
    </div>
  );
};
