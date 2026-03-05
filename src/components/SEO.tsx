import { useEffect } from 'react';

interface SEOProps {
  title: string;
  description?: string;
  image?: string;
  url?: string;
}

export default function SEO({ title, description, image, url }: SEOProps) {
  useEffect(() => {
    document.title = `${title} | Love Bydgoszcz`;
    
    const updateMetaTag = (name: string, content: string, attribute = 'name') => {
      let tag = document.querySelector(`meta[${attribute}="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    if (description) {
      updateMetaTag('description', description);
      updateMetaTag('og:description', description, 'property');
    }
    
    updateMetaTag('og:title', title, 'property');
    
    if (image) {
      updateMetaTag('og:image', image, 'property');
    }
    
    if (url) {
      updateMetaTag('og:url', url, 'property');
    }
  }, [title, description, image, url]);

  return null;
}
