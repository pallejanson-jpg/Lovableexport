
import { BUILDING_IMAGES, NORDIC_CITIES } from './constants';

export const getRandomImage = (id: string | number) => {
    if (!id) {
        // Fallback to a default image if no ID is provided
        return `https://picsum.photos/seed/default/600/400`;
    }
    // Use the ID as a seed for a consistent "random" image from picsum.photos
    return `https://picsum.photos/seed/${id}/600/400`;
};

export const getRandomizedCoordinates = () => {
    const city = NORDIC_CITIES[Math.floor(Math.random() * NORDIC_CITIES.length)];
    const latOffset = (Math.random() - 0.5) * 0.1; 
    const lngOffset = (Math.random() - 0.5) * 0.1;
    return {
        lat: city.lat + latOffset,
        lng: city.lng + lngOffset
    };
};
