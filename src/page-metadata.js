import content from "./content.json" with { type: "json" };

const homepageTitle = `${content.site.name} · ${content.site.tagline}`;

export function getPageMetadata(route, meta) {
  if (meta.errorStatus === 500) {
    return { title: "Server error · Dishari" };
  }

  if (!route) {
    return { title: "Page not found · Dishari" };
  }

  return {
    title: meta.title ?? homepageTitle,
    canonicalUrl: meta.canonicalUrl,
    ogUrl: meta.ogUrl,
  };
}
