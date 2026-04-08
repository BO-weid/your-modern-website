import { useEffect } from 'react';

interface SchemaJsonLdProps {
  schema: Record<string, unknown> | Record<string, unknown>[];
}

/**
 * SchemaJsonLd - Injects JSON-LD structured data into the document head.
 * Used for SEO and GSEO (Generative Search Engine Optimization).
 * 
 * Usage:
 *   <SchemaJsonLd schema={mySchema} />
 *   <SchemaJsonLd schema={[schema1, schema2]} />
 */
const SchemaJsonLd = ({ schema }: SchemaJsonLdProps) => {
  useEffect(() => {
    const schemas = Array.isArray(schema) ? schema : [schema];
    const scripts: HTMLScriptElement[] = [];

    schemas.forEach((s) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(s);
      document.head.appendChild(script);
      scripts.push(script);
    });

    return () => {
      scripts.forEach((script) => {
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      });
    };
  }, [schema]);

  return null;
};

export default SchemaJsonLd;
