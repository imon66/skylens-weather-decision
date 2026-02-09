'use client';

import Image from 'next/image';
import {
  X,
  Coffee,
  Mail,
  Phone,
  MessageCircle,
  Heart,
  Sparkles,
  ExternalLink
} from 'lucide-react';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ContactModal({ isOpen, onClose }: ContactModalProps) {
  if (!isOpen) return null;

  const contactInfo = {
    name: 'IMON DAS',
    email: 'imondas93@gmail.com',
    phone: '+91 7278608708',
    whatsapp: '+91 7278608708',
  };

  const handleEmailClick = () => {
    window.location.href = `mailto:${contactInfo.email}?subject=Skylens Weather App - Inquiry`;
  };

  const handleWhatsAppClick = () => {
    const message = encodeURIComponent('Hi! I\'m reaching out regarding the Skylens Weather App.');
    window.open(`https://wa.me/${contactInfo.phone.replace(/[^0-9]/g, '')}?text=${message}`, '_blank');
  };

  const handleBuyMeCoffee = () => {
    // Opens WhatsApp for Buy Me a Coffee
    const message = encodeURIComponent('Hi! I\'d like to support your work on Skylens Weather App! ☕');
    window.open(`https://wa.me/${contactInfo.phone.replace(/[^0-9]/g, '')}?text=${message}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md neu-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 animate-fade-in overflow-hidden">
        {/* Background Glow - pointer-events-none to not block clicks */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#FF7A00]/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 sm:p-2.5 rounded-full neu-button hover:text-[#FF7A00] hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors z-20 text-gray-500 dark:text-gray-400"
          aria-label="Close modal"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        <div className="relative z-10">
          {/* Header */}
          <div className="text-center mb-4 sm:mb-6">
            <div className="relative inline-block mb-3 sm:mb-4">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden neu-icon p-1">
                <Image
                  src="/images/pic.jpeg"
                  alt={contactInfo.name}
                  width={96}
                  height={96}
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              {/* Online indicator */}
              <div className="absolute bottom-1 right-1 w-4 h-4 sm:w-5 sm:h-5 bg-green-500 rounded-full border-2 border-white dark:border-gray-900" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white mb-1">
              {contactInfo.name}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1">
              <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-[#FF7A00]" />
              Developer of Skylens Weather App
            </p>
          </div>

          {/* Buy Me a Coffee Button */}
          <button
            onClick={handleBuyMeCoffee}
            className="w-full mb-4 sm:mb-6 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#FF7A00] to-[#FF9A40] text-white font-bold flex items-center justify-center gap-2 sm:gap-3 hover:shadow-lg hover:shadow-[#FF7A00]/30 transition-all duration-300 hover:scale-[1.02]"
          >
            <Coffee className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-sm sm:text-base">Buy Me a Coffee</span>
            <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-white animate-pulse" />
          </button>

          {/* Contact Options */}
          <div className="space-y-2 sm:space-y-3">
            <h3 className="text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 sm:mb-3">
              Get in Touch
            </h3>

            {/* Email */}
            <button
              onClick={handleEmailClick}
              className="w-full p-3 sm:p-4 rounded-xl neu-concave flex items-center gap-3 sm:gap-4 hover:bg-[#FF7A00]/5 transition-colors group"
            >
              <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-red-500/10 group-hover:bg-red-500/20 transition-colors">
                <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-red-500" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Email</p>
                <p className="text-sm sm:text-base font-medium text-gray-700 dark:text-gray-200 truncate">
                  {contactInfo.email}
                </p>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-[#FF7A00] transition-colors" />
            </button>

            {/* WhatsApp */}
            <button
              onClick={handleWhatsAppClick}
              className="w-full p-3 sm:p-4 rounded-xl neu-concave flex items-center gap-3 sm:gap-4 hover:bg-[#FF7A00]/5 transition-colors group"
            >
              <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-500" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">WhatsApp</p>
                <p className="text-sm sm:text-base font-medium text-gray-700 dark:text-gray-200">
                  {contactInfo.whatsapp}
                </p>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-[#FF7A00] transition-colors" />
            </button>

            {/* Phone */}
            <a
              href={`tel:${contactInfo.phone}`}
              className="w-full p-3 sm:p-4 rounded-xl neu-concave flex items-center gap-3 sm:gap-4 hover:bg-[#FF7A00]/5 transition-colors group"
            >
              <div className="p-2 sm:p-2.5 rounded-lg sm:rounded-xl bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">Phone</p>
                <p className="text-sm sm:text-base font-medium text-gray-700 dark:text-gray-200">
                  {contactInfo.phone}
                </p>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-[#FF7A00] transition-colors" />
            </a>
          </div>

          {/* Enhancement Request Note */}
          <div className="mt-4 sm:mt-6 p-3 sm:p-4 rounded-xl bg-[#FF7A00]/10 border border-[#FF7A00]/20">
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 text-center">
              <span className="font-semibold text-[#FF7A00]">Need enhancements?</span>
              <br />
              Feel free to reach out via Email or WhatsApp!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
