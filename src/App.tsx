import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { 
  Globe, Layout, Eye, History, Save, Send, AlertCircle, Loader2, Grid, Calendar,
  Monitor, Smartphone, ExternalLink, Info, CheckCircle, ArrowRight,
  Trophy, Book, FlaskConical, Cpu, Bus, Home, Music, Sun, Camera, Coffee, Leaf,
  Phone, Mail, MapPin, ChevronRight
} from 'lucide-react';

// --- Icons Mapping for Facilities ---
const IconMap: any = { Monitor, Trophy, Book, FlaskConical, Cpu, Bus, Home, Music, Sun, Camera, Coffee, Leaf };

// --- internal Loader Component ---
const Loader = () => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '1rem', background: '#f8fafc' }}>
    <Loader2 className="animate-spin" size={40} style={{ color: '#10b981' }} />
    <p style={{ color: '#64748b', fontWeight: 600, fontSize: '1.125rem' }}>Loading Institutional Portal...</p>
  </div>
);

function App() {
  const [loading, setLoading] = useState(true);
  const [websiteData, setWebsiteData] = useState<any>(null);
  const [gallery, setGallery] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    const initPortal = async () => {
      try {
        const hostname = window.location.hostname;
        const mainDomain = import.meta.env.VITE_MAIN_DOMAIN || 'vidyasetuai.com';
        
        let slug = '';
        if (hostname === mainDomain || hostname.includes('vercel.app') || hostname === 'localhost') {
          slug = 'main'; 
        } else {
          slug = hostname.replace(`.${mainDomain}`, '').split('.')[0];
        }

        if (slug === 'main' || !slug) {
          setError(true);
          setLoading(false);
          return;
        }

        // 1. Fetch Website Settings
        const { data: settings, error: sError } = await supabase
          .from('website_settings')
          .select('*')
          .eq('subdomain_slug', slug)
          .single();

        if (sError || !settings) {
          setError(true);
        } else {
          setWebsiteData(settings);
          
          // 2. Fetch School specific Gallery & Notices
          const schoolId = settings.school_id;
          const [galRes, noticeRes] = await Promise.all([
            supabase.from('website_gallery').select('*').eq('school_id', schoolId).order('order_index'),
            supabase.from('website_notices').select('*').eq('school_id', schoolId).eq('is_active', true).order('created_at', { ascending: false })
          ]);
          
          if (galRes.data) setGallery(galRes.data);
          if (noticeRes.data) setNotices(noticeRes.data);
        }
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    initPortal();
  }, []);

  if (loading) return <Loader />;

  if (error || !websiteData) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', textAlign: 'center', padding: '2rem', background: '#f8fafc' }}>
        <AlertCircle size={64} color="#ef4444" style={{ marginBottom: '1.5rem' }} />
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#1e293b' }}>School Portal Not Found</h1>
        <p style={{ color: '#64748b', fontSize: '1.125rem', maxWidth: '500px' }}>This school website has not been published or the subdomain is incorrect.</p>
        <a href={`https://${import.meta.env.VITE_MAIN_DOMAIN || 'vidyasetuai.com'}`} style={{ marginTop: '2.5rem', padding: '1rem 2rem', background: '#10b981', color: 'white', fontWeight: 800, borderRadius: '12px', textDecoration: 'none', boxShadow: '0 10px 15px -3px rgba(16, 185, 129, 0.3)' }}>Go to Main Website</a>
      </div>
    );
  }

  const config = websiteData.published_content ? websiteData.core_config : websiteData.draft_content;
  const content = websiteData.published_content || websiteData.draft_content;

  return (
    <div style={{ fontFamily: `${config?.font_family || 'Inter'}, sans-serif`, color: '#1e293b', backgroundColor: '#ffffff' }}>
      
      {/* --- HEADER --- */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 8%', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0, zHeindex: 1000 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {content?.header?.logo_url && <img src={content.header.logo_url} style={{ height: '48px', width: '48px', objectFit: 'contain', borderRadius: '10px' }} />}
          <span style={{ fontWeight: 900, fontSize: '1.5rem', letterSpacing: '-0.025em' }}>{content?.header?.title}</span>
        </div>
        <nav style={{ display: 'flex', gap: '2rem', fontWeight: 700, color: '#64748b' }}>
          {['Home', 'About', 'Facilities', 'Gallery', 'Notices', 'Contact'].map(item => (
            <a key={item} href={`#${item.toLowerCase()}`} style={{ textDecoration: 'none', color: 'inherit', transition: '0.2s' }}>{item}</a>
          ))}
        </nav>
      </header>

      {/* --- HERO SECTION --- */}
      <section id="home" style={{ position: 'relative', minHeight: '85vh', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem', backgroundColor: '#0f172a', overflow: 'hidden' }}>
        {content?.hero?.banner_url && (
          <img src={content.hero.banner_url} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.5 }} />
        )}
        <div style={{ position: 'relative', zIndex: 10, maxWidth: '900px', color: 'white' }}>
          <h1 style={{ fontSize: '4.5rem', fontWeight: 900, marginBottom: '1.5rem', lineHeight: 1.1 }}>{content?.hero?.heading}</h1>
          <p style={{ fontSize: '1.5rem', color: '#e2e8f0', marginBottom: '2.5rem', fontWeight: 500, opacity: 0.9 }}>{content?.hero?.subheading}</p>
          <a href="#contact" style={{ padding: '1.25rem 3rem', borderRadius: '9999px', background: config?.primary_color || '#10b981', color: 'white', fontWeight: 800, fontSize: '1.25rem', textDecoration: 'none', display: 'inline-block', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)' }}>
            {content?.hero?.cta_text || 'Enquiry Now'}
          </a>
        </div>
      </section>

      {/* --- ABOUT SECTION --- */}
      <section id="about" style={{ padding: '8rem 10%', background: 'white' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '5rem', alignItems: 'center' }}>
          <div>
            <span style={{ color: config?.primary_color, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.875rem' }}>Our Legacy</span>
            <h2 style={{ fontSize: '3rem', fontWeight: 900, marginTop: '1rem', marginBottom: '2rem' }}>About Our Institution</h2>
            <div dangerouslySetInnerHTML={{ __html: content?.about?.content }} style={{ fontSize: '1.125rem', lineHeight: 1.8, color: '#475569' }} />
            <div style={{ marginTop: '2.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {(content?.highlights || []).map((h: string, i: number) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700 }}>
                  <CheckCircle size={20} color={config?.primary_color} />
                  {h}
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: 'relative' }}>
            {content?.about?.image_url && (
              <img src={content.about.image_url} style={{ width: '100%', borderRadius: '32px', boxShadow: '0 30px 60px -12px rgba(0,0,0,0.15)' }} />
            )}
            <div style={{ position: 'absolute', bottom: '-2rem', left: '-2rem', background: config?.primary_color, padding: '2rem', borderRadius: '24px', color: 'white', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
               <h4 style={{ fontSize: '2rem', fontWeight: 900, margin: 0 }}>25+</h4>
               <p style={{ fontWeight: 700, margin: 0, opacity: 0.8 }}>Years of Excellence</p>
            </div>
          </div>
        </div>
      </section>

      {/* --- FACILITIES --- */}
      <section id="facilities" style={{ padding: '8rem 10%', background: '#f8fafc' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h2 style={{ fontSize: '3rem', fontWeight: 900 }}>World-Class Facilities</h2>
          <p style={{ color: '#64748b', fontSize: '1.25rem', fontWeight: 500 }}>Empowering students with the best resources.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '2rem' }}>
          {(content?.facilities || []).filter((f: any) => f.enabled).map((f: any) => {
            const Icon = IconMap[f.icon] || Info;
            return (
              <div key={f.id} style={{ background: 'white', padding: '2.5rem', borderRadius: '24px', border: '1px solid #e2e8f0', textAlign: 'center', transition: '0.3s' }}>
                <div style={{ background: `${config?.primary_color}15`, color: config?.primary_color, width: '64px', height: '64px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                  <Icon size={32} />
                </div>
                <h4 style={{ fontWeight: 800, fontSize: '1.125rem' }}>{f.label}</h4>
              </div>
            );
          })}
        </div>
      </section>

      {/* --- GALLERY --- */}
      <section id="gallery" style={{ padding: '8rem 10%' }}>
         <h2 style={{ fontSize: '3rem', fontWeight: 900, textAlign: 'center', marginBottom: '4rem' }}>Campus Gallery</h2>
         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {gallery.map((img: any) => (
              <div key={img.id} style={{ borderRadius: '20px', overflow: 'hidden', height: '250px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
                <img src={img.image_url} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: '0.5s cursor' }} />
              </div>
            ))}
         </div>
      </section>

      {/* --- CONTACT & ENQUIRY --- */}
      <section id="contact" style={{ padding: '8rem 10%', background: '#0f172a', color: 'white' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '6rem' }}>
          <div>
            <h2 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '2rem' }}>Get In Touch</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
               <div style={{ display: 'flex', gap: '1.5rem' }}>
                 <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '15px' }}><Phone /></div>
                 <div><p style={{ opacity: 0.6, margin: 0 }}>Phone</p><p style={{ fontWeight: 700, fontSize: '1.25rem' }}>{content?.contact?.phone}</p></div>
               </div>
               <div style={{ display: 'flex', gap: '1.5rem' }}>
                 <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '15px' }}><Mail /></div>
                 <div><p style={{ opacity: 0.6, margin: 0 }}>Email</p><p style={{ fontWeight: 700, fontSize: '1.25rem' }}>{content?.contact?.email}</p></div>
               </div>
               <div style={{ display: 'flex', gap: '1.5rem' }}>
                 <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '15px' }}><MapPin /></div>
                 <div><p style={{ opacity: 0.6, margin: 0 }}>Address</p><p style={{ fontWeight: 700, fontSize: '1.25rem' }}>{content?.contact?.address}</p></div>
               </div>
            </div>
          </div>
          
          <div style={{ background: 'white', padding: '3rem', borderRadius: '32px', color: '#1e293b' }}>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>Online Enquiry</h3>
            <div style={{ display: 'grid', gap: '1.5rem' }}>
               <input placeholder="Student Name" style={{ padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none' }} />
               <input placeholder="Contact Number" style={{ padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none' }} />
               <select style={{ padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none' }}>
                  <option>Select Class</option>
                  <option>Nursery - 10th</option>
               </select>
               <textarea placeholder="Your Query" rows={4} style={{ padding: '1rem', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none' }} />
               <button style={{ background: config?.primary_color, color: 'white', padding: '1.25rem', borderRadius: '12px', fontWeight: 800, border: 'none', cursor: 'pointer' }}>Submit Application</button>
            </div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer style={{ padding: '3rem 5%', background: '#020617', color: '#64748b', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <p style={{ fontWeight: 600 }}>{content?.footer?.text}</p>
        <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>Powered by VidyaSetu AI Digital School Infrastructure</p>
      </footer>

    </div>
  );
}

export default App;
