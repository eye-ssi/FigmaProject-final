import { useNavigate } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';

export function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#221C1A] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            {/* Left Copy */}
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#8C7E75] mb-4">
                NEW ARRIVALS — AUTUMN 2026
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#1C1917] leading-[1.08] mb-6">
                Hair care that{' '}
                <span className="italic font-normal text-[#B86544]">earns its place</span>{' '}
                on your shelf.
              </h1>
              <p className="text-sm sm:text-base text-[#5C534E] max-w-md leading-relaxed mb-8">
                Curated formulas with honest ingredients. Nothing extra, nothing missing.
              </p>

              <button
                onClick={() => navigate('/shop')}
                className="inline-flex items-center gap-2.5 bg-[#B86544] hover:bg-[#a05537] active:scale-[0.99] text-white font-semibold text-sm px-7 py-3.5 rounded-xl shadow-sm transition-all"
              >
                Start Shopping
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </button>
            </div>

            {/* Right Brand Mark */}
            <div className="flex items-center justify-center">
              <img
                src="/jacoh-logo.png"
                alt="JACOH CORP"
                className="w-full max-w-sm object-contain"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LandingPage;
