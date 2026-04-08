import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Monitor, Smartphone, ExternalLink, Info, CheckCircle, 
  ArrowRight, Trophy, Book, FlaskConical, Cpu, Bus, 
  Home, Music, Sun, Camera, Coffee, Leaf, Menu, X,
  Phone, Mail, MapPin
} from 'lucide-react';
import { supabase } from './lib/supabase';
import { WebsiteSettings, GalleryItem, Notice } from './types';

// --- Components ---

const Loader = () => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white">
    <motion.div
      animate={{
        scale: [1, 1.2, 1],
        rotate: [0, 180, 360],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="w-16 h-16 border-4 border-slate-200 border-t-blue-600 rounded-full"
      style={{ borderTopColor: 'var(--primary-color)' }}
    />
  </div>
);

const IconComponent = ({ name, className }: { name: string; className?: string }) => {
  const icons: Record<string, any> = {
    Monitor, Smartphone, ExternalLink, Info, CheckCircle, 
    ArrowRight, Trophy, Book, FlaskConical, Cpu, Bus, 
    Home, Music, Sun, Camera, Coffee, Leaf
  };
  const Icon = icons[name] || Info;
  return <Icon className={className} />;
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const hostname = window.location.hostname;
        // In development, we might want to mock a subdomain or use a default
        const slug = hostname.split('.')[0];
        
        // 1. Fetch Settings
        const { data: settingsData, error: settingsError } = await supabase
          .from('website_settings')
          .select('*')
          .eq('subdomain_slug', slug)
          .single();

        if (settingsError) throw settingsError;
        setSettings(settingsData);

        // Set dynamic primary color
        if (settingsData?.core_config?.primary_color) {
          document.documentElement.style.setProperty('--primary-color', settingsData.core_config.primary_color);
        }

        const schoolId = settingsData.school_id;

        // 2. Fetch Gallery
        const { data: galleryData } = await supabase
          .from('website_gallery')
          .select('*')
          .eq('school_id', schoolId);
        setGallery(galleryData || []);

        // 3. Fetch Notices
        const { data: noticesData } = await supabase
          .from('website_notices')
          .select('*')
          .eq('school_id', schoolId)
          .eq('is_active', true)
          .order('created_at', { ascending: false });
        setNotices(noticesData || []);

      } catch (error) {
        console.error('Error fetching school data:', error);
        // Fallback or error state could be handled here
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) return <Loader />;
  if (!settings) return (
    <div className="min-h-screen flex items-center justify-center p-6 text-center">
      <div>
        <h1 className="text-4xl mb-4">School Not Found</h1>
        <p className="text-slate-600">The requested school portal is not available or has not been published yet.</p>
      </div>
    </div>
  );

  const { published_content } = settings;

  return (
    <div className="min-h-screen bg-white selection:bg-blue-100 selection:text-blue-900">
      {/* --- Notice Ticker --- */}
      {notices.length > 0 && (
        <div className="bg-slate-900 text-white py-2 overflow-hidden whitespace-nowrap relative z-50">
          <motion.div
            animate={{ x: [0, -1000] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="inline-block"
          >
            {notices.map((notice) => (
              <span key={notice.id} className="mx-8 font-medium">
                📢 {notice.title}: {notice.content}
              </span>
            ))}
          </motion.div>
        </div>
      )}

      {/* --- Navigation --- */}
      <nav className="sticky top-0 z-40 glass shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {published_content.header.logo_url ? (
              <img 
                src={published_content.header.logo_url} 
                alt="Logo" 
                className="h-10 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl" style={{ backgroundColor: 'var(--primary-color)' }}>
                {published_content.header.title.charAt(0)}
              </div>
            )}
            <span className="font-display font-bold text-xl hidden sm:block">
              {published_content.header.title}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            {['Home', 'About', 'Facilities', 'Gallery', 'Admission'].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`}
                className="font-medium text-slate-600 hover:text-blue-600 transition-colors"
                style={{ '--hover-color': 'var(--primary-color)' } as any}
              >
                {item}
              </a>
            ))}
            <button 
              className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold shadow-lg hover:shadow-blue-200 transition-all hover:-translate-y-0.5"
              style={{ backgroundColor: 'var(--primary-color)' }}
            >
              Portal Login
            </button>
          </div>

          <button className="md:hidden p-2" onClick={() => setIsMenuOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </nav>

      {/* --- Mobile Menu --- */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-50 bg-white md:hidden"
          >
            <div className="p-6 flex justify-between items-center border-bottom">
              <span className="font-display font-bold text-xl">{published_content.header.title}</span>
              <button onClick={() => setIsMenuOpen(false)}><X className="w-6 h-6" /></button>
            </div>
            <div className="p-6 flex flex-col gap-6">
              {['Home', 'About', 'Facilities', 'Gallery', 'Admission'].map((item) => (
                <a 
                  key={item} 
                  href={`#${item.toLowerCase()}`}
                  className="text-2xl font-bold"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item}
                </a>
              ))}
              <button 
                className="w-full py-4 rounded-2xl bg-blue-600 text-white font-bold text-lg"
                style={{ backgroundColor: 'var(--primary-color)' }}
              >
                Portal Login
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Hero Section --- */}
      <section id="home" className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={published_content.hero.banner_url || "https://picsum.photos/seed/school/1920/1080"} 
            alt="Hero" 
            className="w-full h-full object-cover scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 to-slate-900/40" />
        </div>

        <div className="section-padding relative z-10 text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <h1 className="text-5xl md:text-7xl lg:text-8xl mb-6 leading-[1.1]">
              {published_content.hero.heading}
            </h1>
            <p className="text-xl md:text-2xl text-slate-200 mb-10 font-light leading-relaxed">
              {published_content.hero.subheading}
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                className="px-8 py-4 rounded-2xl bg-blue-600 text-white font-bold text-lg shadow-2xl flex items-center gap-2 group"
                style={{ backgroundColor: 'var(--primary-color)' }}
              >
                {published_content.hero.cta_text}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="px-8 py-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold text-lg hover:bg-white/20 transition-all">
                Explore Campus
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* --- About Section --- */}
      <section id="about" className="section-padding grid md:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-4xl md:text-5xl mb-8">About Our Institution</h2>
          <div 
            className="prose prose-lg text-slate-600 mb-8"
            dangerouslySetInnerHTML={{ __html: published_content.about.content }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {published_content.highlights.map((highlight, idx) => (
              <div key={idx} className="flex items-center gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <CheckCircle className="w-5 h-5 text-blue-600" style={{ color: 'var(--primary-color)' }} />
                <span className="font-semibold text-slate-700">{highlight}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <div className="absolute -inset-4 bg-blue-600/10 rounded-[32px] -rotate-2" style={{ backgroundColor: 'color-mix(in srgb, var(--primary-color), transparent 90%)' }} />
          <img 
            src={published_content.about.image_url || "https://picsum.photos/seed/about/800/1000"} 
            alt="About" 
            className="relative rounded-[32px] shadow-premium w-full aspect-[4/5] object-cover"
            referrerPolicy="no-referrer"
          />
        </motion.div>
      </section>

      {/* --- Facilities Section --- */}
      <section id="facilities" className="bg-slate-50">
        <div className="section-padding">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-4xl md:text-5xl mb-4">World-Class Facilities</h2>
            <p className="text-slate-600 text-lg">We provide the best environment for holistic growth and academic excellence.</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {published_content.facilities.filter(f => f.enabled).map((facility, idx) => (
              <motion.div
                key={facility.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="bg-white p-8 rounded-[24px] shadow-sm border border-slate-100 text-center group transition-all hover:shadow-premium"
              >
                <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors" style={{ backgroundColor: 'color-mix(in srgb, var(--primary-color), transparent 90%)' }}>
                  <IconComponent name={facility.icon} className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-800">{facility.label}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- Gallery Section --- */}
      <section id="gallery" className="section-padding">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-5xl mb-4">Life at {published_content.header.title}</h2>
            <p className="text-slate-600 text-lg">Capturing moments of learning, joy, and achievement.</p>
          </div>
          <button className="px-6 py-3 rounded-xl border border-slate-200 font-bold hover:bg-slate-50 transition-colors">
            View All Media
          </button>
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {gallery.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className="relative group overflow-hidden rounded-3xl"
            >
              <img 
                src={item.image_url} 
                alt={item.caption} 
                className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                <p className="text-white font-medium">{item.caption}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* --- Admission Form Section --- */}
      <section id="admission" className="bg-slate-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-600/10 blur-[120px] pointer-events-none" />
        
        <div className="section-padding grid lg:grid-cols-2 gap-16 items-center relative z-10">
          <div>
            <h2 className="text-4xl md:text-6xl mb-8 leading-tight">Start Your Child's Journey Today</h2>
            <p className="text-xl text-slate-400 mb-12 leading-relaxed">
              Join our community of learners and achievers. Fill out the form, and our admissions team will get in touch with you shortly.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                  <Phone className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-500 uppercase tracking-widest font-bold">Call Us</p>
                  <p className="text-lg font-medium">{published_content.contact.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                  <Mail className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-500 uppercase tracking-widest font-bold">Email Us</p>
                  <p className="text-lg font-medium">{published_content.contact.email}</p>
                </div>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-[32px] p-8 md:p-12 text-slate-900 shadow-2xl"
          >
            <h3 className="text-3xl mb-8">Enquiry Form</h3>
            <form className="space-y-6" onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const values = Object.fromEntries(formData.entries());
              
              try {
                const { error } = await supabase
                  .from('website_enquiries')
                  .insert({ 
                    school_id: settings.school_id, 
                    form_data: values 
                  });
                
                if (error) throw error;
                alert('Enquiry submitted successfully! Our team will contact you soon.');
                (e.target as HTMLFormElement).reset();
              } catch (err) {
                console.error('Error submitting enquiry:', err);
                alert('Failed to submit enquiry. Please try again later.');
              }
            }}>
              {published_content.form_config.filter(f => f.enabled).map((field) => (
                <div key={field.id}>
                  <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
                    {field.label}
                  </label>
                  <input 
                    name={field.id}
                    required
                    type="text" 
                    placeholder={`Enter ${field.label.toLowerCase()}`}
                    className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all"
                  />
                </div>
              ))}
              <button 
                type="submit"
                className="w-full py-5 rounded-2xl bg-blue-600 text-white font-bold text-lg shadow-xl hover:shadow-blue-200 transition-all active:scale-[0.98]"
                style={{ backgroundColor: 'var(--primary-color)' }}
              >
                Submit Enquiry
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer className="bg-white border-t border-slate-100">
        <div className="section-padding grid md:grid-cols-4 gap-12">
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl" style={{ backgroundColor: 'var(--primary-color)' }}>
                {published_content.header.title.charAt(0)}
              </div>
              <span className="font-display font-bold text-2xl">
                {published_content.header.title}
              </span>
            </div>
            <p className="text-slate-500 text-lg max-w-sm mb-8">
              {published_content.footer.text}
            </p>
            <div className="flex gap-4">
              {/* Social Icons Placeholder */}
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors cursor-pointer">
                  <div className="w-4 h-4 bg-current rounded-sm" />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Quick Links</h4>
            <ul className="space-y-4 text-slate-500 font-medium">
              <li><a href="#home" className="hover:text-blue-600 transition-colors">Home</a></li>
              <li><a href="#about" className="hover:text-blue-600 transition-colors">About Us</a></li>
              <li><a href="#facilities" className="hover:text-blue-600 transition-colors">Facilities</a></li>
              <li><a href="#gallery" className="hover:text-blue-600 transition-colors">Gallery</a></li>
              <li><a href="#admission" className="hover:text-blue-600 transition-colors">Admissions</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Contact Us</h4>
            <ul className="space-y-4 text-slate-500 font-medium">
              <li className="flex gap-3">
                <MapPin className="w-5 h-5 shrink-0 text-blue-600" style={{ color: 'var(--primary-color)' }} />
                <span>{published_content.contact.address}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="w-5 h-5 shrink-0 text-blue-600" style={{ color: 'var(--primary-color)' }} />
                <span>{published_content.contact.phone}</span>
              </li>
              <li className="flex gap-3">
                <Mail className="w-5 h-5 shrink-0 text-blue-600" style={{ color: 'var(--primary-color)' }} />
                <span>{published_content.contact.email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8 border-t border-slate-100 text-center text-slate-400 text-sm">
          © {new Date().getFullYear()} {published_content.header.title}. Powered by VidyaSetu AI.
        </div>
      </footer>
    </div>
  );
}
