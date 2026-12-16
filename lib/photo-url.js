
export const photoUrl = (id, width) => `/api/photo/${id}?${width ? `w=${width}` : "download=1"}`;
