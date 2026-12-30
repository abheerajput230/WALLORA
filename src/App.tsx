import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { AuthProvider } from "@/context/AuthContext";
import Layout from "@/components/Layout";

import Index from "@/pages/Index";
import ShopCollection from "@/pages/ShopCollection";
import GalleryWalls from "@/pages/GalleryWalls";
import GalleryWallDetail from "@/pages/GalleryWallDetail";
import FrameProductDetail from "@/pages/FrameProductDetail";
import CustomFramesPage from "@/pages/CustomFramesPage";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Account from "@/pages/Account";
import Wishlist from "@/pages/Wishlist";
import PolicyPage from "@/pages/PolicyPage";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Checkout from "@/pages/Checkout";
import CustomFrame from "@/components/CustomFrame";
import AllPosters from "@/components/AllPosters";
import GalleryStudioPage from "@/pages/GalleryStudioPage";
import PosterWall from "@/pages/PosterWall";
import CollectionDetailPage from "@/pages/CollectionDetailPage";
import GiftStudioPage from "@/pages/GiftStudioPage";
import GiftDetailPage from "@/pages/GiftDetailPage";
import MakeYourWallPage from "@/pages/MakeYourWallPage";
import WallStoriesPage from "@/pages/WallStoriesPage";
import PriceListPage from "@/pages/PriceListPage";
import SizeFrameDetailPage from "@/pages/SizeFrameDetailPage";
import NotFound from "@/pages/NotFound";
import { PRIVATE_RATES_PATH, PRIVATE_STUDIO_PATH } from "@/utils/adminSecurity";

const AdminRatesPage = lazy(() => import("@/pages/AdminRatesPage"));
const PricingStudioPage = lazy(() => import("@/pages/PricingStudioPage"));

const queryClient = new QueryClient();

const ScrollToTop = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, search]);

  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <WishlistProvider>
          <CartProvider>
            <Toaster />
            <Sonner />

            <BrowserRouter>
              <ScrollToTop />
              <Layout>
                <Routes>
                  {/* WALLORA Luxury Homepage */}
                  <Route path="/" element={<Index />} />

                  {/* Shop & Frame Collection Pages */}
                  <Route path="/shop" element={<ShopCollection />} />
                  <Route path="/shop/:categorySlug" element={<ShopCollection />} />
                  <Route path="/frame/:id" element={<FrameProductDetail />} />
                  <Route path="/size-frame/:sizeSlug" element={<SizeFrameDetailPage />} />
                  <Route path="/custom-frames" element={<CustomFramesPage />} />

                  {/* Gallery Wall Collections & Details */}
                  <Route path="/gallery-walls" element={<GalleryWalls />} />
                  <Route path="/gallery-walls/:slug" element={<GalleryWallDetail />} />

                  {/* Brand, Customer & Policy Pages */}
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/account" element={<Account />} />
                  <Route path="/wishlist" element={<Wishlist />} />
                  <Route path="/policy/:type" element={<PolicyPage />} />
                  <Route path="/faq" element={<PolicyPage forcedType="faqs" />} />
                  <Route path="/track-order" element={<PolicyPage forcedType="track-order" />} />

                  {/* Existing Poster / Studio Routes */}
                  <Route path="/products" element={<Products />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/poster-wall" element={<PosterWall />} />
                  <Route path="/gallery-studio" element={<GalleryStudioPage />} />
                  <Route path="/custom-frame" element={<CustomFrame />} />
                  <Route path="/all-posters" element={<AllPosters />} />
                  <Route
                    path={PRIVATE_RATES_PATH}
                    element={
                      <Suspense fallback={<div className="min-h-[60vh]" />}>
                        <AdminRatesPage />
                      </Suspense>
                    }
                  />
                  <Route
                    path={PRIVATE_STUDIO_PATH}
                    element={
                      <Suspense fallback={<div className="min-h-[60vh]" />}>
                        <PricingStudioPage />
                      </Suspense>
                    }
                  />
                  <Route path="/collection/:slug" element={<CollectionDetailPage />} />
                  <Route path="/gifts" element={<GiftStudioPage />} />
                  <Route path="/gifts/category/:slug" element={<GiftStudioPage />} />
                  <Route path="/gift/:slug" element={<GiftDetailPage />} />
                  <Route path="/make-your-wall" element={<MakeYourWallPage />} />
                  <Route path="/wall-stories" element={<WallStoriesPage />} />
                  <Route path="/price-list" element={<PriceListPage />} />

                  {/* 404 */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </CartProvider>
        </WishlistProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
