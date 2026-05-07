/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  LogOut, 
  Plus, 
  ClipboardList, 
  Package, 
  Clock, 
  Image as ImageIcon, 
  CheckCircle2,
  Layers,
  ArrowRight,
  Upload,
  FileText,
  Download,
  File as FileIcon,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { cn } from './lib/utils';
import { mockAuth } from './services/mockAuth';
import { mockOrders } from './services/mockOrder';
import { UserProfile, Order, OrderStatus } from './types';

// --- Components ---

interface OrderCardProps {
  order: Order;
  isOperator?: boolean;
  onUpdateStatus?: (id: string, status: OrderStatus) => void;
  onViewImage?: (url: string) => void;
  key?: string;
}

const Navbar = ({ user, onLogout, onAuthClick }: { 
  user: UserProfile | null, 
  onLogout: () => void, 
  onAuthClick: () => void 
}) => (
  <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex justify-between items-center shadow-sm">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md">
        <Layers className="w-6 h-6 text-white" />
      </div>
      <div>
        <h1 className="text-xl font-serif font-black tracking-tight text-gray-900 leading-none">Pratibha <span className="italic font-normal text-indigo-500">Acrylix</span></h1>
        <p className="text-[9px] text-gray-400 font-medium uppercase tracking-[0.3em] mt-1">Established with Precision</p>
      </div>
    </div>
    
    <div className="flex items-center gap-4">
      {user ? (
        <>
          <div className="flex items-center gap-3 bg-gray-50 border border-gray-100 px-4 py-2 rounded-full">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-gray-900 line-height-none">{user.displayName}</p>
              <p className="text-[10px] text-gray-400 font-medium">{user.email}</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center border-2 border-white shadow-sm">
              <span className="text-indigo-600 font-bold text-xs">
                {user.displayName.split(' ').map(n => n[0]).join('').toUpperCase()}
              </span>
            </div>
          </div>
          <button 
            onClick={onLogout}
            className="p-2.5 hover:bg-red-50 rounded-full transition-colors group"
          >
            <LogOut className="w-5 h-5 text-gray-400 group-hover:text-red-500" />
          </button>
        </>
      ) : (
        <button 
          onClick={onAuthClick}
          className="text-sm font-bold uppercase tracking-widest text-indigo-600 bg-indigo-50 px-6 py-2.5 rounded-full hover:bg-indigo-100 transition-all shadow-sm"
        >
          Sign In
        </button>
      )}
    </div>
  </nav>
);

