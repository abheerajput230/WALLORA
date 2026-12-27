import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Heart, ShoppingBag, LogOut, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';

const Account = () => {
  const { user, login, register, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const { totalItems: cartCount, setIsOpen: setCartOpen } = useCart();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'login') {
      const res = login(email, password);
      if (!res.ok) setError(res.error || 'Unable to sign in.');
    } else {
      const res = register(name, email, phone, password);
      if (!res.ok) setError(res.error || 'Unable to create account.');
    }
  };

  if (user) {
    return (
      <div className="bg-[#FFFFFF] text-[#171717] py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          <div className="border border-[#E9E5DF] bg-white p-7 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E9E5DF]">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 border border-[#171717] bg-[#F5F3EF] flex items-center justify-center text-[#171717]">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#171717] font-semibold">
                    WALLORA Member
                  </p>
                  <h1 className="font-display text-3xl font-medium">{user.name}</h1>
                  <p className="text-sm text-[#777777]">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-2 border border-[#E9E5DF] px-4 py-2 text-xs uppercase tracking-wider font-medium text-[#171717] hover:border-[#171717] transition-colors self-start sm:self-center"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <Link
                to="/wishlist"
                className="border border-[#E9E5DF] bg-[#FFFFFF] p-5 hover:border-[#171717] transition-colors space-y-2"
              >
                <Heart className="w-5 h-5 text-[#171717]" />
                <p className="font-display text-2xl font-medium">{wishlistCount}</p>
                <p className="text-xs uppercase tracking-wider text-[#777777]">
                  Saved Frames & Layouts
                </p>
              </Link>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="text-left border border-[#E9E5DF] bg-[#FFFFFF] p-5 hover:border-[#171717] transition-colors space-y-2"
              >
                <ShoppingBag className="w-5 h-5 text-[#171717]" />
                <p className="font-display text-2xl font-medium">{cartCount}</p>
                <p className="text-xs uppercase tracking-wider text-[#777777]">Items in Bag</p>
              </button>

              <Link
                to="/custom-frames"
                className="border border-[#E9E5DF] bg-[#FFFFFF] p-5 hover:border-[#171717] transition-colors space-y-2"
              >
                <ShieldCheck className="w-5 h-5 text-[#171717]" />
                <p className="font-display text-xl font-medium">Custom Studio</p>
                <p className="text-xs text-[#777777] inline-flex items-center gap-1">
                  Design made-to-measure <ArrowRight className="w-3 h-3" />
                </p>
              </Link>
            </div>

            <div className="bg-[#F5F3EF] border border-[#E9E5DF] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-medium">
                  WALLORA WALL STORIES – Share Your Wall, Earn Rewards
                </h2>
                <p className="text-sm text-[#777777] mt-1">
                  Post a photo of your installed WALLORA frames to unlock 5%–10% OFF your next purchase.
                </p>
              </div>
              <Link
                to="/wall-stories"
                className="inline-flex items-center gap-2 bg-[#171717] text-[#FFFFFF] px-5 py-2.5 text-sm font-medium shrink-0 hover:bg-black transition-colors"
              >
                Share &amp; Earn <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="bg-[#F5F3EF] border border-[#E9E5DF] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-medium">Continue Curating Your Space</h2>
                <p className="text-sm text-[#777777] mt-1">
                  Explore our 12 gallery wall collections or configure individual A3, A4, and A5
                  frames.
                </p>
              </div>
              <Link
                to="/gallery-walls"
                className="inline-flex items-center gap-2 bg-[#171717] text-[#FFFFFF] px-5 py-2.5 text-sm font-medium shrink-0 hover:bg-[#171717] transition-colors"
              >
                Browse Collections <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFFF] text-[#171717] py-14 lg:py-20">
      <div className="container mx-auto px-4 lg:px-8 max-w-lg">
        <div className="border border-[#E9E5DF] bg-white p-7 sm:p-10">
          <div className="text-center mb-7">
            <p className="text-xs uppercase tracking-[0.22em] text-[#171717] font-semibold mb-2">
              WALLORA Account
            </p>
            <h1 className="font-display text-3xl font-medium">
              {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
            </h1>
            <p className="text-sm text-[#777777] mt-1.5">
              {mode === 'login'
                ? 'Sign in to access saved gallery layouts and faster checkout.'
                : 'Register to save custom frame inspirations and manage orders.'}
            </p>
          </div>

          <div className="grid grid-cols-2 border border-[#E9E5DF] bg-[#F5F3EF] p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-xs uppercase tracking-wider font-medium transition-colors ${
                mode === 'login' ? 'bg-[#171717] text-[#FFFFFF]' : 'text-[#777777]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-xs uppercase tracking-wider font-medium transition-colors ${
                mode === 'register' ? 'bg-[#171717] text-[#FFFFFF]' : 'text-[#777777]'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#777777] font-medium mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full border border-[#E9E5DF] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#777777] font-medium mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full border border-[#E9E5DF] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#777777] font-medium mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#E9E5DF] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#777777] font-medium mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full border border-[#E9E5DF] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#171717]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#171717] text-[#FFFFFF] py-3 text-sm font-medium tracking-wide hover:bg-[#171717] transition-colors mt-2"
            >
              {mode === 'login' ? 'Sign In to WALLORA' : 'Create WALLORA Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Account;
