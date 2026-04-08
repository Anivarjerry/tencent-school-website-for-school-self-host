import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import PublicWebsite from './components/PublicWebsite'; // Make sure this exists
import Loader from './components/Loader';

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
        
        // Sahi subdomain detection logic
        if (hostname === mainDomain || hostname.includes('vercel.app') || hostname === 'localhost') {
          // Default slug agar koi subdomain na ho
          slug = 'main'; 
        } else {
          // Subdomain nikalna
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
        <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>School Not Found</h1>
        <p style={{ color: '#64748b' }}>The school website you're looking for was not found or has not been published yet.</p>
      </div>
    );
  }

  return <PublicWebsite data={websiteData} />;
}

export default App;
