export default function Footer() {
  return (
    <footer id="contact" className="mt-10 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-sm text-slate-600">© {new Date().getFullYear()} Dentura. All rights reserved.</p>
        <div className="flex gap-4 text-sm">
          <a href="#" className="hover:text-dentura-700">Privacy</a>
          <a href="#" className="hover:text-dentura-700">Terms</a>
          <a href="#" className="hover:text-dentura-700">Support</a>
        </div>
      </div>
    </footer>
  );
}
