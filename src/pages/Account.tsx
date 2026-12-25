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
      <div className="bg-[#FAF7F2] text-[#2A1810] py-14 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          <div className="border border-[#E5DCCD] bg-white p-7 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5DCCD]">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 border border-[#C69749] bg-[#F3EDE3] flex items-center justify-center text-[#2A1810]">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#A87B34] font-semibold">
                    WALLORA Member
                  </p>
                  <h1 className="font-display text-3xl font-medium">{user.name}</h1>
                  <p className="text-sm text-[#7A6356]">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-2 border border-[#E5DCCD] px-4 py-2 text-xs uppercase tracking-wider font-medium text-[#2A1810] hover:border-[#2A1810] transition-colors self-start sm:self-center"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <Link
                to="/wishlist"
                className="border border-[#E5DCCD] bg-[#FAF7F2] p-5 hover:border-[#2A1810] transition-colors space-y-2"
              >
                <Heart className="w-5 h-5 text-[#A87B34]" />
                <p className="font-display text-2xl font-medium">{wishlistCount}</p>
                <p className="text-xs uppercase tracking-wider text-[#5C4438]">
                  Saved Frames & Layouts
                </p>
              </Link>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="text-left border border-[#E5DCCD] bg-[#FAF7F2] p-5 hover:border-[#2A1810] transition-colors space-y-2"
              >
                <ShoppingBag className="w-5 h-5 text-[#A87B34]" />
                <p className="font-display text-2xl font-medium">{cartCount}</p>
                <p className="text-xs uppercase tracking-wider text-[#5C4438]">Items in Bag</p>
              </button>

              <Link
                to="/custom-frames"
                className="border border-[#E5DCCD] bg-[#FAF7F2] p-5 hover:border-[#2A1810] transition-colors space-y-2"
              >
                <ShieldCheck className="w-5 h-5 text-[#A87B34]" />
                <p className="font-display text-xl font-medium">Custom Studio</p>
                <p className="text-xs text-[#5C4438] inline-flex items-center gap-1">
                  Design made-to-measure <ArrowRight className="w-3 h-3" />
                </p>
              </Link>
            </div>

            <div className="bg-[#F3EDE3] border border-[#E5DCCD] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-medium">Continue Curating Your Space</h2>
                <p className="text-sm text-[#5C4438] mt-1">
                  Explore our 12 gallery wall collections or configure individual A3, A4, and A5
                  frames.
                </p>
              </div>
              <Link
                to="/gallery-walls"
                className="inline-flex items-center gap-2 bg-[#2A1810] text-[#FAF7F2] px-5 py-2.5 text-sm font-medium shrink-0 hover:bg-[#3D2518] transition-colors"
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
    <div className="bg-[#FAF7F2] text-[#2A1810] py-14 lg:py-20">
      <div className="container mx-auto px-4 lg:px-8 max-w-lg">
        <div className="border border-[#E5DCCD] bg-white p-7 sm:p-10">
          <div className="text-center mb-7">
            <p className="text-xs uppercase tracking-[0.22em] text-[#A87B34] font-semibold mb-2">
              WALLORA Account
            </p>
            <h1 className="font-display text-3xl font-medium">
              {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
            </h1>
            <p className="text-sm text-[#7A6356] mt-1.5">
              {mode === 'login'
                ? 'Sign in to access saved gallery layouts and faster checkout.'
                : 'Register to save custom frame inspirations and manage orders.'}
            </p>
          </div>

          <div className="grid grid-cols-2 border border-[#E5DCCD] bg-[#F3EDE3] p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-xs uppercase tracking-wider font-medium transition-colors ${
                mode === 'login' ? 'bg-[#2A1810] text-[#FAF7F2]' : 'text-[#5C4438]'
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
                mode === 'register' ? 'bg-[#2A1810] text-[#FAF7F2]' : 'text-[#5C4438]'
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
                  <label className="block text-xs uppercase tracking-wider text-[#5C4438] font-medium mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="w-full border border-[#E5DCCD] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2A1810]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#5C4438] font-medium mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full border border-[#E5DCCD] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2A1810]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#5C4438] font-medium mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#E5DCCD] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2A1810]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#5C4438] font-medium mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full border border-[#E5DCCD] bg-[#FAF7F2] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#2A1810]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#2A1810] text-[#FAF7F2] py-3 text-sm font-medium tracking-wide hover:bg-[#3D2518] transition-colors mt-2"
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
