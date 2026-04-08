-- VIDYASETU AI: SUPABASE SCHEMA REFERENCE

-- 1. Table: website_settings
CREATE TABLE website_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL,
  subdomain_slug TEXT UNIQUE NOT NULL,
  core_config JSONB NOT NULL DEFAULT '{
    "theme_id": "default",
    "primary_color": "#2563eb",
    "font_family": "Outfit"
  }',
  published_content JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Table: website_gallery
CREATE TABLE website_gallery (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Table: website_notices
CREATE TABLE website_notices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL,
  title TEXT NOT NULL,
  content TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Table: website_enquiries (For the Admission Form)
CREATE TABLE website_enquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL,
  form_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_enquiries ENABLE ROW LEVEL SECURITY;

-- Public Read Access Policies
CREATE POLICY "Public read access for settings" ON website_settings FOR SELECT USING (true);
CREATE POLICY "Public read access for gallery" ON website_gallery FOR SELECT USING (true);
CREATE POLICY "Public read access for notices" ON website_notices FOR SELECT USING (true);

-- Public Insert Access for Enquiries
CREATE POLICY "Public insert access for enquiries" ON website_enquiries FOR INSERT WITH CHECK (true);
