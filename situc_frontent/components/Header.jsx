import { FaFacebookF, FaTwitter, FaInstagram, FaPhone } from 'react-icons/fa';

export default function Header() {
  return (
    <header className="sticky top-0 left-0 w-full z-50 bg-[#DC143C] text-[#FFFFFF] shadow-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-2 md:px-8">
        <div className="min-w-0 flex-1 text-left">
          <div className="truncate text-[11px] sm:text-sm md:text-base font-medium">
            Socialist Independent Trade Union Confedration Nepal (SITUC)
          </div>
        </div>

        <div className="shrink-0 flex items-center gap-2 sm:gap-4">
          <a
            href="tel:+9779851077474"
            aria-label="Call SITUC Nepal"
            className="inline-flex items-center gap-1.5 rounded bg-[#FFEE8C] px-3 py-1.5 text-xs font-bold text-[#171717] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <FaPhone size={12} aria-hidden="true" />
            <span>Call</span>
          </a>
          <a href="https://www.facebook.com/profile.php?id=61579415715834" aria-label="Facebook" className="hover:text-[#FFEE8C] transition-colors p-1">
            <FaFacebookF size={18} />
          </a>
          <a href="https://twitter.com/SITUCNepal" aria-label="Twitter" className="hover:text-[#FFEE8C] transition-colors p-1">
            <FaTwitter size={18} />
          </a>
          <a href="https://www.instagram.com/situcnepal/" aria-label="Instagram" className="hover:text-[#FFEE8C] transition-colors p-1">
            <FaInstagram size={18} />
          </a>
        </div>
      </div>
    </header>
  );
}
