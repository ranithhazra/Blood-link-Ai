const locationCache = new Map();

const MAX_CACHE_ENTRIES = 250;
const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const normalise = (value) => String(value || "").trim().replace(/\s+/g, " ");

/**
 * Resolve an Indian city/district to an approximate centre point.  This is
 * deliberately separate from blood availability: geocoding only determines
 * where to search; results still come exclusively from BloodLink inventory.
 */
const geocodeIndianLocation = async (req, res, next) => {
  try {
    const city = normalise(req.query.city);
    const state = normalise(req.query.state);

    if (!city) {
      return res.status(400).json({
        success: false,
        message: "Please enter a district or city to search by location."
      });
    }

    if (city.length > 100 || state.length > 100) {
      return res.status(400).json({ success: false, message: "Location text is too long." });
    }

    const cacheKey = `${city.toLowerCase()}|${state.toLowerCase()}`;
    const cached = locationCache.get(cacheKey);
    if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
      return res.json({ success: true, location: cached.location, source: "cache" });
    }

    const query = [city, state, "India"].filter(Boolean).join(", ");
    const params = new URLSearchParams({
      q: query,
      format: "jsonv2",
      limit: "1",
      countrycodes: "in"
    });
    const abort = new AbortController();
    const timeout = setTimeout(() => abort.abort(), 8000);

    let response;
    try {
      response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
        headers: {
          // Set GEOCODER_USER_AGENT in production if the service has a public URL.
          "User-Agent": process.env.GEOCODER_USER_AGENT || "BloodLink/1.0 location search"
        },
        signal: abort.signal
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      return res.status(503).json({
        success: false,
        message: "City lookup is temporarily unavailable. Please try again shortly."
      });
    }

    const matches = await response.json();
    const match = matches[0];
    if (!match) {
      return res.status(404).json({
        success: false,
        message: "We could not find that Indian city or district. Check the spelling and try again."
      });
    }

    const location = {
      lat: Number(match.lat),
      lng: Number(match.lon),
      displayName: match.display_name
    };

    if (!Number.isFinite(location.lat) || !Number.isFinite(location.lng)) {
      return res.status(502).json({ success: false, message: "City lookup returned an invalid location." });
    }

    if (locationCache.size >= MAX_CACHE_ENTRIES) {
      locationCache.delete(locationCache.keys().next().value);
    }
    locationCache.set(cacheKey, { location, cachedAt: Date.now() });

    return res.json({ success: true, location, source: "geocoder" });
  } catch (error) {
    if (error.name === "AbortError") {
      return res.status(504).json({ success: false, message: "City lookup timed out. Please try again." });
    }
    return next(error);
  }
};

module.exports = { geocodeIndianLocation };
