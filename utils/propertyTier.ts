import { Property } from '../types';

export interface TourHotspot {
  id: string;
  targetSceneIndex: number;
  label: string;
  azimuthDeg: number; // 0 to 360 degrees within the scene
  pitchDeg: number;   // -15 to +15 degrees vertically
}

export interface VirtualTourScene {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  initialYaw: number;
  hotspots: TourHotspot[];
}

/**
 * Determines whether a property qualifies as a Premium Listing eligible
 * for the 360-degree virtual tour experience.
 */
export const isPremiumListing = (property: Partial<Property> | undefined | null): boolean => {
  if (!property) return false;

  if (typeof property.isPremium === 'boolean') {
    return property.isPremium;
  }

  if (property.isFeatured || property.type === 'penthouse') {
    return true;
  }

  const price = Number(property.price || 0);
  if (property.listingType === 'buy' && price >= 10_000_000) {
    return true;
  }

  if (property.listingType === 'rent' && price >= 7_500) {
    return true;
  }

  return false;
};

const SCENE_LABEL_SETS: Record<string, { title: string; subtitle: string }[]> = {
  penthouse: [
    { title: 'Skyline Living Salon', subtitle: 'Main panoramic reception & floor-to-ceiling glazing' },
    { title: 'Architectural Dining & Lounge', subtitle: 'Bespoke millwork and entertainment gallery' },
    { title: 'Primary Suite Sanctuary', subtitle: 'Private corner exposure & custom dressing wing' },
    { title: 'Wraparound Terrace View', subtitle: 'Elevated outdoor entertaining deck' },
  ],
  house: [
    { title: 'Estate Arrival & Pavilion', subtitle: 'Architectural facade & landscaped grounds' },
    { title: 'Grand Great Room', subtitle: 'Double-height living room with natural light' },
    { title: 'Primary Bedroom Wing', subtitle: 'Serene retreat overlooking private gardens' },
    { title: 'Chef’s Kitchen & Terrace', subtitle: 'Indoor-outdoor culinary & pool deck' },
  ],
  apartment: [
    { title: 'Main Residence Gallery', subtitle: 'Sunlit open-plan reception & living area' },
    { title: 'Designer Living Lounge', subtitle: 'Curated furnishings and bespoke finishes' },
    { title: 'Primary Suite', subtitle: 'Quiet sanctuary with en-suite stone bath' },
    { title: 'Culinary Studio', subtitle: 'Integrated marble island & dining space' },
  ],
  loft: [
    { title: 'Open Loft Volume', subtitle: 'High-ceiling architectural expanse' },
    { title: 'Mezzanine & Lounge', subtitle: 'Exposed structure with gallery lighting' },
    { title: 'Private Sleeping Quarter', subtitle: 'Acoustic glass partition & custom wardrobe' },
    { title: 'Studio Kitchen', subtitle: 'Industrial-luxury culinary station' },
  ],
};

/**
 * Builds an ordered list of 360° panoramic scenes from the property's imagery,
 * linking adjacent rooms with spatial hotspots.
 */
export const getVirtualTourScenes = (property: Property): VirtualTourScene[] => {
  const uniqueImages = Array.from(
    new Set([property.imageUrl, ...(property.images || [])].filter(Boolean))
  );

  const labelSet = SCENE_LABEL_SETS[property.type] || SCENE_LABEL_SETS.house;

  return uniqueImages.map((img, index) => {
    const meta = labelSet[index % labelSet.length];
    const nextIdx = (index + 1) % uniqueImages.length;
    const prevIdx = (index - 1 + uniqueImages.length) % uniqueImages.length;

    const hotspots: TourHotspot[] = [];
    if (uniqueImages.length > 1) {
      const nextMeta = labelSet[nextIdx % labelSet.length];
      hotspots.push({
        id: `hs-next-${index}`,
        targetSceneIndex: nextIdx,
        label: nextMeta.title,
        azimuthDeg: 68,
        pitchDeg: -2,
      });

      if (uniqueImages.length > 2) {
        const prevMeta = labelSet[prevIdx % labelSet.length];
        hotspots.push({
          id: `hs-prev-${index}`,
          targetSceneIndex: prevIdx,
          label: prevMeta.title,
          azimuthDeg: 288,
          pitchDeg: 2,
        });
      }
    }

    return {
      id: `${property.id}-scene-${index}`,
      title: index === 0 ? meta.title : `${meta.title}`,
      subtitle: meta.subtitle,
      imageUrl: img,
      initialYaw: index === 0 ? 180 : 165,
      hotspots,
    };
  });
};
