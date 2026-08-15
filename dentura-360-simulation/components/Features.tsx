import { FlaskConical, Trophy, Brain } from "lucide-react";

const items = [
  {
    title: "Immersive Dental Education",
    desc: "Step into realistic clinics with 360° scenes and interactive hotspots.",
    icon: FlaskConical,
  },
  {
    title: "Gamified Learning",
    desc: "Earn badges, unlock levels, and track progress while you practice.",
    icon: Trophy,
  },
  {
    title: "Adaptive Assessments",
    desc: "Adaptive assessments and analytics to boost mastery faster.",
    icon: Brain,
  },
];

export default function Features() {
  return (
    <section id="about" className="pb-8 md:pb-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {items.map(({ title, desc, icon: Icon }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-dentura-100">
                <Icon className="h-6 w-6 text-dentura-700" />
              </div>
              <h3 className="font-semibold text-lg">{title}</h3>
              <p className="text-slate-600 mt-1.5">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
