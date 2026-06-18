export default function Footer() {
  return (
    <footer className="w-full border-t border-white/8 bg-transparent mt-16">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">

          {/* Left — branding */}
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span>Built by</span>
            <a
              href="https://devmanishhh.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-300 hover:text-white font-medium transition-colors"
            >
              Manish Kumar
            </a>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1.5">
              Powered by
              {/* Gemini spark icon */}
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" className="text-blue-400">
                <path
                  d="M12 2C12 2 10.5 8.5 7 10.5C3.5 12.5 2 12 2 12C2 12 8.5 13.5 10.5 17C12.5 20.5 12 22 12 22C12 22 13.5 15.5 17 13.5C20.5 11.5 22 12 22 12C22 12 15.5 10.5 13.5 7C11.5 3.5 12 2 12 2Z"
                  fill="currentColor"
                />
              </svg>
              <span className="text-blue-400 font-medium">Gemini</span>
            </span>
          </div>

          {/* Right — links */}
          <div className="flex items-center gap-5 text-sm text-gray-500">
            <a
              href="https://github.com/ManishMandrai/resume-tailor"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-gray-300 transition-colors"
            >
              {/* GitHub icon */}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              GitHub
            </a>

            <span className="text-white/15">·</span>

            <span className="text-gray-600 text-xs">
              Free · No login required
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}