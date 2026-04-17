/**
 * Geo Service
 * Provides Haversine distance calculation and bounding box filtering
 * for proximity-based tool search.
 */

/**
 * Calculate distance between two points using Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Convert degrees to radians
 */
const toRad = (deg) => deg * (Math.PI / 180);

/**
 * Calculate bounding box for a given center point and radius
 * Used as a fast pre-filter before applying precise Haversine
 * @param {number} lat - Center latitude
 * @param {number} lng - Center longitude
 * @param {number} radiusKm - Radius in kilometers
 * @returns {{ minLat, maxLat, minLng, maxLng }}
 */
const getBoundingBox = (lat, lng, radiusKm) => {
  const R = 6371; // Earth's radius in km

  const latDelta = radiusKm / R * (180 / Math.PI);
  const lngDelta = radiusKm / (R * Math.cos(toRad(lat))) * (180 / Math.PI);

  return {
    minLat: lat - latDelta,
    maxLat: lat + latDelta,
    minLng: lng - lngDelta,
    maxLng: lng + lngDelta,
  };
};

/**
 * Build a MongoDB GeoJSON $near query for tools
 * @param {number} lng - Longitude
 * @param {number} lat - Latitude
 * @param {number} maxDistanceKm - Maximum distance in km
 * @returns {Object} Mongoose query condition for coordinates field
 */
const buildGeoQuery = (lng, lat, maxDistanceKm) => {
  return {
    coordinates: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [parseFloat(lng), parseFloat(lat)],
        },
        $maxDistance: maxDistanceKm * 1000, // Convert km to meters
      },
    },
  };
};

/**
 * Sort tools by distance from a point using Haversine
 * @param {Array} tools - Array of tool documents with coordinates
 * @param {number} userLat - User latitude
 * @param {number} userLng - User longitude
 * @returns {Array} Tools with added distance field, sorted by distance
 */
const sortByDistance = (tools, userLat, userLng) => {
  return tools
    .map((tool) => {
      const toolObj = tool.toObject ? tool.toObject() : { ...tool };
      const [toolLng, toolLat] = toolObj.coordinates?.coordinates || [0, 0];
      toolObj.distance = haversineDistance(userLat, userLng, toolLat, toolLng);
      toolObj.distance = Math.round(toolObj.distance * 10) / 10; // Round to 1 decimal
      return toolObj;
    })
    .sort((a, b) => a.distance - b.distance);
};

module.exports = {
  haversineDistance,
  getBoundingBox,
  buildGeoQuery,
  sortByDistance,
};
