export interface CoreConfig {
  theme_id: string;
  primary_color: string;
  font_family: string;
}

export interface WebsiteSettings {
  id: string;
  school_id: string;
  subdomain_slug: string;
  core_config: CoreConfig;
  published_content: {
    header: {
      title: string;
      logo_url: string;
    };
    hero: {
      heading: string;
      subheading: string;
      banner_url: string;
      cta_text: string;
    };
    about: {
      content: string;
      image_url: string;
    };
    highlights: string[];
    facilities: {
      id: string;
      label: string;
      icon: string;
      enabled: boolean;
    }[];
    form_config: {
      id: string;
      label: string;
      enabled: boolean;
    }[];
    contact: {
      phone: string;
      email: string;
      address: string;
      map_url: string;
    };
    footer: {
      text: string;
    };
  };
}

export interface GalleryItem {
  id: string;
  school_id: string;
  image_url: string;
  caption: string;
}

export interface Notice {
  id: string;
  school_id: string;
  title: string;
  content: string;
  is_active: boolean;
  created_at: string;
}
