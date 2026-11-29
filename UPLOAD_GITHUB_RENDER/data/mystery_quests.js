// ============================================================================
// THE GOLDEN JOURNEY — 12 MYSTERY QUESTS POOL (ĐƠN HÀNG MẬT ĐỊA LÝ 12)
// 2 Đơn Hàng Mật cho mỗi vùng kinh tế (portRegionId: 0..5)
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

window.GAME_DATA.mysteryQuestsPool = [
    // ------------------------------------------------------------------------
    // REGION 0 — Thương Cảng Cái Lân (TD & MN Bắc Bộ)
    // ------------------------------------------------------------------------
    {
        id: "mq_0a",
        isMystery: true,
        title: "Mật Lệnh Vàng Đen & Đảo Đá Vôi",
        portRegionId: 0,
        portLabel: "Thương Cảng Cái Lân (TD & MN Bắc Bộ)",
        req: { iron: 1, food: 1 },
        reqText: "1 ⛏️ Sắt + 1 🌾 Lúa",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Hãy cập bến cửa ngõ biển duy nhất của vùng giàu khoáng sản bậc nhất cả nước — nơi sở hữu bể than Antraxit chiếm trên 90% trữ lượng quốc gia cùng kỳ quan địa mạo Karst ngập nước nổi tiếng thế giới.",
        revealFact: "Cảng Cái Lân (Quảng Ninh) là cửa ngõ biển duy nhất của Trung du & Miền núi Bắc Bộ — vùng giàu than Antraxit (>90% cả nước) và có Di sản Karst Vịnh Hạ Long."
    },
    {
        id: "mq_0b",
        isMystery: true,
        title: "Chuyến Hàng Đỉnh Núi Ba Đai Cao",
        portRegionId: 0,
        portLabel: "Thương Cảng Cái Lân (TD & MN Bắc Bộ)",
        req: { wood: 2, iron: 1 },
        reqText: "2 🌲 Gỗ + 1 ⛏️ Sắt",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Giao gấp lô vật tư về thương cảng của vùng có trữ năng thủy điện lớn nhất cả nước trên hệ thống sông Đà, mỏ Apatit trữ lượng lớn nhất nước và dãy núi duy nhất Việt Nam hội tụ đủ 3 đai cao tự nhiên.",
        revealFact: "Trung du & Miền núi Bắc Bộ dẫn đầu trữ năng thủy điện (Sơn La, Hòa Bình trên sông Đà), có mỏ Apatit Lào Cai và dãy Hoàng Liên Sơn đủ 3 đai cao tự nhiên."
    },

    // ------------------------------------------------------------------------
    // REGION 1 — Thương Cảng Hải Phòng (ĐB Sông Hồng)
    // ------------------------------------------------------------------------
    {
        id: "mq_1a",
        isMystery: true,
        title: "Hải Trình Vụ Đông Nghìn Năm",
        portRegionId: 1,
        portLabel: "Thương Cảng Hải Phòng (ĐB Sông Hồng)",
        req: { food: 2, wood: 1 },
        reqText: "2 🌾 Lúa + 1 🌲 Gỗ",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Đích đến là cảng biển lớn nhất phía Bắc thuộc vùng có mật độ dân số cao nhất cả nước (>1.000 người/km²), dẫn đầu về năng suất lúa (tạ/ha) và phát triển rau màu Vụ Đông thành vụ sản xuất chính.",
        revealFact: "Thương Cảng Hải Phòng là cửa ngõ biển lớn nhất của Đồng bằng Sông Hồng — vùng đông dân nhất nước (>1.000 người/km²), năng suất lúa cao nhất và thế mạnh Vụ Đông."
    },
    {
        id: "mq_1b",
        isMystery: true,
        title: "Sắc Lệnh Làng Nghề Trong Đê",
        portRegionId: 1,
        portLabel: "Thương Cảng Hải Phòng (ĐB Sông Hồng)",
        req: { iron: 1, otherSpec: 1 },
        reqText: "1 ⛏️ Sắt + 1 📦 Đặc sản vùng khác",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Chở hàng tới cửa ngõ hàng hải của vùng châu thổ có hệ thống đê ngăn lũ lâu đời chia đất trong đê – ngoài đê, ít nguyên liệu khoáng sản tại chỗ nhưng trứ danh với nghề gốm sứ và lụa tơ tằm cổ truyền.",
        revealFact: "Đồng bằng Sông Hồng có hệ thống đê điều lịch sử chia ô trũng trong đê và bãi bồi ngoài đê, thiếu khoáng sản tại chỗ nhưng nổi tiếng gốm Bát Tràng và lụa Vạn Phúc."
    },

    // ------------------------------------------------------------------------
    // REGION 2 — Thương Cảng Tiên Sa (Đà Nẵng)
    // ------------------------------------------------------------------------
    {
        id: "mq_2a",
        isMystery: true,
        title: "Thương Thuyền Vượt Gió Phơn Khô Nóng",
        portRegionId: 2,
        portLabel: "Thương Cảng Tiên Sa (Đà Nẵng)",
        req: { wood: 2, otherSpec: 1 },
        reqText: "2 🌲 Gỗ + 1 📦 Đặc sản vùng khác",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Tìm đến cảng nước sâu trung tâm của dải đất hẹp ngang có 100% tỉnh giáp biển — nơi mùa hạ chịu ảnh hưởng rõ rệt của gió Phơn Tây Nam khô nóng và mùa mưa lệch hẳn sang Thu – Đông (tháng 9–12).",
        revealFact: "Cảng Tiên Sa (Đà Nẵng) nằm tại trung tâm Bắc Trung Bộ & Duyên hải Miền Trung — dải đất 100% tỉnh giáp biển, chịu gió Phơn Tây Nam mùa hạ và mưa bão lệch Thu – Đông."
    },
    {
        id: "mq_2b",
        isMystery: true,
        title: "Mật Thư Đầm Phá & Cánh Đồng Muối",
        portRegionId: 2,
        portLabel: "Thương Cảng Tiên Sa (Đà Nẵng)",
        req: { iron: 1, food: 1, wood: 1 },
        reqText: "1 ⛏️ Sắt + 1 🌾 Lúa + 1 🌲 Gỗ",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Đưa tàu về thương cảng đại diện cho vùng sở hữu bức chắn khí hậu tự nhiên phân chia hai miền khí hậu Bắc – Nam (~16°B), hệ đầm phá nước lợ lớn nhất Đông Nam Á và nghề làm muối nổi tiếng nhờ nắng gắt.",
        revealFact: "Duyên hải Miền Trung có dãy Bạch Mã (~16°B) phân ranh khí hậu Bắc – Nam, hệ đầm phá Tam Giang – Cầu Hai lớn nhất Đông Nam Á và các cánh đồng muối Sa Huỳnh – Cà Ná."
    },

    // ------------------------------------------------------------------------
    // REGION 3 — Thương Cảng Quy Nhơn (Tây Nguyên – NTB)
    // ------------------------------------------------------------------------
    {
        id: "mq_3a",
        isMystery: true,
        title: "Lộ Trình Quốc Lộ 19 & Hương Đất Đỏ",
        portRegionId: 3,
        portLabel: "Thương Cảng Quy Nhơn (Tây Nguyên – NTB)",
        req: { food: 1, wood: 1, iron: 1 },
        reqText: "1 🌾 Lúa + 1 🌲 Gỗ + 1 ⛏️ Sắt",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Cập bến cảng cửa ngõ ra biển ngắn nhất (nối qua Quốc lộ 19) của vùng kinh tế DUY NHẤT Việt Nam không giáp biển — thủ phủ Cà phê Robusta số 1 cả nước trên các cao nguyên xếp tầng phủ đất đỏ bazan.",
        revealFact: "Tây Nguyên là vùng kinh tế duy nhất không giáp biển, đứng số 1 về cà phê Robusta trên đất đỏ bazan và xuất khẩu ra biển thuận tiện nhất qua Quốc lộ 19 tới Cảng Quy Nhơn."
    },
    {
        id: "mq_3b",
        isMystery: true,
        title: "Đoàn Hàng Cao Nguyên Quặng Bô-xít",
        portRegionId: 3,
        portLabel: "Thương Cảng Quy Nhơn (Tây Nguyên – NTB)",
        req: { wood: 2, iron: 1 },
        reqText: "2 🌲 Gỗ + 1 ⛏️ Sắt",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Chuyển hàng về cửa ngõ xuất khẩu ra biển của vùng có trữ lượng quặng Bô-xít hàng tỷ tấn, trữ năng thủy điện bậc thang lớn thứ hai cả nước (trên sông Sê San, Srêpốk) nhưng đối mặt mùa khô thiếu nước tưới.",
        revealFact: "Tây Nguyên sở hữu trữ lượng Bô-xít hàng tỷ tấn và hệ thống thủy điện bậc thang lớn thứ hai cả nước trên sông Sê San – Srêpốk, kết nối giao thương biển qua Cảng Quy Nhơn."
    },

    // ------------------------------------------------------------------------
    // REGION 4 — Thương Cảng Cái Mép – Sài Gòn (Đông Nam Bộ)
    // ------------------------------------------------------------------------
    {
        id: "mq_4a",
        isMystery: true,
        title: "Hải Lệnh Đầu Tàu Siêu Tàu Container",
        portRegionId: 4,
        portLabel: "Thương Cảng Cái Mép – Sài Gòn (Đông Nam Bộ)",
        req: { iron: 1, wood: 2 },
        reqText: "1 ⛏️ Sắt + 2 🌲 Gỗ",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Hướng mũi tàu tới cụm cảng nước sâu đón siêu tàu container quốc tế của đầu tàu kinh tế số 1 Việt Nam — vùng dẫn đầu GRDP, công nghiệp, xuất khẩu, FDI và khai thác dầu khí lớn nhất thềm lục địa.",
        revealFact: "Cụm Cảng Cái Mép – Sài Gòn thuộc Đông Nam Bộ — đầu tàu kinh tế số 1 cả nước về GRDP, công nghiệp công nghệ cao, FDI và khai thác dầu khí thềm lục địa."
    },
    {
        id: "mq_4b",
        isMystery: true,
        title: "Chuyến Tàu Rừng Vàng Trắng & Hồ Thủy Lợi",
        portRegionId: 4,
        portLabel: "Thương Cảng Cái Mép – Sài Gòn (Đông Nam Bộ)",
        req: { food: 2, otherSpec: 1 },
        reqText: "2 🌾 Lúa + 1 📦 Đặc sản vùng khác",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Giao hàng về vùng bán bình nguyên thoải rất ít chịu ảnh hưởng trực tiếp của bão, dẫn đầu cả nước về diện tích cây Cao su (>50% cả nước) và sở hữu hồ thủy lợi nhân tạo lớn nhất Việt Nam (270 km²).",
        revealFact: "Đông Nam Bộ có địa hình bán bình nguyên ít bão, chiếm >50% diện tích cao su cả nước và có hồ Dầu Tiếng (270 km²) — hồ thủy lợi nhân tạo lớn nhất Việt Nam."
    },

    // ------------------------------------------------------------------------
    // REGION 5 — Thương Cảng Cần Thơ – Cửu Long (ĐBSCL)
    // ------------------------------------------------------------------------
    {
        id: "mq_5a",
        isMystery: true,
        title: "Mật Ước Cây Bẹo & Vựa Lúa Chín Nhánh",
        portRegionId: 5,
        portLabel: "Thương Cảng Cần Thơ – Cửu Long (ĐBSCL)",
        req: { food: 1, otherSpec: 1 },
        reqText: "1 🌾 Lúa + 1 📦 Đặc sản vùng khác",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Cập bến thủ phủ của vùng châu thổ rộng lớn nhất cả nước (~40.000 km²) — nơi đóng góp trên 50% sản lượng lúa, trên 90% lượng gạo xuất khẩu quốc gia và nổi tiếng văn hóa Chợ nổi treo hàng trên Cây Bẹo.",
        revealFact: "Cảng Cần Thơ là trung tâm Đồng bằng Sông Cửu Long (~40.000 km²) — vựa lúa số 1 Việt Nam (>50% sản lượng, >90% xuất khẩu gạo) cùng nét văn hóa Chợ nổi Cái Răng."
    },
    {
        id: "mq_5b",
        isMystery: true,
        title: "Hải Trình Mùa Nước Nổi Thuận Thiên",
        portRegionId: 5,
        portLabel: "Thương Cảng Cần Thơ – Cửu Long (ĐBSCL)",
        req: { iron: 1, wood: 1, food: 1 },
        reqText: "1 ⛏️ Sắt + 1 🌲 Gỗ + 1 🌾 Lúa",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Vận chuyển hàng tới thương cảng của vùng có diện tích đất phèn lớn nhất cả nước (~1,6 triệu ha), đón mùa nước nổi được điều hòa tự nhiên bởi Biển Hồ và tiên phong mô hình \"thuận thiên\" luân canh Tôm – Lúa chống xâm nhập mặn.",
        revealFact: "Đồng bằng Sông Cửu Long có ~1,6 triệu ha đất phèn, được Biển Hồ điều tiết mùa nước nổi và tiên phong mô hình kinh tế thuận thiên luân canh Tôm – Lúa thích ứng xâm nhập mặn."
    }
];
