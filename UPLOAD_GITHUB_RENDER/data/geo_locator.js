// ============================================================================
// THE GOLDEN JOURNEY — GEO LOCATOR CHALLENGE POOL (GBL EXTENSION SCAFFOLD)
// ============================================================================
/*
 * Mẫu cấu trúc JSON chuẩn cho mỗi phần tử trong geoLocatorPool (Chuẩn 2025–2026):
 * {
 *   id: "geo_loc_01",
 *   prompt: "Xác định vị trí Cảng biển cửa ngõ trọng yếu của vùng Đồng bằng sông Hồng (khu bến nước sâu Lạch Huyện / Cái Lân)",
 *   targetType: "port", // "port" | "monument" | "region"
 *   targetRegionId: 1,
 *   targetMonumentId: null,
 *   hint: "Nằm ở ven biển vịnh Bắc Bộ thuộc cụm cảng Hải Phòng – Quảng Ninh.",
 *   rewardCoins: 2,
 *   explanation: "Cảng Hải Phòng và Cảng Cái Lân là cụm cửa ngõ hàng hải trọng yếu của vùng Đồng bằng sông Hồng."
 * }
 */
window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.geoLocatorPool = [];
