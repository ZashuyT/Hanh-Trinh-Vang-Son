// ============================================================================
// THE GOLDEN JOURNEY — GEO LOCATOR CHALLENGE POOL (GBL EXTENSION SCAFFOLD)
// ============================================================================
/*
 * Mẫu cấu trúc JSON chuẩn cho mỗi phần tử trong geoLocatorPool:
 * {
 *   id: "geo_loc_01",
 *   prompt: "Xác định vị trí Cảng nước sâu cửa ngõ vùng ĐB Sông Hồng trên bản đồ chữ S",
 *   targetType: "port", // "port" | "monument" | "region"
 *   targetRegionId: 1,
 *   targetMonumentId: null,
 *   hint: "Nằm ở phía Đông Bắc đồng bằng châu thổ sông Hồng.",
 *   rewardCoins: 2,
 *   explanation: "Cảng Hải Phòng là cửa ngõ hàng hải trọng yếu của vùng ĐB Sông Hồng."
 * }
 */
window.GAME_DATA = window.GAME_DATA || {};
window.GAME_DATA.geoLocatorPool = [];
