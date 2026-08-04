'use client';

import { useState } from 'react';
import PortfolioCategory from './PortfolioCategory';
import GalleryOverlay from './GalleryOverlay';

export default function PortfolioShowcase({ displayCategories, allWorks }) {
    const [activeGallery, setActiveGallery] = useState(null); // { name, works }

    const handleCardClick = (cat) => {
        if (!cat || !cat.id) return;
        
        // Find works matching parent category or subcategory id
        const works = allWorks.filter(w => 
            w.subcategory_id === cat.id || 
            (w.category_id === cat.id && !w.subcategory_id)
        ).sort((a, b) => a.order - b.order);

        setActiveGallery({ name: cat.name, works });
    };

    return (
        <div style={{ width: '100%' }}>
            {/* Categories cards grid */}
            <div className="card-grid">
                {displayCategories.map((cat, index) => {
                    const previewWorks = allWorks.filter(w => 
                        w.subcategory_id === cat.id || 
                        (w.category_id === cat.id && !w.subcategory_id)
                    ).sort((a, b) => a.order - b.order).slice(0, 4);

                    return (
                        <PortfolioCategory
                            key={cat.id}
                            index={index}
                            slug={cat.slug}
                            title={cat.name}
                            previewImages={previewWorks.map(w => w.image_path)}
                            onClick={() => handleCardClick(cat)}
                        />
                    );
                })}
            </div>

            {/* Popup portal displaying the 3D scroll stacking gallery */}
            {activeGallery && activeGallery.works.length > 0 && (
                <GalleryOverlay
                    works={activeGallery.works}
                    subcatName={activeGallery.name}
                    onClose={() => setActiveGallery(null)}
                />
            )}
        </div>
    );
}
