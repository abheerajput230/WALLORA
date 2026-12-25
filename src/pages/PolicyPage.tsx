import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface PolicyContent {
  title: string;
  subtitle: string;
  updated: string;
  sections: { heading: string; body: string }[];
}

const POLICIES: Record<string, PolicyContent> = {
  shipping: {
    title: 'Shipping & Delivery Policy',
    subtitle: 'Handcrafted Packaging & Pan-India Dispatch',
    updated: 'Effective 2026',
    sections: [
      {
        heading: 'Dispatch Timelines',
        body: 'Standard individual A5, A4, and A3 frames dispatch within 2–3 business days from our Jaipur atelier. Custom-sized frames and complete Gallery Wall Collage Sets require 3–5 business days for precision joinery, glazing inspection, and protective packaging.',
      },
      {
        heading: 'Protective Packaging',
        body: 'Every frame is wrapped with high-density corner guards, moisture-resistant film, and corrugated honeycomb layers to ensure damage-free transit across India.',
      },
      {
        heading: 'Shipping Charges & Complimentary Delivery',
        body: 'Orders of ₹999 and above qualify for complimentary tracked delivery across serviceable Indian pin codes. Orders below ₹999 carry a flat ₹79 protective courier fee.',
      },
    ],
  },
  returns: {
    title: 'Return & Refund Policy',
    subtitle: 'Transit Protection & Replacement Guarantee',
    updated: 'Effective 2026',
    sections: [
      {
        heading: 'Damaged or Incorrect Delivery',
        body: 'If your WALLORA frame arrives damaged in transit or differs from your selected size or finish, notify us within 48 hours of delivery with unboxing photos via care@wallora.in or WhatsApp (+91 82782 24150) for a free replacement or full refund.',
      },
      {
        heading: 'Standard Frame Returns',
        body: 'Unused standard A3, A4, and A5 frames in original packaging may be returned within 7 days of delivery. Return courier charges apply unless the item was defective.',
      },
      {
        heading: 'Custom-Sized & Printed Photo Frames',
        body: 'Made-to-measure custom dimensions and custom photo uploads are crafted specifically to your specifications and are non-returnable except in the case of transit damage or manufacturing defects.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How WALLORA Protects Customer Data & Uploaded Photos',
    updated: 'Effective 2026',
    sections: [
      {
        heading: 'Information We Collect',
        body: 'We collect only the contact, shipping, and preference details required to fulfil frame orders, custom framing requests, and customer inquiries.',
      },
      {
        heading: 'Uploaded Preview Photographs',
        body: 'Images uploaded in the WALLORA Custom Frame preview tool remain in your browser session for live framing visualisation and are never shared with third parties.',
      },
      {
        heading: 'Data Security & Contact',
        body: 'For any privacy or account deletion requests, email care@wallora.in.',
      },
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Storefront Guidelines & Framing Specifications',
    updated: 'Effective 2026',
    sections: [
      {
        heading: 'Product Specifications & Finish Variations',
        body: 'Natural teak and wood mouldings carry subtle grain variations that make each piece unique. Dimensions listed follow our authoritative outer and inner frame specifications.',
      },
      {
        heading: 'Pricing & Order Confirmation',
        body: 'All listed prices are in Indian Rupees (INR). Orders placed via our checkout or WhatsApp concierge are confirmed once stock or custom milling allocation is verified.',
      },
      {
        heading: 'Intellectual Property',
        body: 'All WALLORA brand marks, gallery wall layout blueprints, and storefront photography belong to WALLORA Studio.',
      },
    ],
  },
};

const PolicyPage = () => {
  const { type } = useParams<{ type: string }>();
  const policy = (type && POLICIES[type]) || POLICIES.shipping;

  return (
    <div className="bg-[#FAF7F2] text-[#2A1810] py-14 lg:py-20">
      <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#7A6356] hover:text-[#2A1810] mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>

        <div className="border border-[#E5DCCD] bg-white p-7 sm:p-12 space-y-8">
          <div className="pb-6 border-b border-[#E5DCCD]">
            <p className="text-xs uppercase tracking-[0.22em] text-[#A87B34] font-semibold mb-2">
              {policy.subtitle}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium mb-2">{policy.title}</h1>
            <p className="text-xs text-[#7A6356]">{policy.updated}</p>
          </div>

          <div className="space-y-6">
            {policy.sections.map((section) => (
              <div key={section.heading} className="space-y-2">
                <h2 className="font-display text-xl font-medium text-[#2A1810]">
                  {section.heading}
                </h2>
                <p className="text-sm text-[#5C4438] leading-relaxed">{section.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyPage;
