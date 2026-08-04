import Image from 'next/image';

/**
 * PortfolioCategory
 * Glass card shown in the work gallery grid.
 *
 * Props:
 *  - index          {number}   Position in the grid (0-based). First 4 cards get priority loading.
 *  - title          {string}   Category / subcategory name.
 *  - previewImages  {string[]} Up to 4 image paths (relative to /public).
 *  - onClick        {Function} Opens the GalleryOverlay for this category.
 */
export default function PortfolioCategory({ index = 0, title, previewImages, onClick }) {
    const isAdCreatives = Boolean(title && title.toLowerCase().includes('ad creative'));

    // Above-the-fold cards (first row) load eagerly; the rest are lazy.
    const isAboveFold = index < 4;

    return (
        <div
            className="glass-card"
            data-cursor="view"
            data-reveal="true"
            onClick={onClick}
            style={{ cursor: 'pointer' }}
            role="button"
            aria-label={`Open ${title} gallery`}
            tabIndex={0}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick?.()}
        >
            {previewImages && previewImages.length > 0 && (
                <div className="glass-card-preview">
                    {previewImages.slice(0, 4).map((src, i) => (
                        <Image
                            key={i}
                            src={src}
                            alt={`${title} preview ${i + 1}`}
                            width={72}
                            height={isAdCreatives ? 72 : 96}
                            sizes="72px"
                            // First card images eager; rest lazy. Within a card, only img[0] is eager.
                            loading={isAboveFold && i === 0 ? 'eager' : 'lazy'}
                            priority={isAboveFold && i === 0}
                            style={{
                                objectFit: 'cover',
                                borderRadius: '12px',
                                ...(isAdCreatives
                                    ? { aspectRatio: '1080 / 1080', width: 72, height: 72 }
                                    : { aspectRatio: '1080 / 1440' }),
                            }}
                        />
                    ))}
                </div>
            )}

            <div className="glass-card-content">
                <h3 className="h4 outfit">{title}</h3>
            </div>
        </div>
    );
}