const AuthModal = ({ isOpen, onClose, onAuthSuccess }: { 
  isOpen: boolean, 
  onClose: () => void, 
  onAuthSuccess: (user: UserProfile) => void 
}) => {
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    displayName: '',
    mobileNumber: '',
    role: 'customer' as 'customer' | 'operator'
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (isLogin) {
      const user = mockAuth.login(formData.email, formData.password);
      if (user) {
        onAuthSuccess(user);
      } else {
        setError('Invalid credentials. Check identity and password.');
      }
    } else {
      const users = mockAuth.getUsers();
      if (users.find(u => u.email === formData.email)) {
        setError('This email is already registered.');
        return;
      }
      if (users.find(u => u.mobileNumber === formData.mobileNumber)) {
        setError('This mobile number is already registered.');
        return;
      }
      const user = mockAuth.signup({
        email: formData.email,
        displayName: formData.displayName,
        mobileNumber: formData.mobileNumber,
        role: formData.role,
        password: formData.password
      });
      onAuthSuccess(user);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="bg-white w-full max-w-[420px] p-10 rounded-[3rem] shadow-2xl relative border border-white/20 overflow-hidden"
      >
        <button onClick={onClose} className="absolute top-8 right-8 text-gray-300 hover:text-gray-900 transition-colors z-10">
          <Plus className="w-6 h-6 rotate-45" />
        </button>
        
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-black/10">
            <Layers className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">{isLogin ? 'Secure Access' : 'New Account'}</h2>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">
            {isLogin ? 'Pratibha Management Service' : 'Join our creative network'}
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-orange-50 border border-orange-100 rounded-2xl text-orange-600 text-[11px] font-bold text-center"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <div>
                <label className="text-[9px] uppercase font-bold tracking-widest text-gray-400 mb-2 ml-1 block">Full Identity</label>
                <input 
                  required
                  type="text" 
                  value={formData.displayName}
                  onChange={e => setFormData({...formData, displayName: e.target.value})}
                  className="input-field py-4"
                  placeholder="Sarah Jenkins"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] uppercase font-bold tracking-widest text-gray-400 mb-2 ml-1 block">Contact (India)</label>
                  <input 
                    required
                    type="tel" 
                    value={formData.mobileNumber}
                    onChange={e => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setFormData({...formData, mobileNumber: val ? `+91 ${val}` : ''});
                    }}
                    className="input-field py-4"
                    placeholder="+91 98765-43210"
                  />
                </div>
                <div>
                  <label className="text-[9px] uppercase font-bold tracking-widest text-gray-400 mb-2 ml-1 block">Access Level</label>
                  <select 
                    className="input-field py-4 appearance-none"
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value as any})}
                  >
                    <option value="customer">Customer</option>
                    <option value="operator">Operator</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-[9px] uppercase font-bold tracking-widest text-gray-400 mb-2 ml-1 block">Login Identity (Email / Mobile)</label>
            <input 
              required
              type="text" 
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              className="input-field py-4"
              placeholder="Email or +91 Mobile"
            />
          </div>

          <div>
            <label className="text-[9px] uppercase font-bold tracking-widest text-gray-400 mb-2 ml-1 block">Security Password</label>
            <input 
              required
              type="password" 
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
              className="input-field py-4"
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn-primary w-full py-5 rounded-2xl flex items-center justify-center gap-3 group mt-4">
            <span className="font-bold tracking-widest uppercase text-xs">{isLogin ? 'Enter Workspace' : 'Begin Journey'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-gray-100">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            className="w-full text-[10px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors uppercase tracking-[0.2em]"
          >
            {isLogin ? "Need a workspace account?" : "Already have access?"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

const OrderCard = ({ order, isOperator = false, onUpdateStatus, onViewImage }: OrderCardProps) => {
  const statusColors = {
    pending: 'bg-orange-50 text-orange-600 border-orange-100',
    'in-progress': 'bg-blue-50 text-blue-600 border-blue-100',
    completed: 'bg-green-50 text-green-600 border-green-100',
    shipped: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  };

  const [isTransferring, setIsTransferring] = useState(false);
  const [transferProgress, setTransferProgress] = useState(0);

  const simulateTransfer = () => {
    if (isTransferring) return;
    setIsTransferring(true);
    setTransferProgress(0);
    
    const interval = setInterval(() => {
      setTransferProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsTransferring(false), 2000);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  return (
    <motion.div 
      layout
      className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all group"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100 shadow-inner group-hover:bg-white transition-colors">
            <Package className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 transition-colors" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block leading-none mb-1">Commission ID</span>
            <h4 className="text-sm font-bold text-gray-900 leading-none">{order.id}</h4>
          </div>
        </div>
        <span className={cn("text-[9px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-lg border", statusColors[order.status])}>
          {order.status}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 py-4 border-y border-gray-50 my-4">
        <div>
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter block mb-0.5">Length</span>
          <span className="text-sm font-bold text-gray-900">{order.measurements.length}<small className="text-[10px] text-gray-400 ml-0.5">mm</small></span>
        </div>
        <div>
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter block mb-0.5">Breadth</span>
          <span className="text-sm font-bold text-gray-900">{order.measurements.breadth}<small className="text-[10px] text-gray-400 ml-0.5">mm</small></span>
        </div>
        <div>
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter block mb-0.5">Width</span>
          <span className="text-sm font-bold text-gray-900">{order.measurements.width}<small className="text-[10px] text-gray-400 ml-0.5">mm</small></span>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
          <Clock className="w-3.5 h-3.5 text-gray-300" />
          <span>Due: {new Date(order.expectedDuration).toLocaleDateString()} at {new Date(order.expectedDuration).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
        
        {order.referenceImage && (
          <div className="flex flex-col gap-2 p-1.5 bg-gray-50 rounded-2xl border border-gray-100 group/img overflow-hidden">
            <div 
              className="relative aspect-video overflow-hidden rounded-xl shadow-inner bg-gray-200 cursor-zoom-in"
              onClick={() => onViewImage?.(order.referenceImage!)}
            >
              <img 
                src={order.referenceImage} 
                alt="Reference" 
                className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/20 transition-colors flex items-center justify-center">
                <ImageIcon className="text-white opacity-0 group-hover/img:opacity-100 w-6 h-6 transition-opacity" />
              </div>
            </div>
            <div className="flex items-center justify-between px-2 pb-1">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-[0.1em]">Visual Specification</span>
              </div>
              <button 
                onClick={() => onViewImage?.(order.referenceImage!)}
                className="text-[9px] text-indigo-600 font-bold hover:underline uppercase tracking-tighter"
              >
                Expand View
              </button>
            </div>
          </div>
        )}

        {order.cdrFile && (
          <div 
            className="flex flex-col gap-3 p-4 bg-white border border-indigo-100 rounded-2xl shadow-sm hover:border-indigo-300 transition-all cursor-pointer group/file relative overflow-hidden"
            onClick={() => {
              if (transferProgress === 100) {
                alert(`Technical Download: ${order.cdrFile?.name} is being saved to your local machine.`);
                return;
              }
              simulateTransfer();
            }}
          >
            {isTransferring && (
              <div 
                className="absolute left-0 bottom-0 h-1 bg-indigo-600 transition-all duration-300" 
                style={{ width: `${transferProgress}%` }}
              />
            )}
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center border transition-colors",
                  transferProgress === 100 ? "bg-green-500 border-green-500 text-white" :
                  isTransferring ? "bg-indigo-600 border-indigo-600 text-white" : "bg-indigo-50 border-indigo-100 text-indigo-600"
                )}>
                  {transferProgress === 100 ? <CheckCircle2 className="w-5 h-5" /> : 
                   isTransferring ? <RefreshCw className="w-5 h-5 animate-spin" /> : 
                   <FileText className="w-5 h-5" />}
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900 truncate max-w-[140px] leading-tight mb-0.5">{order.cdrFile.name}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] px-1.5 py-0.5 bg-indigo-50 text-indigo-600 font-bold rounded border border-indigo-100 uppercase tracking-tighter">CDR Technical</span>
                    <span className="text-[9px] text-gray-400 font-medium tracking-tight">{(order.cdrFile.size / (1024 * 1024 * 1024)).toFixed(2)} GB</span>
                  </div>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover/file:bg-indigo-50 group-hover/file:text-indigo-600 transition-all">
                {transferProgress === 100 ? <Download className="w-4 h-4 text-indigo-600" /> : <Download className="w-4 h-4" />}
              </div>
            </div>

            {(isTransferring || transferProgress === 100) && (
              <div className="flex items-center justify-between mt-1">
                <span className={cn(
                  "text-[8px] font-black uppercase tracking-widest",
                  transferProgress === 100 ? "text-green-600" : "text-indigo-600"
                )}>
                  {transferProgress < 100 ? `Transferring Data... ${transferProgress}%` : 'Technical Data Ready for Machine'}
                </span>
                <span className="text-[8px] font-medium text-gray-400">Secure AES-256 Tunnel</span>
              </div>
            )}
          </div>
        )}
      </div>

      {isOperator && (
        <div className="mt-6 pt-5 border-t border-gray-100">
          <div className="mb-4 bg-gray-50 p-3 rounded-2xl border border-gray-100">
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">Client Profile</span>
            <p className="text-xs font-bold text-gray-900">{order.customerName}</p>
            <p className="text-[10px] text-gray-500 mt-0.5">{order.customerEmail} • {order.customerMobile}</p>
          </div>
          
          <div>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5">Dispatch Status</span>
            <div className="flex flex-wrap gap-1.5">
              {(['pending', 'in-progress', 'completed', 'shipped'] as OrderStatus[]).map((s) => (
                <button
                  key={s}
                  onClick={() => onUpdateStatus?.(order.id, s)}
                  className={cn(
                    "px-2.5 py-1.5 text-[9px] font-bold rounded-lg transition-all border",
                    order.status === s 
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm" 
                      : "bg-white text-gray-400 border-gray-100 hover:border-indigo-200 hover:text-indigo-400"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {order.comments && (
        <div className="mt-4 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/50">
          <p className="text-[11px] italic leading-relaxed text-indigo-900/60">"{order.comments}"</p>
        </div>
      )}
    </motion.div>
  );
};

// --- Page Views ---

const showcaseImages = [
  { url: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&q=80&w=2674", title: "Crystal Enclosure", category: "Case Study" },
  { url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=2670", title: "Laser Precision", category: "Process" },
  { url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=2670", title: "Architectural Scale", category: "Models" },
  { url: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=2600", title: "Minimalist Display", category: "Furniture" },
  { url: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&q=80&w=2670", title: "Luminous Base", category: "Fabrication" },
  { url: "https://images.unsplash.com/photo-1551651639-927b595f815c?auto=format&fit=crop&q=80&w=2624", title: "Geometric Prism", category: "Art Display" }
];

const LandingView = ({ onStart, onViewImage }: { onStart: () => void, onViewImage?: (url: string) => void }) => (
  <div className="min-h-screen pt-20 bg-surface">
    <section className="px-6 py-20 flex flex-col items-center text-center max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-16"
      >
        <div className="inline-flex items-center gap-3 mb-10">
          <Sparkles className="w-4 h-4 text-gray-400" />
          <span className="text-gray-500 uppercase tracking-[0.5em] font-medium text-[10px]">Pune • Est. with Precision</span>
        </div>
        <h1 className="text-7xl md:text-9xl font-serif font-black mb-8 leading-[1] tracking-tight text-gray-900">
          Technical <span className="italic font-normal text-indigo-400/80">Acrylic</span> Solutions <br />
          <span className="text-6xl md:text-8xl">for the heart of industry.</span>
        </h1>
        <p className="text-lg md:text-xl text-gray-400 mb-12 max-w-3xl leading-relaxed font-light mx-auto">
          Get flawless fabrication with expert care and modern designs — minimalist 
          enclosures, architectural models, custom prisms, and industrial-grade acrylics.
        </p>
        <div className="flex gap-4 justify-center">
          <button 
            onClick={onStart}
            className="group flex items-center gap-3 bg-indigo-600 text-white px-10 py-5 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-indigo-100"
          >
            Launch Project Interface <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </motion.div>

      {/* Gallery Section */}
      <div className="w-full flex flex-col gap-8">
        <div className="flex justify-between items-end px-2">
          <div className="text-left">
            <h2 className="text-4xl font-serif font-black text-gray-900 tracking-tight">Recent <span className="italic font-normal text-indigo-500">Pratibha</span> Work</h2>
            <p className="text-xs text-gray-400 uppercase tracking-widest mt-2 font-medium">A showcase of technical excellence</p>
          </div>
          <div className="hidden md:flex gap-4 items-center">
            <span className="text-[10px] text-gray-300 font-bold uppercase tracking-widest">Scroll to Explore</span>
            <div className="w-12 h-[1px] bg-gray-200" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {showcaseImages.map((img, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + (i * 0.1) }}
              onClick={() => onViewImage?.(img.url)}
              className={cn(
                "group relative overflow-hidden rounded-[3rem] bg-white border-8 border-white shadow-2xl cursor-zoom-in",
                i === 0 ? "lg:col-span-8 aspect-[16/9]" : 
                i === 1 ? "lg:col-span-4 aspect-[4/5]" :
                i === 2 ? "lg:col-span-4 aspect-square" :
                i === 3 ? "lg:col-span-4 aspect-square" :
                i === 4 ? "lg:col-span-4 aspect-square" :
                "lg:col-span-12 aspect-[21/9]"
              )}
            >
              <img 
                src={img.url} 
                alt={img.title}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700 p-10 flex flex-col justify-end text-left">
                <span className="text-white/80 font-medium text-[10px] uppercase tracking-[0.3em] mb-3 block translate-y-4 group-hover:translate-y-0 transition-transform duration-500">{img.category}</span>
                <h3 className="text-white text-3xl font-serif italic translate-y-4 group-hover:translate-y-0 transition-transform duration-500 delay-75">{img.title}</h3>
              </div>
              <div className="absolute top-8 right-8 w-14 h-14 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/30 opacity-0 group-hover:opacity-100 transition-all duration-500 scale-90 group-hover:scale-100">
                <Plus className="w-6 h-6 text-white" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>

    <section className="grid grid-cols-1 md:grid-cols-3 gap-6 px-6 py-24 max-w-7xl mx-auto">
      {[
        { title: "Bento Workflow", accent: "bg-indigo-500", text: "Integrated management system for seamless order tracking and delivery." },
        { title: "Technical Precision", accent: "bg-blue-500", text: "Millimetre perfect laser cutting for complex architectural geometries." },
        { title: "Rapid Fulfillment", accent: "bg-emerald-500", text: "Optimized production queues ensuring your projects stay on schedule." }
      ].map((feat, i) => (
        <div key={i} className="bento-card group hover:bg-indigo-600 cursor-default transition-all duration-500">
          <div className={cn("w-1.5 h-8 rounded-full mb-6 group-hover:bg-white transition-colors", feat.accent)} />
          <h3 className="text-2xl font-bold mb-3 text-gray-900 group-hover:text-white transition-colors">{feat.title}</h3>
          <p className="text-sm text-gray-500 leading-relaxed font-medium group-hover:text-white/70 transition-colors">{feat.text}</p>
        </div>
      ))}
    </section>
  </div>
);

const CustomerDashboard = ({ user, onViewImage }: { user: UserProfile, onViewImage?: (url: string) => void }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newOrder, setNewOrder] = useState<{
    length: number;
    breadth: number;
    width: number;
    duration: string;
    image: string;
    comments: string;
    cdrFile: null | { name: string; size: number; type: string };
  }>({
    length: 0,
    breadth: 0,
    width: 0,
    duration: '',
    image: '',
    comments: '',
    cdrFile: null
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Reference image must be under 2MB for this demo.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewOrder(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCDRUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Since we can't store GBs in localStorage, we mock the metadata and simulate the upload
      setNewOrder(prev => ({ 
        ...prev, 
        cdrFile: { 
          name: file.name, 
          size: file.size, 
          type: file.type || 'application/x-cdr' 
        } 
      }));
    }
  };

  const loadOrders = useCallback(() => {
    setOrders(mockOrders.getOrdersByCustomer(user.uid));
  }, [user.uid]);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 2000);
    return () => clearInterval(interval);
  }, [loadOrders]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mockOrders.createOrder({
      customerId: user.uid,
      customerName: user.displayName,
      customerEmail: user.email,
      customerMobile: user.mobileNumber,
      measurements: {
        length: Number(newOrder.length),
        breadth: Number(newOrder.breadth),
        width: Number(newOrder.width)
      },
      expectedDuration: newOrder.duration,
      referenceImage: newOrder.image,
      cdrFile: newOrder.cdrFile ? {
        ...newOrder.cdrFile,
        url: '#' // Placeholder
      } : undefined,
      comments: newOrder.comments
    });
    setIsAdding(false);
    setNewOrder({ 
      length: 0, 
      breadth: 0, 
      width: 0, 
      duration: '', 
      image: '', 
      comments: '',
      cdrFile: null
    });
    loadOrders();
  };

  return (
    <div className="min-h-screen pt-28 px-6 pb-20 max-w-[1400px] mx-auto">
      <header className="flex justify-between items-end mb-10 px-2">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-indigo-600 rounded-full" />
            <span className="text-indigo-600 uppercase tracking-widest font-bold text-[10px]">Client Workspace</span>
          </div>
          <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">Project Overview</h2>
        </div>
        {!isAdding && (
          <button 
            onClick={() => setIsAdding(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New Commission
          </button>
        )}
      </header>

      <div className="grid grid-cols-12 gap-6">
        {/* Profile Card */}
        <section className="col-span-12 lg:col-span-3 space-y-6">
          <div className="bento-card-dark flex flex-col justify-between h-72">
            <div className="flex justify-between items-start">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                <User className="w-6 h-6 text-white" />
              </div>
              <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest border border-indigo-400/30 px-2 py-1 rounded-lg">Verified Account</span>
            </div>
            <div>
              <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-1">Authenticated User</p>
              <h3 className="text-2xl font-bold text-white mb-1">{user.displayName}</h3>
              <p className="text-xs text-indigo-200/60 font-medium">{user.email}</p>
            </div>
            <div className="pt-6 border-t border-white/5 flex gap-4 text-center">
              <div>
                <p className="text-[10px] font-bold text-indigo-300 uppercase block">Orders</p>
                <p className="text-lg font-bold text-white">{orders.length}</p>
              </div>
              <div className="w-[1px] bg-white/10" />
              <div>
                <p className="text-[10px] font-bold text-indigo-300 uppercase block">Mobile</p>
                <p className="text-[11px] font-bold text-white mt-1">{user.mobileNumber}</p>
              </div>
            </div>
          </div>

          <div className="bento-card-dark bg-indigo-600 border-none group cursor-pointer overflow-hidden relative">
            <ImageIcon className="absolute -right-4 -bottom-4 w-32 h-32 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
            <h3 className="text-lg font-bold text-white mb-2 relative z-10">Creative Gallery</h3>
            <p className="text-xs text-indigo-100/70 leading-relaxed mb-6 relative z-10">Explore our finest acrylic installations for your next inspiration.</p>
            <button className="text-xs font-bold uppercase tracking-widest text-indigo-900 bg-white px-4 py-2 rounded-xl relative z-10 hover:bg-indigo-50 transition-colors">Browse Portfolio</button>
          </div>
        </section>

        {/* Orders Column */}
        <section className={cn("col-span-12", isAdding ? "lg:col-span-5" : "lg:col-span-9")}>
          <div className="bento-card flex flex-col h-full min-h-[500px]">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-50">
              <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-indigo-500" />
                Live Commision Log
              </h3>
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-widest">In Transist</span>
            </div>
            
            {orders.length === 0 ? (
              <div className="flex-grow flex flex-col items-center justify-center text-center opacity-40">
                <Package className="w-16 h-16 mb-4 text-gray-300" />
                <p className="font-bold text-gray-400 uppercase tracking-widest text-xs transition-all">No Active Installations</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence>
                  {orders.map(order => <OrderCard key={order.id} order={order} onViewImage={onViewImage} />)}
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>

        {/* New Order Panel (if adding) */}
        {isAdding && (
          <section className="col-span-12 lg:col-span-4">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bento-card border-indigo-200"
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-1">New Specification</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Detail definition phase</p>
                </div>
                <button 
                  onClick={() => setIsAdding(false)}
                  className="p-2 hover:bg-gray-50 rounded-full transition-colors"
                >
                  <Plus className="w-6 h-6 rotate-45 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Length</label>
                    <input required type="number" value={newOrder.length} onChange={e => setNewOrder({...newOrder, length: Number(e.target.value)})} className="input-field" placeholder="00" />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Breadth</label>
                    <input required type="number" value={newOrder.breadth} onChange={e => setNewOrder({...newOrder, breadth: Number(e.target.value)})} className="input-field" placeholder="00" />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Width</label>
                    <input required type="number" value={newOrder.width} onChange={e => setNewOrder({...newOrder, width: Number(e.target.value)})} className="input-field" placeholder="00" />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Deadline Date & Time</label>
                  <input required type="datetime-local" value={newOrder.duration} onChange={e => setNewOrder({...newOrder, duration: e.target.value})} className="input-field" />
                </div>

                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-2 ml-1">Visualization Reference</label>
                  <label className="flex flex-col items-center justify-center w-full h-32 bg-gray-50 border-2 border-dashed border-gray-200 rounded-2xl cursor-pointer hover:bg-gray-100 transition-colors overflow-hidden group relative">
                    {newOrder.image ? (
                      <div className="relative w-full h-full">
                        <img src={newOrder.image} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <p className="text-white text-[10px] font-bold uppercase tracking-widest">Change Photo</p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-4">
                        <Upload className="w-6 h-6 text-gray-400 mb-2" />
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Upload Photo</p>
                        <p className="text-[8px] text-gray-300 mt-1">JPG, PNG (MAX 2MB)</p>
                      </div>
                    )}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>

                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-2 ml-1">Technical CDR File (1-5GB Support)</label>
                  <label className="flex items-center gap-4 w-full p-4 bg-gray-50 rounded-2xl cursor-pointer hover:bg-gray-100 border border-gray-100 transition-all group">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                      {newOrder.cdrFile ? <CheckCircle2 className="w-5 h-5 text-white" /> : <FileIcon className="w-5 h-5 text-white" />}
                    </div>
                    <div className="flex-grow">
                      {newOrder.cdrFile ? (
                        <>
                          <p className="text-xs font-bold text-gray-900 truncate max-w-[200px]">{newOrder.cdrFile.name}</p>
                          <p className="text-[9px] text-indigo-500 font-bold uppercase">Ready for Transfer</p>
                        </>
                      ) : (
                        <>
                          <p className="text-xs font-bold text-gray-600">Choose Workspace File</p>
                          <p className="text-[9px] text-gray-400 font-medium">Large CDR Files Supported</p>
                        </>
                      )}
                    </div>
                    <input type="file" className="hidden" onChange={handleCDRUpload} />
                  </label>
                </div>

                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1">Project Comments</label>
                  <textarea rows={3} value={newOrder.comments} onChange={e => setNewOrder({...newOrder, comments: e.target.value})} className="input-field resize-none h-24" placeholder="Finishing details, edge polishing, etc." />
                </div>

                <button 
                  type="submit"
                  className="btn-primary w-full mt-2"
                >
                  Authorize Production
                </button>
              </form>
            </motion.div>
          </section>
        )}
      </div>
    </div>
  );
};

const OperatorDashboard = ({ onViewImage }: { onViewImage?: (url: string) => void }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');

  const loadOrders = useCallback(() => {
    setOrders(mockOrders.getOrders());
  }, []);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 2000);
    return () => clearInterval(interval);
  }, [loadOrders]);

  const handleUpdate = (id: string, status: OrderStatus) => {
    mockOrders.updateStatus(id, status);
    loadOrders();
  };

  const filteredOrders = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  // Stats calculation
  const stats = {
    pending: orders.filter(o => o.status === 'pending').length,
    inProgress: orders.filter(o => o.status === 'in-progress').length,
    completed: orders.filter(o => o.status === 'completed').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
  };

  return (
    <div className="min-h-screen pt-28 px-6 pb-20 max-w-[1400px] mx-auto">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 px-2">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-indigo-600 rounded-full" />
            <span className="text-indigo-600 uppercase tracking-widest font-bold text-[10px]">Pratibha Operations</span>
          </div>
          <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">Master Control Panel</h2>
          <p className="text-sm text-gray-500 mt-1 font-medium italic">Overseeing custom fabrication workflows</p>
        </div>

        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100 overflow-x-auto max-w-full">
          {(['all', 'pending', 'in-progress', 'completed', 'shipped'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "whitespace-nowrap px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                filter === f 
                  ? "bg-indigo-600 shadow-md shadow-indigo-100 text-white" 
                  : "text-gray-400 hover:text-gray-900 hover:bg-gray-50"
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      {/* Stats Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div className="bento-card border-none bg-orange-50/50">
          <p className="text-[10px] font-bold text-orange-400 uppercase tracking-widest mb-1">Queue Pending</p>
          <div className="flex items-end justify-between">
            <p className="text-4xl font-black text-orange-600 leading-none">{stats.pending}</p>
            <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
              <Clock className="w-4 h-4 text-orange-600" />
            </div>
          </div>
        </div>
        <div className="bento-card border-none bg-blue-50/50">
          <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">Active Production</p>
          <div className="flex items-end justify-between">
            <p className="text-4xl font-black text-blue-600 leading-none">{stats.inProgress}</p>
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <Layers className="w-4 h-4 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bento-card border-none bg-emerald-50/50">
          <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Quality Check</p>
          <div className="flex items-end justify-between">
            <p className="text-4xl font-black text-emerald-600 leading-none">{stats.completed}</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
          </div>
        </div>
        <div className="bento-card border-none bg-indigo-50/50">
          <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-1">Dispatched</p>
          <div className="flex items-end justify-between">
            <p className="text-4xl font-black text-indigo-600 leading-none">{stats.shipped}</p>
            <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
              <Package className="w-4 h-4 text-indigo-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <AnimatePresence>
          {filteredOrders.map(order => (
            <OrderCard key={order.id} order={order} isOperator={true} onUpdateStatus={handleUpdate} onViewImage={onViewImage} />
          ))}
        </AnimatePresence>
      </div>
      
      {filteredOrders.length === 0 && (
        <div className="py-40 text-center bento-card border-dashed">
          <Package className="w-16 h-16 text-gray-200 mx-auto mb-6" />
          <h3 className="text-2xl font-bold text-gray-300">Station Clear</h3>
          <p className="text-gray-400 tracking-widest uppercase text-[10px] mt-2 font-bold italic">No commissions requiring attention</p>
        </div>
      )}
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  useEffect(() => {
    const current = mockAuth.getCurrentUser();
    setUser(current);
    setIsReady(true);
  }, []);

  const handleLogout = () => {
    mockAuth.logout();
    setUser(null);
  };

  const handleAuthSuccess = (userData: UserProfile) => {
    setUser(userData);
    setIsAuthOpen(false);
  };

  if (!isReady) return null;

  return (
    <div className="selection:bg-accent selection:text-white bg-surface min-h-screen">
      <Navbar user={user} onLogout={handleLogout} onAuthClick={() => setIsAuthOpen(true)} />
      
      <main>
        {!user ? (
          <LandingView onStart={() => setIsAuthOpen(true)} onViewImage={setViewingImage} />
        ) : user.role === 'customer' ? (
          <CustomerDashboard user={user} onViewImage={setViewingImage} />
        ) : (
          <OperatorDashboard onViewImage={setViewingImage} />
        )}
      </main>

      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onAuthSuccess={handleAuthSuccess} 
      />

      {/* Image Lightbox */}
      <AnimatePresence>
        {viewingImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewingImage(null)}
            className="fixed inset-0 z-[200] bg-gray-900/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-12 cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative max-w-full max-h-full"
              onClick={e => e.stopPropagation()}
            >
              <img 
                src={viewingImage} 
                alt="Enlarged Reference" 
                className="max-w-full max-h-[85vh] rounded-[2.5rem] shadow-2xl border-4 border-white/10"
              />
              <button 
                onClick={() => setViewingImage(null)}
                className="absolute -top-16 right-0 text-white flex items-center gap-3 hover:text-indigo-400 transition-colors group"
              >
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-widest leading-none mt-1">Close View</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                  <Plus className="w-6 h-6 rotate-45" />
                </div>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="px-6 py-12 border-t border-black/5 flex flex-col md:flex-row justify-between items-center gap-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2 opacity-30 grayscale contrast-125">
          <Layers className="w-5 h-5" />
          <span className="font-serif text-lg font-bold text-black uppercase">PRATIBHA ACRYLIX</span>
        </div>
        <p className="text-[10px] uppercase font-bold tracking-[0.4em] text-black/20">
          © 2026 Crafted with Precision
        </p>
        <div className="flex gap-8">
          {['Instagram', 'Pinterest', 'Privacy', 'Support'].map(l => (
            <a key={l} href="#" className="text-[10px] uppercase font-bold tracking-widest text-black/30 hover:text-accent">
              {l}
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}
