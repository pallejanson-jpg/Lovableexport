
import { NORDIC_CITIES } from './constants';

export const getRandomImage = (id: string | number) => {
    if (!id) {
        // Fallback to a default image if no ID is provided
        return `https://picsum.photos/seed/default/600/400`;
    }
    // Use the ID as a seed for a consistent "random" image from picsum.photos
    return `https://picsum.photos/seed/${id}/600/400`;
};

export const getRandomizedCoordinates = () => {
    // Select a random city from the predefined list
    const city = NORDIC_CITIES[Math.floor(Math.random() * NORDIC_CITIES.length)];
    
    // Add a small random offset to make the location unique but still near the city
    const latOffset = (Math.random() - 0.5) * 0.1; // ~5.5 km
    const lngOffset = (Math.random() - 0.5) * 0.2; // ~11 km at this latitude

    return {
        lat: city.lat + latOffset,
        lng: city.lng + lngOffset
    };
};
