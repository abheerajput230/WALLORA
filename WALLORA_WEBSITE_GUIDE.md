# WALLORA — Complete Website Features, Pages, Pricing & Policy Reference

**Brand:** WALLORA  
**Tagline:** *Turn Your Walls Into Art.*  
**WhatsApp / Phone:** `+91 82782 24150`  
**Email Concierge:** `care@wallora.in`  
**Instagram:** [@bywallora](https://www.instagram.com/bywallora?utm_source=qr&srtk=ZGY2enZ0NXRnOXhz)

---

## 1. Visual Identity & Design System
- **Color Palette:** Warm Ivory (`#F5F3EF`), Crisp White (`#FFFFFF`), Primary Obsidian (`#171717`), Secondary Text (`#777777`), Soft Accent Gold (`#B69A78`), Border Ivory (`#E9E5DF`), Dark Charcoal (`#151515`).
- **Aesthetic:** Ultra-minimalist editorial home decor store focused on framed art photography, consistent proportions, and distraction-free browsing across desktop, tablet, and mobile.

---

## 2. Navigation & Header (`src/components/Navbar.tsx`)

### Desktop & Mobile Top Navigation
| Menu Item | Route | Behaviour |
|---|---|---|
| **Home** | `/` | Direct link to Homepage |
| **Category** | `/products` | Direct link to Framed Category Cards page (no dropdown) |
| **Wall Combos** | `/gallery-walls` | Dropdown: `Make Your Wall` (`/make-your-wall`), `Gallery Wall` (`/gallery-walls`), `Multi-Frame Sets` (`/shop/multi-frame-sets`), `Mini Collections` (`/gallery-walls`) |
| **Gifts** | `/gifts` | Direct link to Personalized Occasion Cards (no dropdown) |
| **Custom** | `/custom-frames` | Dropdown: `Custom Size` (`/custom-frames`), `Upload Your Photo` (`/custom-frame`) |
| **About** | `/about` | Dropdown: `Our Story` (`/about`), `Wall Stories & Rewards` (`/wall-stories`), `Contact` (`/contact`) |

- **Header Actions:** Search icon (expands search bar submitting to `/products?search=...`) and Shopping Bag icon with live item count badge.
- **Scroll Behavior:** Every route change automatically scrolls to top (`ScrollToTop` in `App.tsx`).

---

## 3. Homepage (`/` — `src/pages/Index.tsx` & `src/components/Hero.tsx`)
1. **Hero Section (`Hero.tsx`)**:
   - Headline: *"Your Walls. Your Story."* with *"Turn Your Walls Into Art"* eyebrow.
   - CTAs: **Explore Gift Frames** (`/gifts`) and **All A4 Frames** (`/products`).
   - Quick spec highlight: `Single from ₹159 • Sets from ₹280 • Personalised from ₹249` • `300 GSM Archival Poster & Clear Glass Included • Gallery Wall Sets from ₹1,449`.
   - Interactive right showcase displaying 1 framed template from each of 6 gift occasions (`Birthday`, `Anniversary`, `Couple`, `Papa & Father`, `Family`, `Baby`) with quick view links.
   - On mobile viewports (`< lg`), copy/CTAs render cleanly above/in-order for readability.
2. **Explore WALLORA** (4 Editorial Cards):
   - **Single Frames** → `/products`
   - **Wall Combos** → `/gallery-walls`
   - **Gift Studio** → `/gifts`
   - **Custom Frames** → `/custom-frames`
3. **One Wall Combos Promotion**: Split visual banner highlighting ready-made gallery wall collections (`/gallery-walls`).
4. **Why WALLORA**: 3 core pillars (*Premium Quality*, *Safe Packaging*, *Custom Designs*).
5. **Follow `@WALLORA`**: 5-tile square visual showcase linking to Instagram.
6. **Footer (`Footer.tsx`)**: Dark `#151515` footer with links to Shop, Wall Combos, Gifts, Custom, Price List, Wall Stories, About, Contact, Shipping, Returns, Privacy, Terms, and Instagram.

---

## 4. Framed Art Catalog (`/products`, `/product/:id`, `/shop`)

### A. Category Drill-Down (`/products` — `src/pages/Products.tsx`)
- Opening `/products` displays visual **Category Cards** derived from licensed folders in `src/assets/` (`Gods`, `raw_posters/`, plus `Typography Art`, `Aesthetic Prints`, `Minimalist Collection`).
- Each Category Card previews a realistic black frame (`9 × 13"`), total frame count, and pricing (**From ₹159**, `9×13 ₹220 • Clear Glass`).
- Clicking any Category Card displays **only** the framed designs in that category, with a **All Categories** back bar at the top.
- **Categories Supported:** `Gods & Devotional`, `Typography Art`, `Aesthetic Prints`, `Minimalist Collection`, `Bikes & Superbikes`, `Movies & Cinema`, `Sports & Legends`, `Gym & Motivational`, `Gaming & Cyberpunk`, `Music & Pop Culture`, `Desi Aesthetics`, `Quotes & Typography`, `Vintage & Retro`, `Aesthetic & Minimalist`. *(Unlicensed third-party Marvel, DC, anime, and branded car posters are excluded from the storefront catalog.)*
- **Automatic Asset Filename Sanitizer (`vite.config.ts`)**: `walloraAssetSanitizerPlugin` automatically strips `#`, `?`, `%` from filenames inside `src/assets/` during server start, file drops, and production builds so social/Pinterest downloads never cause Vite import errors.

### B. Product Detail Page (`/product/:id` — `src/pages/ProductDetail.tsx`)
- **Available Frame Sizes (`PRODUCT_DETAIL_SIZES`)**:
  - `6 × 8" Frame` — Poster: `5 × 7 in (300 GSM)`
  - `7 × 9" Frame` — Poster: `6 × 8 in (300 GSM)`
  - `9 × 11" Frame` — Poster: `8 × 10 in (300 GSM)`
  - `9 × 13" Frame` — Poster: `A4 • 8 × 12 in (300 GSM)`
  - `13 × 19" Frame` — Poster: `A3 • 12 × 18 in (300 GSM)`
- **Live Size-Proportional Frame Preview**: Changing size dynamically scales the framed artwork stage across all 5 proportions.
- **Framing & Set Options**:
  - **Single Frame (`1 pc`):** Starts at **₹159** (`6×8"`), **₹220** (`9×13"`), **₹749** (`13×19"`) with **300 GSM poster + Clear Glass included**.
  - **Same-Size Sets (`3 to 6 Frames`):** Start from **₹280** (`6×8" Set of 3`, `0.75″` Clear Glass).
  - **Finishes**: `Matte Black`, `Studio White`.
  - **Border Moulding Width**: `0.75 inch Border` or `1 inch Border`.
  - **Front Sheet**: **Clear Glass Only** (Acrylic option removed across storefront).
- **Order Actions**: Instant WhatsApp Enquiry, Add to Cart, Buy Now Online (guarded by ₹159 minimum order rule).

---

## 5. WALLORA Gift Studio (`/gifts`, `/gifts/category/:slug`, `/gift/:slug`)
- **Landing Page (`/gifts` — `GiftStudioPage.tsx`)**: Displays compact Occasion Category Cards (`Birthday Gifts`, `Anniversary Gifts`, `Couple Gifts`, `Papa & Father Gifts`, `Family Collage Gifts`, `Friendship Gifts`, `Baby Welcome Gifts`) — hiding any occasion with 0 designs (`6×8" to 13×19" Personalised • From ₹249`).
- **Inside an Occasion (`/gifts/category/:slug`)**: Displays sleek single header with `← All Occasions`, occasion switcher pills, and only the gift cards inside that occasion.
- **Gift Detail & Personalization (`/gift/:slug` — `GiftDetailPage.tsx`)**:
  - **Personalised Single Pricing (`0.75″` / `1″` Clear Glass + 300 GSM poster included)**:
    - `6×8"`: **₹249** / **₹269**
    - `7×9"`: **₹279** / **₹299**
    - `9×11"`: **₹319** / **₹339**
    - `9×13"`: **₹349** / **₹389**
    - `13×19"`: **₹899** / **₹1,149**
  - **Clear Glass** front sheet included.
  - Template-specific personalization fields (dynamically enabled per design: Recipient Name, Couple Names, Birthday/Anniversary Date, Short Headline/Wish, Custom Dedication Message, Customer Photo Upload max 10MB).
  - Stores full personalization details inside the cart item and WhatsApp order message.

---

## 6. Wall Combos, Gallery Walls & Official Price List
- **Gallery Wall Collections (`/gallery-walls`, `/gallery-walls/:slug`)**:
  - 12 curated gallery wall layouts (Classic Trio, Modern Grid, Square Cluster, Balanced Five, L-Shape Layout, Vertical Cascade, Staircase Flow, Center Statement, Horizontal Flow, Symmetric Grid, Creative Five, Wide Statement).
  - Live finish preview (`Matte Black`, `Dark Chocolate Walnut`, `Warm Oak`, `Champagne Gold`), frame count filter, and dimensions overlay.
  - **Authoritative WALLORA Frame Dimensions (`WALLORA_FRAME_SPECS`)**:
    - **Large (Tall):** Outer `23 × 33.5 cm` | Inner `19 × 29.2 cm`
    - **Medium:** Outer `23.4 × 28.4 cm` | Inner `18.2–18.4 × 24 cm`
    - **Baby:** Outer `18 × 23.8 cm` | Inner `14.4 × 19.4 cm`
    - **Small:** Outer `15.9 × 20.8 cm` | Inner `12.6 × 16.5 cm`
  - Also hosts **Dynamic Collections** (`Mini Frame Collection`, `God Frame Wall Collection`, `Gallery Wall Collections`, `Custom Quantity Combos`) and **3-Layer Triptych Frames**.
- **Official Website Price List (`/price-list` — `PriceListPage.tsx` & `websitePriceList.ts`)**:
  - Interactive Quick Package Builder covering sizes `6×8"`, `7×9"`, `9×11"`, `9×13"`, `13×19"` across **Sets of 3, 4, 5, and 6 Frames** plus **Personalised Single** (`Clear Glass + 300 GSM Poster Included`). Normal singles, Set of 10, and `19×25"` have been removed.

---

## 7. Interactive "Make Your Wall" Studio (`/make-your-wall` — `MakeYourWallPage.tsx`)
A full interactive Wall Design Studio + Live Pricing + Export + Enquiry builder:
- **Default Background:** Clean **Pure White Wall (`#FFFFFF`)** behind frames so light/dark frames stand out cleanly.
- **Wall Background Customizer:**
  - **16 Curated Wall Paint Colors** (`Pure White`, `Warm Ivory`, `Soft Cream`, `Linen Beige`, `Warm Taupe`, `Blush Plaster`, `Terracotta`, `Warm Mustard`, `Sage Mist`, `Olive Plaster`, `Forest Green`, `Powder Blue`, `Steel Slate`, `Deep Navy`, `Ash Grey`, `Gallery Charcoal`) + **Custom Color Picker (`<input type="color">`)** for any color.
  - **Room & Wall Images:** Reset to `White Wall`, preloaded room interior mockups, or **Upload Room** photo with Zoom (`100%–160%`) and Pan X/Y controls.
- **16 Auto Wall Layout Templates (Popup Modal)**:
  - Compact panel + **"Choose from 16 Wall Layouts"** modal with live miniature blueprint previews showing exact slot ratios and positions (`Classic Trio`, `Grand Triptych`, `Modern 2×2 Quad`, `Hero Quartet`, `Balanced Five`, `Staircase Cascade`, `Symmetric 2×3`, `Gallery Six Mix`, `7-Frame Feature`, `L-Shape Flow`, `Architectural 2×4`, `Grand Showcase Ten`, `Power Duo`, `Linear Four`, `Memory Grid 3×3`, `Centre Cross`).
- **Canvas Controls & Selection Highlight**:
  - Drag & drop, proportional scale (`75%–135%`), rotation (`-45°` to `+45°`), bring forward/send backward layering, align/distribute, snap grid toggle, undo/redo, duplicate, delete.
  - Selected frame is highlighted with a blue studio outline, 4 corner handles, a floating `Selected • Frame #X` badge, and quick `Frame #1..#N` selector pills in the right Frame Inspector.
  - Upload customer photos per frame or browse the built-in WALLORA Art Library modal.
- **Studio Pricing (`makeYourWallStore.ts`)**:
  - Minimum 3 frames per wall design, calculated directly from the official **Set of 3–6** Clear Glass `0.75″` Website Price List (`300 GSM poster + Clear Glass` included) with no artificial 15% discount or free-delivery claims.
- **Export, Save & Enquiries**:
  - Export clean canvas design as high-resolution **PNG** or **JPG** (`wallCanvasExporter.ts` without editor handles).
  - Save/Resume via unique **Design ID** (`WLR-WALL-XXXX`), Add Complete Wall to Bag, WhatsApp Enquiry, or Instagram DM.

---

## 8. Custom Frames Studio (`/custom-frames` & `/custom-frame`)
- **Custom Sized Photo Frames (`/custom-frames` — `CustomFramesPage.tsx`)**:
  - Combines the **Signature Frame Configurator**, **Website Price List Table**, **Custom Dimensions Form** (`cm` or `inches`, color, material, live customer image upload preview, live price estimate, Add to Cart), and standard WALLORA dimension specs.
- **Standalone Quick Custom Frame (`/custom-frame` — `CustomFrame.tsx`)**:
  - Focused photo-on-wall visualizer allowing customers to upload personal photos and test against room wall photos.

---

## 9. Official Storefront Pricing, Cart & Delivery Rules

### A. Active Online Frame Rates (`Clear Glass + 300 GSM Poster Included`)
- **Normal Single Frames (Product Page):** Start from **₹159** (`6×8"`, `0.75″` Clear Glass). Full `0.75″` & `1″` table in `src/data/websitePriceList.ts`.
- **Same-Size Sets (`3 to 6 Frames`, Make Your Wall):** Start from **₹280** (`6×8" Set of 3`, `0.75″` Clear Glass).
- **Personalised Single Frames (`Gift Studio`):** Start from **₹249** (`6×8"`, `0.75″` Clear Glass).
- **Gallery Wall Sets (12 layouts):** `₹1,449` (Square Cluster) to `₹2,999` (Wide Statement).

### B. Order Restrictions (`MINIMUM_ORDER_AMOUNT = ₹159`)
- **Standalone Unframed Rolled Posters Blocked:** Single ₹20/₹30 unframed rolled posters are blocked from standalone checkout.
- **Minimum Order Value — ₹159:** Enforced across `ProductDetail.tsx`, `CartContext.tsx`, `CartSidebar.tsx`, and `Checkout.tsx` (matching the lowest Single Clear Glass price of ₹159).

### C. Delivery & Shipping Policy (`Checkout.tsx` & `products.ts`)
- **Temporary Delivery Rates (Until Courier Rate Is Confirmed):**
  - **Single, up to 9×13":** **₹80** (Haryana) / **₹120** (Other States)
  - **Single 13×19":** **₹200** (Haryana) / **₹280** (Other States)
  - **Sets:** **₹150** (Haryana) / **₹250** (Other States)
  - **Large `13×19"` Sets:** Billed by estimated parcel weight above 2 kg (`estimateCartWeightKg` / `calculateCartDeliveryFee` in `src/data/products.ts`).
- Shipping fee updates dynamically in the Checkout Order Summary, recorded order total, and WhatsApp order breakdown.

---

## 10. WALLORA WALL STORIES – Photo Review Rewards (`/wall-stories`)
- Customers with completed Order IDs upload a real photo of their mounted WALLORA frames + star rating + room style (`wallStoriesStore.ts`).
- Admin reviews and approves submissions in the Admin Studio to issue a single-use reward coupon for the customer's next purchase:
  - Order **Below ₹1,000** → **10% OFF**
  - Order **₹1,000 – ₹1,999** → **7% OFF**
  - Order **₹2,000 and above** → **5% OFF**
- One reward per order; expiry (`defaultExpiryDays: 45`) and optional cap configurable by admin.

---

## 11. Policies, Support & Info Pages
| Page | Route | Key Details (`PolicyPage.tsx`, `About.tsx`, `Contact.tsx`) |
|---|---|---|
| **Shipping & Delivery** | `/policy/shipping` | Dispatch within 2–3 business days (standard) / 3–5 business days (custom & gallery sets). Temporary courier rates: Single ≤9×13" **₹80 / ₹120**, Single 13×19" **₹200 / ₹280**, Sets **₹150 / ₹250** (Haryana / Other States), plus weight-based billing for large `13×19"` sets. |
| **Return & Refund Policy** | `/policy/returns` | **48-hour Damage/Mismatch Guarantee:** Report transit damage or wrong size/finish within 48h with unboxing photos via `care@wallora.in` or WhatsApp `+91 82782 24150` for free replacement or full refund. **Standard Returns:** Unused standard frames in original packaging returnable within **7 days** (return courier fee applies unless defective). **Non-Returnable:** Custom-sized & personalized/uploaded photo frames are non-returnable except for transit damage or manufacturing defects. |
| **Privacy Policy** | `/policy/privacy` | Collects only order/contact details; customer photographs uploaded for personalised frames or custom prints are **saved securely to fulfil your orders** and are never shared or sold to third parties. |
| **Terms & Conditions** | `/policy/terms` | Subtle wood grain variations, authoritative dimensions, INR pricing subject to stock/milling confirmation, WALLORA IP. |
| **FAQs** | `/faq` | Optical-grade Clear Glass fronts with 300 GSM posters included, 1:1 kraft gallery wall hanging templates, custom sizing walkthrough. |
| **Track Order** | `/track-order` | Dispatch windows and live courier tracking link via WhatsApp (`+91 82782 24150`) & email (`care@wallora.in`). |
| **About Us** | `/about` | Brand craftsmanship pillars (Architectural Joinery, Matting, Proportions, Impact-Tested Delivery) & frame size specs. |
| **Contact Us** | `/contact` | Email (`care@wallora.in`), Phone/WhatsApp (`+91 82782 24150`), Hours (`Mon–Sat, 10 AM – 7 PM IST`), Inquiry form, Instagram (`@bywallora`). |

---

## 12. Private Owner / Admin Portals (`src/utils/adminSecurity.ts`)
Hidden from public navigation and accessible only via direct private routes:
- **`/wallora-owner-studio` (`PricingStudioPage.tsx`)**: Full e-commerce admin suite with **9 modules**:
  1. **Dashboard Overview** (saved SKUs, profit metrics, online/offline insights)
  2. **Product Calculator** (raw frame, MDF, acrylic/glass, poster, online/offline packing, shipping, fees, RTO reserve, margin)
  3. **Price Master** (filter/sort/duplicate/delete/CSV export stored in `localStorage`)
  4. **Combo Builder** (`₹699`, `₹1199`, `₹1599`, `₹1899` dynamic budget packages, remaining budget auto-suggestions, profit protection warnings)
  5. **Collections Manager** (Mini 3-piece sets, God Wall sets, Gallery Wall sets, Custom Quantity Combos, drag-and-drop editor, publish toggles)
  6. **Gift Template Manager** (Occasion categories, templates, personalized field toggles, gift packaging)
  7. **Make Your Wall Admin** (frame colors, surcharges, room backgrounds, layout presets)
  8. **Wall Stories Admin** (moderate customer photo reviews, approve & issue coupons)
  9. **Global Settings** (default margins, commissions, rounding, security email/passcode)
- **`/wallora-owner-rates` (`AdminRatesPage.tsx` & `SignatureFrameAndAdminSection.tsx`)**: Private Online, Offline & 10+ Bulk rate editor + quick customer quote calculator across `13×19"`, `9×13"`, `9×11"`, `7×9"`, `6×8"`, `0.75"`/`1"` borders, Glass/Acrylic, With/Without Poster.
- **Admin Security (`server/adminBackend.ts` & `/api/admin/*`)**: Backend passcode verification via `/api/admin/login` (Vercel serverless endpoints `api/admin/*` + Vite dev middleware), HMAC bearer session tokens, **5 failed attempts → 5-minute server lockout**, **15-minute idle auto-lock**, and server-side storage for offline/bulk rates and internal factory costs (`GET /api/admin/data`).

---

## 13. Additional Customer Pages & Modules (`src/App.tsx`)
| Feature | Route | What It Does |
|---|---|---|
| **Shop & Multi-Frame Sets** | `/shop`, `/shop/:categorySlug` | Filterable A4 framed catalog + Clear Glass / `0.75"` / `1"` border selector; mounts `CustomFrameSection` on `/shop/custom-frames`. |
| **Catalog Frame Product Detail** | `/frame/:id` | Dedicated detail page for catalog frames (`FRAME_CATALOG`) with `product`/`lifestyle`/`closeup`/`dimensions` angle tabs, 5 finishes, profile styles, wishlist toggle, and expandable specification accordions. |
| **Dynamic Collection Detail** | `/collection/:slug` | Opens admin-created `Mini Frame Collection`, `God Frame Wall Collection`, `Gallery Wall Collection`, or `Custom Quantity Combo` with Layout vs Room Mockup toggle, slot breakdown, and bundle checkout. |
| **Poster Wall & Layout Architect** | `/poster-wall` | Curated multi-poster wall setups (`PosterWall.tsx`), interactive `InteractiveCustomPosterWall`, and `WallLayoutArchitect`. |
| **3D Gallery Room Studio** | `/gallery-studio` | Live interior wall visualizer (`GalleryWallStudio.tsx`) for multi-frame spacing & finish simulation. |
| **All Posters Index** | `/all-posters` | Full visual poster wall explorer (`AllPosters.tsx`). |
| **Customer Account** | `/account` | Customer sign-in & registration UI (`AuthContext`), saved member dashboard showing Cart & Wishlist counters and sign-out. |
| **Saved Wishlist** | `/wishlist` | View, compare, remove, or clear saved frames & gallery wall sets (`WishlistContext`). |
| **Online & WhatsApp Checkout** | `/checkout` | Address + State/PIN form with Haryana FREE vs ₹120 delivery calculation, Cart summary, ₹349 minimum order guard, instant WhatsApp confirmation or COD order recording (Order ID generated for Wall Stories rewards). |

---

## 14. Complete Official Website Price List Reference (`src/data/websitePriceList.ts`)
*All prices include 300 GSM archival poster & Clear Glass front:*

### Normal & Personalised Single Frames
| Size | Normal 0.75″ | Normal 1″ | Personalised 0.75″ | Personalised 1″ |
|---|---|---|---|---|
| **6×8″** | **₹159** | **₹179** | **₹249** | **₹269** |
| **7×9″** | **₹170** | **₹190** | **₹279** | **₹299** |
| **9×11″** | **₹199** | **₹219** | **₹319** | **₹339** |
| **9×13″** | **₹220** | **₹240** | **₹349** | **₹389** |
| **13×19″** | **₹749** | **₹799** | **₹899** | **₹1,149** |

### Same-Size Frame Sets (`0.75″` Glass — Make Your Wall)
| Frame Size | Set of 3 | Set of 4 | Set of 5 | Set of 6 |
|---|---|---|---|---|
| **6×8″** | **₹280** | **₹340** | **₹400** | **₹440** |
| **7×9″** | **₹289** | **₹340** | **₹400** | **₹450** |
| **9×11″** | **₹400** | **₹490** | **₹550** | **₹640** |
| **9×13″** | **₹440** | **₹500** | **₹600** | **₹720** |
| **13×19″** | **₹2,049** | **₹2,699** | **₹3,249** | **₹3,849** |

### Same-Size Frame Sets (`1″` Glass)
| Frame Size | Set of 3 | Set of 4 | Set of 5 | Set of 6 |
|---|---|---|---|---|
| **6×8″** | **₹340** | **₹420** | **₹500** | **₹560** |
| **7×9″** | **₹349** | **₹420** | **₹500** | **₹570** |
| **9×11″** | **₹460** | **₹570** | **₹650** | **₹760** |
| **9×13″** | **₹500** | **₹580** | **₹700** | **₹840** |
| **13×19″** | **₹2,799** | **₹3,699** | **₹4,499** | **₹5,349** |

