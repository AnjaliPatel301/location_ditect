// Lat/Lng se city, state, pincode, country nikalta hai.
// BigDataCloud ka free client API — koi API key nahi chahiye, CORS allowed.
export async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
    );
    const d = await res.json();
    return {
      city: d.city || d.locality || '',
      state: d.principalSubdivision || '',
      postcode: d.postcode || '',
      country: d.countryName || '',
    };
  } catch {
    // Net na ho to khali chhod do — coords fir bhi save ho jaate hain.
    return { city: '', state: '', postcode: '', country: '' };
  }
}
