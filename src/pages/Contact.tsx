import { useState } from 'react';
import { Mail, Phone, MapPin, Instagram, MessageCircle, CheckCircle2, Clock } from 'lucide-react';
import { STORE_WHATSAPP_NUMBER } from '@/data/products';

const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Custom Framing Consultation');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const whatsappText = encodeURIComponent(
    `Hello WALLORA Studio! I would like assistance with: ${subject}${
      message ? `\n\nDetails: ${message}` : ''
    }`
  );
  const whatsappUrl = `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${whatsappText}`;

  return (
    <div className="bg-[#FAF7F2] text-[#2A1810]">
      <section className="border-b border-[#E5DCCD] bg-[#F3EDE3] py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          <p className="text-xs uppercase tracking-[0.22em] text-[#A87B34] font-semibold mb-3">
            Concierge & Studio Support
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium mb-4">
            Get in Touch With WALLORA
          </h1>
          <p className="text-[#5C4438] text-base sm:text-lg max-w-2xl leading-relaxed">
            Questions about custom wall proportions, gallery wall sizing, trade & interior designer
            orders, or an existing shipment? Our framing specialists are here to help.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 py-14 lg:py-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Studio Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#E5DCCD] bg-white p-7 space-y-6">
              <h2 className="font-display text-2xl font-medium">Studio Channels</h2>

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 border border-[#E5DCCD] bg-[#F3EDE3] flex items-center justify-center text-[#A87B34] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium text-[#2A1810]">Email Concierge</p>
                    <a
                      href="mailto:care@wallora.in"
                      className="text-[#5C4438] hover:text-[#A87B34] transition-colors"
                    >
                      care@wallora.in
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 border border-[#E5DCCD] bg-[#F3EDE3] flex items-center justify-center text-[#A87B34] shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium text-[#2A1810]">Phone & WhatsApp</p>
                    <a
                      href={`tel:+${STORE_WHATSAPP_NUMBER}`}
                      className="text-[#5C4438] hover:text-[#A87B34] transition-colors"
                    >
                      +91 82782 24150
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 border border-[#E5DCCD] bg-[#F3EDE3] flex items-center justify-center text-[#A87B34] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium text-[#2A1810]">WALLORA Framing Atelier</p>
                    <p className="text-[#5C4438]">
                      C-Scheme Design District, Jaipur, Rajasthan 302001, India
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 border border-[#E5DCCD] bg-[#F3EDE3] flex items-center justify-center text-[#A87B34] shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-medium text-[#2A1810]">Studio Hours</p>
                    <p className="text-[#5C4438]">Monday – Saturday, 10:00 AM – 7:00 PM IST</p>
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E5DCCD] flex flex-wrap gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#2A1810] text-[#FAF7F2] px-4 py-2.5 text-xs font-medium uppercase tracking-wider hover:bg-[#3D2518] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
                </a>
                <a
                  href="https://www.instagram.com/bywallora?utm_source=qr&srtk=ZGY2enZ0NXRnOXhz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 border border-[#E5DCCD] text-[#2A1810] px-4 py-2.5 text-xs font-medium uppercase tracking-wider hover:border-[#2A1810] transition-colors"
                >
                  <Instagram className="w-4 h-4" /> @bywallora
                </a>
              </div>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="border border-[#E5DCCD] bg-white p-7 sm:p-9">
              {submitted ? (
                <div className="py-10 text-center space-y-4">
                  <div className="w-12 h-12 mx-auto border border-[#C69749] bg-[#F3EDE3] flex items-center justify-center text-[#A87B34]">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h2 className="font-display text-3xl font-medium">Message Received</h2>
                  <p className="text-sm text-[#5C4438] max-w-md mx-auto leading-relaxed">
                    Thank you, {name}. Our framing concierge has received your inquiry regarding{' '}
                    <span className="font-medium text-[#2A1810]">{subject}</span> and will respond
                    at <span className="font-medium text-[#2A1810]">{email}</span> within one
                    business day.
                  </p>
                  <div className="pt-3 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setMessage('');
                      }}
                      className="border border-[#2A1810] text-[#2A1810] px-5 py-2.5 text-xs uppercase tracking-wider font-medium hover:bg-[#2A1810] hover:text-[#FAF7F2] transition-colors"
                    >
                      Send Another Inquiry
                    </button>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#2A1810] text-[#FAF7F2] px-5 py-2.5 text-xs uppercase tracking-wider font-medium hover:bg-[#3D2518] transition-colors"
                    >
                      Continue via WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-medium mb-1">
                      Send a Studio Inquiry
                    </h2>
                    <p className="text-sm text-[#7A6356]">
                      Share your wall dimensions or collection questions for bespoke advice.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#5C4438] font-medium mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Mehta"
                        className="w-full border border-[#E5DCCD] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2A1810] focus:outline-none focus:border-[#2A1810]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-[#5C4438] font-medium mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full border border-[#E5DCCD] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2A1810] focus:outline-none focus:border-[#2A1810]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#5C4438] font-medium mb-1.5">
                      Inquiry Topic
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full border border-[#E5DCCD] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2A1810] focus:outline-none focus:border-[#2A1810]"
                    >
                      <option value="Custom Framing Consultation">Custom Framing Consultation</option>
                      <option value="Gallery Wall Layout Sizing">Gallery Wall Layout Sizing</option>
                      <option value="Bulk & Interior Designer Order">
                        Bulk & Interior Designer Order
                      </option>
                      <option value="Order Tracking & Support">Order Tracking & Support</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#5C4438] font-medium mb-1.5">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your wall width, preferred frame colour, or collection name..."
                      className="w-full border border-[#E5DCCD] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#2A1810] focus:outline-none focus:border-[#2A1810]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto bg-[#2A1810] text-[#FAF7F2] px-7 py-3 text-sm font-medium tracking-wide hover:bg-[#3D2518] transition-colors"
                  >
                    Submit Inquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
