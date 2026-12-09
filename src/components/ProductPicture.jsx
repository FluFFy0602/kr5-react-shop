// <picture> with WebP and JPEG in two sizes: the browser picks the file by card width
export default function ProductPicture({ item, className, sizes, eager = false, large = false }) {
  const base = `images/products/${item.id}`;
  const widths = large ? [800, 1200] : [480, 800];
  const srcSet = (ext) => widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(', ');

  return (
    <picture>
      <source type="image/webp" srcSet={srcSet('webp')} sizes={sizes} />
      <img
        className={className}
        src={`${base}-${widths[0]}.jpg`}
        srcSet={srcSet('jpg')}
        sizes={sizes}
        width={widths[0]}
        height={Math.round((widths[0] * 10) / 16)}
        alt={item.alt || item.title}
        decoding="async"
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
      />
    </picture>
  );
}
