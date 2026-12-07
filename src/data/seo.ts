import { absoluteUrl } from '../config/site';
import {
  productPath,
  offerFor,
  type Product,
  type ProductImage,
} from './products';
import { priceMajor, type StoreOffer } from './product-links';
import { showNumericPrices } from './price-status';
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
 * The offer a record actually has — only while the price snapshot is current.
 *
 * Google's Product guidance asks for an offer, a review or a rating. This site
 * has no reviews of its own and will not invent one, and while the recorded
 * snapshot cannot be refreshed it has no current price or availability either,
 * so it publishes neither: an `Offer` without a truthful price would be exactly
 * the unsupported assertion this release removes. The `Product` node itself
 * stays (name, description, image, url, sku, brand) because those facts do not
 * decay.
 *
 * Consequence, reported rather than hidden: product rich results (merchant
 * listing / price snippets) are not eligible until an offer returns. That is
 * the honest trade — a missing rich result costs less than a wrong price.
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
      ...(offer && showNumericPrices ? { offers: offerSchema(offer) } : {}),
    },
  };
}
