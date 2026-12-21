import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, Phone, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useStore } from '@/store';
import { User } from '@/types';
import { supabase } from '@/lib';
import { formatPhoneNumber } from '@/utils';

export function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showAffiliateFAQ, setShowAffiliateFAQ] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
  });
  const [error, setError] = useState('');

  const loginInStore = useStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();
  const redirect = (location.state as any)?.redirect || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    
    setError('');
    setIsLoading(true);

    if (!formData.email || !formData.password) {
      setError('Please enter email and password');
      setIsLoading(false);
      return;
    }

    try {
      if (isSignUp) {
        if (!formData.name || !formData.phone) {
          setError('Please fill all required fields');
          setIsLoading(false);
          return;
        }

        const role = 'customer';

        const formattedPhone = formatPhoneNumber(formData.phone);

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.name,
              name: formData.name,
              phone: formattedPhone,
              role: role,
              address: {}
            }
          }
        });

        if (signUpError) throw signUpError;

        if (data.user) {
          const metadata = data.user.user_metadata;
          const user: User = {
            id: data.user.id,
            name: metadata.name || data.user.email?.split('@')[0],
            email: data.user.email || '',
            phone: metadata.phone || '',
            address: metadata.address || {},
            addresses: metadata.addresses || [],
            role: metadata.role || 'customer',
          };

          // Atomic Registration: Explicitly insert into profiles table
          const { error: profileError } = await supabase.from('profiles').upsert({
            id: user.id,
            name: user.name,
            phone: user.phone,
            role: user.role,
            addresses: user.addresses,
            cart: [],
            updated_at: new Date().toISOString(),
          });

          if (profileError) {
            console.error('Error creating profile:', profileError);
            setError('Account created but profile setup failed. Please try logging in.');
            setIsLoading(false);
            return;
          }

          // Auto-create affiliate account
          const autoCode = 'VP-' + user.id.split('-')[0].toUpperCase();
          const { error: affiliateError } = await supabase.from('affiliates').insert({
            user_id: user.id,
            referral_code: autoCode,
            commission_rate: 10.00
          });

          if (affiliateError) {
            console.error('Error creating affiliate account:', affiliateError);
          }

          loginInStore(user);
          navigate(user.role === 'admin' ? '/admin' : redirect);
        }
      } else {
        // Sign In
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });

        if (signInError) throw signInError;

        if (data.user) {
          // Fetch profile to get the most up-to-date role
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', data.user.id)
            .single();

          const metadata = data.user.user_metadata;
          const user: User = {
            id: data.user.id,
            name: metadata.name || data.user.email?.split('@')[0],
            email: data.user.email || '',
            phone: metadata.phone || '',
            address: metadata.address || {},
            addresses: metadata.addresses || [],
            role: profile?.role || metadata.role || 'customer',
          };
          loginInStore(user);
          navigate(user.role === 'admin' ? '/admin' : redirect);
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-10 bg-[#FAF6F0]">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg border border-stone-200/80 p-6 sm:p-8">
          <div className="text-center mb-6">
            <img
              src="/logo.png"
              alt="Vaddadi Pickles"
              className="w-16 h-16 rounded-full object-cover mx-auto border-4 border-amber-400 shadow-md"
            />
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B4332] mt-3">
              {isSignUp ? 'Create Account' : 'Welcome Back'}
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              {isSignUp
                ? 'Join the Vaddadi Pickles family'
                : 'Sign in to manage orders & saved addresses'}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}


          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    disabled={isLoading}
                  />
                </div>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    disabled={isLoading}
                  />
                </div>
              </>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                disabled={isLoading}
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {!isSignUp && (
              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-sm text-green-600 hover:underline font-medium"
                >
                  Forgot Password?
                </Link>
              </div>
            )}


            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center disabled:opacity-70"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : isSignUp ? (
                'Create Account'
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="mt-6 text-center space-y-3">
            <p className="text-sm text-stone-600">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
                className="text-[#1B4332] font-bold hover:underline"
                disabled={isLoading}
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          </div>
        </div>

        {/* Compact Affiliate Info below the fold */}
        <div
          onClick={() => setShowAffiliateFAQ(!showAffiliateFAQ)}
          className="mt-4 bg-white hover:bg-amber-50/40 border border-stone-200 text-stone-800 p-3.5 rounded-2xl shadow-sm cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-semibold text-[#1B4332]">
              💸 Refer &amp; Earn 10% lifetime commission
            </p>
            <span className="text-xs text-stone-400 font-bold">{showAffiliateFAQ ? 'Hide ▲' : 'Learn more ▼'}</span>
          </div>
          {showAffiliateFAQ && (
            <div className="mt-3 pt-3 border-t border-stone-100 text-xs text-stone-600 space-y-2 leading-relaxed">
              <p><strong>How it works:</strong> Sign in, open your Affiliate Dashboard, and share your link to earn 10% on every referral order.</p>
              <p><strong>No joining fee:</strong> Free to join for every customer.</p>
              <p><strong>Payouts:</strong> Tracked live in your dashboard and sent directly to your UPI.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
