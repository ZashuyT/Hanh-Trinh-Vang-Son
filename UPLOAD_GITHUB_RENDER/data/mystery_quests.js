// ============================================================================
// THE GOLDEN JOURNEY — 12 MYSTERY QUESTS POOL (2025–2026 STANDARD: 6 REGIONS)
// 2 Đơn Hàng Mật cho mỗi vùng kinh tế (portRegionId: 0..5)
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

window.GAME_DATA.mysteryQuestsPool = [
    // ------------------------------------------------------------------------
    // REGION 0 — Thương Cảng Liên Vùng Cái Lân (Cửa ngõ TD&MN phía Bắc)
    // ------------------------------------------------------------------------
    {
        id: "mq_0a",
        isMystery: true,
        title: "Mật Lệnh Vùng Núi Không Giáp Biển & Chè Shan",
        portRegionId: 0,
        portLabel: "Thương Cảng Cái Lân (Cửa ngõ TD&MN phía Bắc)",
        req: { iron: 1, food: 1 },
        reqText: "1 ⛏️ Sắt + 1 🌾 Lúa",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Hãy cập cảng cửa ngõ liên vùng phía Đông Bắc phục vụ vùng kinh tế DUY NHẤT Việt Nam hiện nay không giáp biển — nơi giàu khoáng sản kim loại bậc nhất cả nước và dẫn đầu về diện tích trồng Chè.",
        revealFact: "Trung du và miền núi phía Bắc (9 tỉnh nội địa) là vùng kinh tế duy nhất không giáp biển, đứng đầu về cây Chè và khoáng sản kim loại; hàng hóa xuất ra biển qua cửa ngõ Cảng Cái Lân – Hải Phòng."
    },
    {
        id: "mq_0b",
        isMystery: true,
        title: "Chuyến Hàng Đỉnh Núi Ba Đai Cao",
        portRegionId: 0,
        portLabel: "Thương Cảng Cái Lân (Cửa ngõ TD&MN phía Bắc)",
        req: { wood: 2, iron: 1 },
        reqText: "2 🌲 Gỗ + 1 ⛏️ Sắt",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Giao gấp lô vật tư về cảng cửa ngõ liên vùng của khu vực có trữ năng thủy điện lớn nhất cả nước trên hệ thống sông Đà, mỏ Apatit Cam Đường (Lào Cai) và dãy núi duy nhất Việt Nam hội tụ đủ 3 đai cao tự nhiên.",
        revealFact: "Trung du và miền núi phía Bắc dẫn đầu trữ năng thủy điện trên sông Đà (Sơn La, Lai Châu, Hòa Bình), có mỏ Apatit Lào Cai và dãy Hoàng Liên Sơn đủ 3 đai cao tự nhiên."
    },

    // ------------------------------------------------------------------------
    // REGION 1 — Thương Cảng Hải Phòng (Đồng bằng sông Hồng)
    // ------------------------------------------------------------------------
    {
        id: "mq_1a",
        isMystery: true,
        title: "Hải Trình Vụ Đông & Vịnh Hạ Long",
        portRegionId: 1,
        portLabel: "Thương Cảng Hải Phòng (Đồng bằng sông Hồng)",
        req: { food: 2, wood: 1 },
        reqText: "2 🌾 Lúa + 1 🌲 Gỗ",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Đích đến là cảng biển lớn nhất phía Bắc thuộc vùng có mật độ dân số cao nhất cả nước, phát triển rau màu Vụ Đông thành vụ sản xuất chính và sở hữu bể than antraxit Quảng Ninh lớn nhất Việt Nam.",
        revealFact: "Thương Cảng Hải Phòng thuộc Đồng bằng sông Hồng — vùng đông dân nhất nước, mạnh về thâm canh lúa, rau Vụ Đông và sở hữu bể than Quảng Ninh cùng Di sản Vịnh Hạ Long – Cát Bà."
    },
    {
        id: "mq_1b",
        isMystery: true,
        title: "Sắc Lệnh Làng Nghề Trong Đê",
        portRegionId: 1,
        portLabel: "Thương Cảng Hải Phòng (Đồng bằng sông Hồng)",
        req: { iron: 1, otherSpec: 1 },
        reqText: "1 ⛏️ Sắt + 1 📦 Đặc sản vùng khác",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Chở hàng tới cửa ngõ hàng hải của vùng châu thổ có hệ thống đê ngăn lũ lâu đời chia đất trong đê – ngoài đê, sở hữu bể than đá lớn nhất nước cùng nghề gốm sứ Bát Tràng và lụa Vạn Phúc cổ truyền.",
        revealFact: "Đồng bằng sông Hồng có hệ thống đê điều lịch sử chia ô trũng trong đê và bãi bồi ngoài đê, giàu than đá Quảng Ninh và nổi tiếng làng nghề gốm Bát Tràng, lụa Vạn Phúc."
    },

    // ------------------------------------------------------------------------
    // REGION 2 — Thương Cảng Chân Mây (TP. Huế – Bắc Trung Bộ)
    // ------------------------------------------------------------------------
    {
        id: "mq_2a",
        isMystery: true,
        title: "Thương Thuyền Vượt Gió Phơn Khô Nóng",
        portRegionId: 2,
        portLabel: "Thương Cảng Chân Mây (TP. Huế – Bắc Trung Bộ)",
        req: { wood: 2, otherSpec: 1 },
        reqText: "2 🌲 Gỗ + 1 📦 Đặc sản vùng khác",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Tìm đến cảng nước sâu của vùng hẹp ngang có 5 tỉnh/TP 100% giáp biển — nơi mọi tỉnh đều phân bậc Tây – Đông rõ rệt, mùa hạ chịu gió Phơn Tây Nam khô nóng và có eo đất hẹp nhất Việt Nam tại Quảng Trị.",
        revealFact: "Cảng Chân Mây (TP. Huế) thuộc vùng Bắc Trung Bộ (Thanh Hóa, Nghệ An, Hà Tĩnh, Quảng Trị, TP. Huế) — vùng có lát cắt địa hình Tây – Đông, gió Phơn mùa hạ và mưa lũ Thu – Đông."
    },
    {
        id: "mq_2b",
        isMystery: true,
        title: "Mật Thư Đầm Phá & Cố Đô Bên Đèo Hải Vân",
        portRegionId: 2,
        portLabel: "Thương Cảng Chân Mây (TP. Huế – Bắc Trung Bộ)",
        req: { iron: 1, food: 1, wood: 1 },
        reqText: "1 ⛏️ Sắt + 1 🌾 Lúa + 1 🌲 Gỗ",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Đưa tàu về thương cảng vùng Bắc Trung Bộ — nơi có dãy Bạch Mã (~16°B) phân chia khí hậu Bắc – Nam, hệ đầm phá nước lợ lớn nhất Đông Nam Á và hai di sản thế giới Phong Nha – Kẻ Bàng, Cố đô Huế.",
        revealFact: "Bắc Trung Bộ sở hữu dãy Bạch Mã (~16°B), hệ đầm phá Tam Giang – Cầu Hai (TP. Huế) lớn nhất Đông Nam Á, mỏ sắt Thạch Khê (Hà Tĩnh) cùng Phong Nha – Kẻ Bàng (Quảng Trị)."
    },

    // ------------------------------------------------------------------------
    // REGION 3 — Thương Cảng Quy Nhơn (Gia Lai – DHNTB & Tây Nguyên)
    // ------------------------------------------------------------------------
    {
        id: "mq_3a",
        isMystery: true,
        title: "Lộ Trình Quốc Lộ 19 & Hương Đất Đỏ Badan",
        portRegionId: 3,
        portLabel: "Thương Cảng Quy Nhơn (Gia Lai – DHNTB & Tây Nguyên)",
        req: { food: 1, wood: 1, iron: 1 },
        reqText: "1 🌾 Lúa + 1 🌲 Gỗ + 1 ⛏️ Sắt",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Cập bến cảng biển nối trực tiếp với Quốc lộ 19 thuộc vùng kết hợp cao nguyên đất đỏ badan (thủ phủ Cà phê – Hồ tiêu số 1) và dải bờ biển khúc khuỷu gắn với hai quần đảo Hoàng Sa (Đà Nẵng), Trường Sa (Khánh Hòa).",
        revealFact: "Cảng Quy Nhơn (tỉnh Gia Lai) thuộc vùng Duyên hải Nam Trung Bộ và Tây Nguyên (6 tỉnh/TP 100% giáp biển) — nơi hội tụ cà phê đất đỏ badan, cảng nước sâu và hai quần đảo Hoàng Sa, Trường Sa."
    },
    {
        id: "mq_3b",
        isMystery: true,
        title: "Đoàn Hàng Quặng Bô-xít & Thủy Điện Bậc Thang",
        portRegionId: 3,
        portLabel: "Thương Cảng Quy Nhơn (Gia Lai – DHNTB & Tây Nguyên)",
        req: { wood: 2, iron: 1 },
        reqText: "2 🌲 Gỗ + 1 ⛏️ Sắt",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Chuyển hàng về cảng biển của vùng nắm giữ trữ lượng quặng Bô-xít lớn nhất cả nước (Lâm Đồng, Gia Lai, Quảng Ngãi), thủy điện bậc thang lớn thứ hai (sông Sê San, Srêpốk, Đồng Nai) và nghề muối Sa Huỳnh – Cà Ná.",
        revealFact: "Vùng Duyên hải Nam Trung Bộ và Tây Nguyên sở hữu trữ lượng Bô-xít lớn nhất nước, thủy điện lớn thứ hai trên sông Sê San – Srêpốk – Đồng Nai và đồng muối Sa Huỳnh (Quảng Ngãi), Cà Ná (Khánh Hòa)."
    },

    // ------------------------------------------------------------------------
    // REGION 4 — Thương Cảng Cái Mép – Sài Gòn (TP. Hồ Chí Minh – Đông Nam Bộ)
    // ------------------------------------------------------------------------
    {
        id: "mq_4a",
        isMystery: true,
        title: "Hải Lệnh Đầu Tàu Siêu Tàu Container",
        portRegionId: 4,
        portLabel: "Thương Cảng Cái Mép – Sài Gòn (TP. HCM – Đông Nam Bộ)",
        req: { iron: 1, wood: 2 },
        reqText: "1 ⛏️ Sắt + 2 🌲 Gỗ",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Hướng mũi tàu tới cụm cảng nước sâu đón siêu tàu container quốc tế của đầu tàu kinh tế năng động nhất Việt Nam — vùng dẫn đầu GRDP, công nghiệp công nghệ cao, thu hút FDI và khai thác dầu khí lớn nhất thềm lục địa.",
        revealFact: "Cụm Cảng Cái Mép – Sài Gòn (TP. Hồ Chí Minh) thuộc Đông Nam Bộ — đầu tàu kinh tế hàng đầu về GRDP, công nghiệp chế biến, thu hút FDI và khai thác dầu khí thềm lục địa."
    },
    {
        id: "mq_4b",
        isMystery: true,
        title: "Chuyến Tàu Rừng Vàng Trắng & Hồ Thủy Lợi",
        portRegionId: 4,
        portLabel: "Thương Cảng Cái Mép – Sài Gòn (TP. HCM – Đông Nam Bộ)",
        req: { food: 2, otherSpec: 1 },
        reqText: "2 🌾 Lúa + 1 📦 Đặc sản vùng khác",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Giao hàng về vùng bán bình nguyên thoải rất ít chịu ảnh hưởng trực tiếp của bão, đứng đầu cả nước về diện tích – sản lượng cây Cao su và sở hữu hồ thủy lợi nhân tạo lớn nhất Việt Nam (Hồ Dầu Tiếng).",
        revealFact: "Đông Nam Bộ (TP. Hồ Chí Minh, Đồng Nai, Tây Ninh) có địa hình bán bình nguyên ít bão, đứng đầu cả nước về cây cao su và sở hữu hồ Dầu Tiếng — hồ thủy lợi nhân tạo lớn nhất Việt Nam."
    },

    // ------------------------------------------------------------------------
    // REGION 5 — Thương Cảng Cần Thơ – Cửu Long (Đồng bằng sông Cửu Long)
    // ------------------------------------------------------------------------
    {
        id: "mq_5a",
        isMystery: true,
        title: "Mật Ước Cây Bẹo & Vựa Lúa Chín Nhánh",
        portRegionId: 5,
        portLabel: "Thương Cảng Cần Thơ – Cửu Long (ĐB sông Cửu Long)",
        req: { food: 1, otherSpec: 1 },
        reqText: "1 🌾 Lúa + 1 📦 Đặc sản vùng khác",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Cập bến trung tâm vùng châu thổ rộng lớn nhất cả nước (trên 40 nghìn km²) — nơi chiếm hơn một nửa sản lượng lúa, tỷ trọng áp đảo gạo xuất khẩu (ST25) và nổi tiếng Chợ nổi Cái Răng treo hàng trên Cây Bẹo.",
        revealFact: "Cảng Cần Thơ là trung tâm Đồng bằng sông Cửu Long (trên 40 nghìn km²) — vựa lúa số 1 Việt Nam cùng gạo thơm ST25 và nét văn hóa Chợ nổi Cái Răng."
    },
    {
        id: "mq_5b",
        isMystery: true,
        title: "Hải Trình Mùa Nước Nổi Thuận Thiên",
        portRegionId: 5,
        portLabel: "Thương Cảng Cần Thơ – Cửu Long (ĐB sông Cửu Long)",
        req: { iron: 1, wood: 1, food: 1 },
        reqText: "1 ⛏️ Sắt + 1 🌲 Gỗ + 1 🌾 Lúa",
        rewardPoints: 4,
        rewardCoins: 2,
        clueText: "Vận chuyển hàng tới thương cảng của vùng có diện tích đất phèn lớn nhất cả nước, đón mùa nước nổi được điều hòa tự nhiên bởi Biển Hồ và tiên phong mô hình \"thuận thiên\" luân canh Tôm – Lúa chống xâm nhập mặn.",
        revealFact: "Đồng bằng sông Cửu Long có diện tích đất phèn lớn nhất cả nước, được Biển Hồ điều tiết mùa nước nổi và tiên phong mô hình kinh tế thuận thiên luân canh Tôm – Lúa thích ứng xâm nhập mặn."
    }
];
