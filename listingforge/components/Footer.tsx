export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-gray-800/60 mt-auto py-6 px-4">
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-600">
        <span>
          &copy; {year} <span className="text-gray-500 font-medium">Forzena</span>. All rights reserved.
        </span>
        <span className="flex items-center gap-3">
          <a href="/terms" className="hover:text-gray-400 transition-colors">Terms</a>
          <a href="/privacy" className="hover:text-gray-400 transition-colors">Privacy</a>
          <a href="mailto:support@listingforge.xyz" className="hover:text-gray-400 transition-colors">Support</a>
        </span>
      </div>
    </footer>
  )
}
