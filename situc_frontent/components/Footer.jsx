import React from 'react';
import { FaFacebookF, FaTwitter, FaInstagram } from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer bg-[#90DEFF] text-[#171717]">
      <div className="max-w-2xl mx-auto text-center py-8 px-10">
        <img src="/logo.png" alt="SITUC logo" className="w-24 h-24 mx-auto mb-6" />

        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight uppercase text-[#171717]">
          SOCIALIST <span className="text-[#DC143C]">INDEPENDENT TRADE UNION</span> CONFEDERATION(SITUC)
        </h1>

        <p className="mt-3 text-lg md:text-xl text-[#171717]">समाजबादी स्वतन्त्र ट्रेड युनियन महासंघ, नेपाल (केन्द्रीय समिति)</p>
        <p className="mt-4 text-base md:text-lg font-medium text-[#171717]">जय श्रमिक</p>

        <div className="mt-6 text-sm md:text-base text-[#171717] space-y-2">
          <div>9851077474, 9851147425, 9841296178, www.situcnepal.org.np</div>
          <div>info@situcnepal.org</div>
        </div>

        <div className="ml-auto flex items-center gap-10 mt-6 justify-center">
          <a href="https://www.facebook.com/profile.php?id=61579415715834" className="hover:text-[#DC143C] transition-colors">
            <FaFacebookF size={18} />
          </a>
          <a href="https://www.facebook.com/profile.php?id=61579415715834" className="hover:text-[#DC143C] transition-colors">
            <FaTwitter size={18} />
          </a>
          <a href="https://www.facebook.com/profile.php?id=61579415715834" className="hover:text-[#DC143C] transition-colors">
            <FaInstagram size={18} />
          </a>
        </div>
      </div>

      <div className="site-footer-bottom bg-[#90DEFF] text-[#171717] text-sm py-3">
        <div className="max-w-5xl mx-auto text-center px-4">
          © Socialist Independent Trade Union Confederation(SITUC). © {currentYear} All rights reserved | Powered by{' '}
          <a href="https://www.aandacenter.com.np/" className="text-[#DC143C] font-semibold">A and A Digital Solutions</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;