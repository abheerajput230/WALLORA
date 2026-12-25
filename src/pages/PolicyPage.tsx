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
  faqs: {
    title: 'Frequently Asked Questions',
    subtitle: 'Framing, Sizing & Hanging Guide',
    updated: 'WALLORA Concierge',
    sections: [
      {
        heading: 'Are glazing fronts glass or shatterproof acrylic?',
        body: 'All frames ship with optical-grade, UV-filtered shatterproof 2mm acrylic glass for gallery clarity and transit safety.',
      },
      {
        heading: 'Do Gallery Wall Collage sets include hanging templates?',
        body: 'Yes. Every multi-frame gallery wall collection includes a 1:1 kraft spacing guide, spirit alignment marks, and pre-installed hanging hooks.',
      },
      {
        heading: 'Can I order a completely custom frame dimension?',
        body: 'Yes. Use our Custom Frames studio to specify exact width and height in centimetres or inches, select your finish and border style, and preview your artwork before adding to bag.',
      },
    ],
  },
  'track-order': {
    title: 'Track Your Order',
    subtitle: 'Dispatch Status & Pan-India Courier Updates',
    updated: 'Customer Concierge',
    sections: [
      {
        heading: 'Order Confirmation & Production Window',
        body: 'Standard A3, A4, and A5 frames ship within 2–3 business days. Made-to-measure Custom Frames and Wall Collage sets dispatch within 3–5 business days from our Jaipur atelier.',
      },
      {
        heading: 'Instant WhatsApp & Email Tracking',
        body: 'As soon as your parcel is handed over to our courier partner, you receive your live tracking link via WhatsApp (+91 82782 24150) and email. Need an immediate update? Share your Order ID on WhatsApp or care@wallora.in.',
      },
    ],
  },
};

const PolicyPage = ({ forcedType }: { forcedType?: string }) => {
  const { type } = useParams<{ type: string }>();
  const resolved = forcedType || type;
  const policy = (resolved && POLICIES[resolved]) || POLICIES.shipping;

  return (
    <div className="bg-[#F5F3EF] text-[#171717] py-16 lg:py-24 min-h-[75vh]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#777777] hover:text-[#171717] mb-8"
        >
          <ArrowLeft size={14} /> Back to Home
        </Link>

        <div className="border border-[#E9E5DF] bg-white p-8 sm:p-14 space-y-8 rounded-[2px]">
          <div className="pb-6 border-b border-[#E9E5DF]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#B69A78] font-medium mb-2">
              {policy.subtitle}
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-2">{policy.title}</h1>
            <p className="text-xs text-[#777777]">{policy.updated}</p>
          </div>

          <div className="space-y-6">
            {policy.sections.map((section) => (
              <div key={section.heading} className="space-y-2">
                <h2 className="text-lg font-medium text-[#171717]">
                  {section.heading}
                </h2>
                <p className="text-sm text-[#777777] font-light leading-relaxed">{section.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyPage;
