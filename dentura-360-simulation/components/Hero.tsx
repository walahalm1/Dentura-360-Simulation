import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-6 py-10 md:py-14">
        <div className="relative overflow-hidden rounded-3xl shadow-soft">
          <Image
            src="/dentura_hero.png"
            alt="VR dental training"
            width={1600}
            height={900}
            className="h-[380px] w-full object-cover md:h-[520px]"
            priority
          />

          {/* left overlay content */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/25 to-transparent" />
          <div className="absolute left-0 top-0 h-full px-8 md:px-12 flex flex-col justify-center">
            <h1 className="text-white text-3xl md:text-5xl font-extrabold max-w-md leading-tight">
              MASTER DENTAL <span className="text-dentura-200">SKILLS</span>.
            </h1>
            <p className="mt-3 text-slate-100/90 max-w-lg">
              Learn with immersive 360° simulations, gamified practice, and adaptive assessments.
            </p>
            <div className="mt-6 flex gap-3">
              <Link
                href="#courses"
                className="px-5 py-2.5 rounded-xl bg-dentura-600 text-white font-medium hover:bg-dentura-700"
              >
                Get Started
              </Link>
              <Link
                href="#simulations"
                className="px-5 py-2.5 rounded-xl bg-white/90 text-slate-900 font-medium hover:bg-white"
              >
                View Simulations
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
