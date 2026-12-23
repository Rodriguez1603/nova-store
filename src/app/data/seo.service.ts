import { DOCUMENT, inject, Injectable } from '@angular/core';
import { Meta, MetaDefinition, Title } from '@angular/platform-browser';

export interface PageInfo {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'product';
  index?: boolean;
  schema?: object;
}

const siteName = 'NOVA Store';
const defaultImage = '/assets/nova-store..png';

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  update(page: PageInfo) {
    const origin = this.document.location.origin;
    const url = origin + page.path;
    const image = new URL(page.image ?? defaultImage, origin).href;
    const description = page.description.length > 160 ? page.description.slice(0, 157).trimEnd() + '…' : page.description;

    this.title.setTitle(page.title);
    const tags: MetaDefinition[] = [
      { name: 'description', content: description },
      { name: 'robots', content: page.index === false ? 'noindex, nofollow' : 'index, follow' },
      { property: 'og:site_name', content: siteName },
      { property: 'og:locale', content: 'es_GT' },
      { property: 'og:type', content: page.type ?? 'website' },
      { property: 'og:title', content: page.title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: image },
      { name: 'twitter:card', content: 'summary_large_image' },
    ];
    tags.forEach(tag => this.meta.updateTag(tag));

    this.setCanonical(url);
    this.setSchema(page.schema);
  }

  private setCanonical(url: string) {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }

  private setSchema(schema?: object) {
    this.document.getElementById('page-schema')?.remove();
    if (!schema) return;
    const script = this.document.createElement('script');
    script.id = 'page-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schema);
    this.document.head.appendChild(script);
  }
}
