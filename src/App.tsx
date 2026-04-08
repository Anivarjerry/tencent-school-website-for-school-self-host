import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { 
  Globe, Layout, Eye, History, Save, Send, AlertCircle, Loader2, Grid, Calendar,
  Monitor, Smartphone, ExternalLink, Info, CheckCircle, ArrowRight,
  Trophy, Book, FlaskConical, Cpu, Bus, Home, Music, Sun, Camera, Coffee, Leaf
} from 'lucide-react';

// --- internal Loader Component ---
const Loader = () => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '1rem' }}>
    <Loader2 className="animate-spin" size={32} style={{ color: '#10b981' }} />
    <p style={{ color: '#64748b', fontWeight: 500 }}>Loading Website...</p>
  </div>
);

// --- Main App Component ---
function App() {
  const [loading, setLoading] = useState(true);
  const [websiteData, setWebsiteData] = useState<any>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchWebsite = async () => {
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

        const { data, error: fetchError } = await supabase
          .from('website_settings')
          .select('*')
          .eq('subdomain_slug', slug)
          .single();

        if (fetchError || !data) {
          setError(true);
        } else {
          setWebsiteData(data);
        }
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchWebsite();
  }, []);

  if (loading) return <Loader />;

  if (error || !websiteData) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', textAlign: 'center', padding: '2rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#0f172a' }}>School Not Found</h1>
        <p style={{ color: '#64748b', fontSize: '1.125rem' }}>The school website you're looking for was not found or has not been published yet.</p>
        <a href={`https://${import.meta.env.VITE_MAIN_DOMAIN || 'vidyasetuai.com'}`} style={{ marginTop: '2rem', color: '#10b981', fontWeight: 700, textDecoration: 'none' }}>Go to Main Website</a>
      </div>
    );
  }

  // --- Render Website (Dyanmic Theme) ---
  const config = websiteData.published_content ? websiteData.core_config : websiteData.draft_content;
  const content = websiteData.published_content || websiteData.draft_content;

  return (
    <div style={{ fontFamily: `${config?.font_family || 'Inter'}, sans-serif` }}>
      {/* Header */}
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 5%', background: 'white', borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {content?.header?.logo_url && <img src={content.header.logo_url} style={{ height: '40px' }} />}
          <span style={{ fontWeight: 800, fontSize: '1.25rem' }}>{content?.header?.title || 'School Name'}</span>
        </div>
        <nav style={{ display: 'flex', gap: '1.5rem', fontWeight: 700, color: '#475569' }}>
          <a href="#" style={{ color: config?.primary_color }}>Home</a>
          <a href="#about">About</a>
          <a href="#facilities">Facilities</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      {/* Hero */}
      <section style={{ padding: '5rem 5%', textAlign: 'center', backgroundColor: '#0f172a', color: 'white', position: 'relative', overflow: 'hidden' }}>
        {content?.hero?.banner_url && <img src={content.hero.banner_url} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }} />}
        <div style={{ position: 'relative', zIndex: 10 }}>
          <h1 style={{ fontSize: '3.5rem', fontWeight: 900, marginBottom: '1rem' }}>{content?.hero?.heading}</h1>
          <p style={{ fontSize: '1.25rem', opacity: 0.9, marginBottom: '2rem' }}>{content?.hero?.subheading}</p>
          <button style={{ padding: '1rem 2.5rem', borderRadius: '50px', background: config?.primary_color, color: 'white', border: 'none', fontWeight: 800, cursor: 'pointer' }}>
            {content?.hero?.cta_text || 'Enrol Now'}
          </button>
        </div>
      </section>

      {/* About */}
      <section id="about" style={{ padding: '5rem 5%', background: 'white' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1.5rem' }}>Our Mission</h2>
            <div dangerouslySetInnerHTML={{ __html: content?.about?.content }} style={{ lineHeight: 1.7, color: '#475569' }} />
          </div>
          {content?.about?.image_url && <img src={content.about.image_url} style={{ width: '100%', borderRadius: '20px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }} />}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#0f172a', color: 'white', padding: '3rem 5%', textAlign: 'center' }}>
        <p>{content?.footer?.text || `© ${new Date().getFullYear()} School Portal`}</p>
      </footer>
    </div>
  );
}

export default App;
