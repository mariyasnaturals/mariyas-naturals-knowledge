import { absoluteUrl } from '../config/site';
import {
  productPath,
  offerFor,
  type Product,
  type ProductImage,
} from './products';
import { priceMajor, type StoreOffer } from './product-links';
import type { Locale } from '../i18n';
export const socialImage = (image: ProductImage | undefined, lang: Locale) =>
  image
    ? {
        src: image.src,
        width: image.width,
        height: image.height,
        alt: image.alt[lang],
      }
    : undefined;
export function collectionSchema(products: readonly Product[], lang: Locale) {
  return {
    '@type': 'CollectionPage',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListElement: products.map((product, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: product.name[lang],
        url: absoluteUrl(productPath(lang, product)),
      })),
    },
  };
}
/**
 * The offer a record actually has.
 *
 * Google's Product guidance asks for an offer, a review or a rating. This site
 * has no reviews of its own and will not invent one, so the offer is the only
 * honest route — and it is only published when the store record behind it was
 * captured: the exact product URL, the store's own price on the date it was
 * read, and the availability observed at the same moment. The page prints the
 * same price and the same date, so the markup can never claim more than a
 * reader can see. The seller is the store; this site never presents itself as
 * the merchant.
 */
export function offerSchema(offer: StoreOffer) {
  return {
    '@type': 'Offer',
    url: offer.url,
    priceCurrency: offer.currency,
    price: priceMajor(offer),
    availability: offer.inStock
      ? 'https://schema.org/InStock'
      : 'https://schema.org/OutOfStock',
    seller: {
      '@type': 'Organization',
      name: 'Mariyas Naturals',
      url: 'https://www.mariyasnaturals.com/',
    },
  };
}
export function productSchema(product: Product, lang: Locale) {
  const offer = offerFor(product);
  return {
    '@type': 'ItemPage',
    isBasedOn: product.sources[0]!.url,
    mainEntity: {
      '@type': 'Product',
      name: product.name[lang],
      description: product.description[lang],
      url: absoluteUrl(productPath(lang, product)),
      sku: product.sku,
      brand: { '@type': 'Brand', name: 'Mariyas Naturals' },
      ...(product.images.main
        ? { image: absoluteUrl(product.images.main.src) }
        : {}),
      ...(offer ? { offers: offerSchema(offer) } : {}),
    },
  };
}
