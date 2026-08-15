export default function Testimonials() {
  return (
    <section id="courses" className="py-8 md:py-12">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-2xl md:text-3xl font-bold">Testimonials</h2>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl p-5 bg-gradient-to-r from-slate-900 to-slate-800 text-white shadow-soft">
            <p className="font-medium">“Dentura transformed how I practice. Finally realistic!”</p>
            <div className="mt-3 text-sm text-slate-300">— Dental Student</div>
          </div>

          <div className="rounded-2xl p-5 border border-slate-200 bg-white shadow-soft">
            <p className="font-medium">“Students are more engaged and confident in clinics.”</p>
            <div className="mt-3 text-sm text-slate-500">— University Dental Sciences</div>
          </div>

          <div className="rounded-2xl p-5 border border-slate-200 bg-white shadow-soft">
            <p className="font-medium">“Assessments with analytics helped reduce errors.”</p>
            <div className="mt-3 text-sm text-slate-500">— Global Health Academy</div>
          </div>
        </div>
      </div>
    </section>
  );
}
