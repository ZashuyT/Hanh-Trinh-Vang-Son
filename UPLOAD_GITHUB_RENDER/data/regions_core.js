// ============================================================================
// THE GOLDEN JOURNEY — CORE 6 ECONOMIC REGIONS, REGIONAL VESSEL NAMES & ARCHETYPES
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

window.GAME_DATA.regions = [
    {
        "id": 0,
        "code": "TDMNBB",
        "name": "Trung du & Miền núi Bắc Bộ",
        "enName": "Northern Midlands & Mountains",
        "color": "#2d7a36",
        "accent": "#1b5222",
        "terrainDesc": "Địa hình núi cao hùng vĩ (Hoàng Liên Sơn), khối núi đá vôi Karst (Hà Giang, Cao Bằng, Hạ Long) và đồi bát úp trung du.",
        "climateDesc": "Nhiệt đới ẩm gió mùa có mùa đông lạnh nhất cả nước do gió mùa Đông Bắc và độ cao địa hình.",
        "strengths": "Khai thác khoáng sản số 1 cả nước (than Quảng Ninh, apatit Lào Cai, sắt Thái Nguyên), thủy điện trữ năng lớn nhất (Sơn La, Hòa Bình, Lai Châu), cây công nghiệp cận nhiệt (Chè) và du lịch sinh thái biển đảo.",
        "specialty": {
            "id": "spec_0",
            "name": "Chè Shan Tuyết Cổ Thụ & Than Đá Quảng Ninh",
            "shortName": "Chè Shan & Than Quảng Ninh",
            "icon": "🍃",
            "baseCost": 2,
            "desc": "Búp chè tuyết trắng trên đỉnh núi mù sương Tây Bắc kết hợp nguồn 'vàng đen' than Antraxit tốt nhất Đông Nam Á."
        },
        "atlasGuide": {
            "location": [
                "Tỉnh giáp biển duy nhất: <strong>Quảng Ninh</strong> với cảng nước sâu <strong>Cái Lân</strong>.",
                "<strong>Vịnh Hạ Long</strong> (Karst ngập nước) và <strong>Lào Cai</strong> (Sa Pa, đỉnh Fansipan).",
                "Giáp Trung Quốc, Lào; lưu vực <strong>sông Đà</strong> giàu tiềm năng năng lượng."
            ],
            "nature": [
                "Dãy <strong>Hoàng Liên Sơn</strong> cao nhất nước, phân hóa đủ <strong>3 đai cao</strong>.",
                "<strong>Mùa đông lạnh nhất nước</strong> do gió mùa Đông Bắc và độ cao.",
                "Đất feralit đồi núi; hay có <strong>rét đậm, sương muối, lũ quét</strong>."
            ],
            "resources": [
                "Giàu khoáng sản nhất nước: <strong>Than Antraxit &gt;90%</strong> trữ lượng ở <strong>Quảng Ninh</strong>.",
                "<strong>Apatit Cam Đường</strong> (Lào Cai), sắt Thái Nguyên, thiếc, chì – kẽm, đá vôi.",
                "<strong>Thủy điện lớn nhất nước</strong> trên <strong>sông Đà</strong> (Sơn La, Hòa Bình).",
                "Vùng trồng <strong>cây Chè</strong> lớn nhất nước; diện tích <strong>rừng đầu nguồn</strong> rộng."
            ],
            "economy": [
                "Cung cấp <strong>năng lượng</strong> (điện, than), <strong>khoáng sản</strong> và <strong>lâm sản</strong> cho miền Bắc.",
                "Thế mạnh công nghiệp khai khoáng, nhiệt điện – thủy điện và luyện kim.",
                "Chuyên canh cây công nghiệp cận nhiệt (chè, quế, hồi), gia súc lớn.",
                "Du lịch sinh thái <strong>Hạ Long</strong> và nghỉ dưỡng núi cao <strong>Sa Pa</strong>."
            ],
            "quickTags": {
                "nature": "Núi cao 3 đai; mùa đông lạnh nhất",
                "mineral": "Than Antraxit >90%, Apatit, Thủy điện sông Đà",
                "agri": "Cây Chè số 1, rừng đầu nguồn",
                "economy": "Cung cấp năng lượng, khoáng sản miền Bắc"
            }
        }
    },
    {
        "id": 1,
        "code": "DBSH",
        "name": "Đồng bằng Sông Hồng",
        "enName": "Red River Delta",
        "color": "#f5b81c",
        "accent": "#c98a09",
        "terrainDesc": "Đồng bằng châu thổ do phù sa hệ thống sông Hồng và sông Thái Bình bồi đắp, có hệ thống đê ngăn lũ lịch sử hàng ngàn năm.",
        "climateDesc": "Nhiệt đới ẩm gió mùa có mùa đông lạnh, tạo lợi thế độc nhất để phát triển vụ Đông thành vụ sản xuất chính.",
        "strengths": "Trình độ thâm canh lúa nước dẫn đầu cả nước (năng suất lúa tạ/ha cao nhất), trung tâm kinh tế - tài chính - khoa học công nghệ Hà Nội - Hải Phòng - Bắc Ninh.",
        "specialty": {
            "id": "spec_1",
            "name": "Gốm Sứ Bát Tràng & Lụa Tơ Tằm Vạn Phúc",
            "shortName": "Gốm Bát Tràng & Lụa Cổ",
            "icon": "🏺",
            "baseCost": 2,
            "desc": "Tinh hoa làng nghề thủ công mỹ nghệ ngàn năm văn hiến bên bờ sông Hồng."
        },
        "atlasGuide": {
            "location": [
                "Trung tâm <strong>Hà Nội</strong>; cửa ngõ biển phía Bắc là <strong>Cảng Hải Phòng</strong>.",
                "Châu thổ bồi đắp bởi hệ thống <strong>sông Hồng – sông Thái Bình</strong>.",
                "Kết nối TD &amp; MN Bắc Bộ, Bắc Trung Bộ và Vịnh Bắc Bộ."
            ],
            "nature": [
                "<strong>Hệ thống đê ngăn lũ</strong> lâu đời chia đất trong đê, ngoài đê.",
                "Khí hậu có <strong>mùa đông lạnh</strong> do gió mùa Đông Bắc tràn về.",
                "Có <strong>rừng ngập mặn Cát Bà – Xuân Thủy</strong>; hay chịu bão, úng ngập."
            ],
            "resources": [
                "<strong>Năng suất lúa (tạ/ha) dẫn đầu cả nước</strong> nhờ thâm canh trình độ cao.",
                "Đưa <strong>rau màu Vụ Đông</strong> (cây ưa lạnh) thành vụ sản xuất chính.",
                "<strong>Thiếu khoáng sản nhiên liệu</strong>; chủ yếu <strong>đá vôi xi măng, sét cao lanh</strong>."
            ],
            "economy": [
                "<strong>Mật độ dân cao nhất</strong> (&gt;1.000 người/km²), lao động trình độ cao.",
                "Trung tâm <strong>công nghiệp công nghệ cao</strong>, tài chính – dịch vụ phía Bắc.",
                "Nổi tiếng <strong>làng nghề cổ</strong>: <strong>gốm Bát Tràng</strong>, <strong>lụa Vạn Phúc</strong>."
            ],
            "quickTags": {
                "nature": "Châu thổ có đê; mùa đông lạnh",
                "mineral": "Thiếu nhiên liệu; đá vôi, sét cao lanh",
                "agri": "Năng suất lúa số 1; rau Vụ Đông",
                "economy": "Mật độ dân cao nhất; làng nghề cổ"
            }
        }
    },
    {
        "id": 2,
        "code": "BTBDHMT",
        "name": "Bắc Trung Bộ & Duyên hải Miền Trung",
        "enName": "North Central & Central Coast",
        "color": "#5a7f91",
        "accent": "#3b5968",
        "terrainDesc": "Lãnh thổ hẹp ngang, kéo dài dọc bờ biển; phía Tây là dãy Trường Sơn hùng vĩ, phía Đông là dải đồng bằng ven biển và nhiều vũng vịnh nước sâu.",
        "climateDesc": "Mùa hạ có gió Phơn Tây Nam khô nóng; mùa mưa lệch về thu - đông kèm theo bão nhiệt đới từ Biển Đông.",
        "strengths": "Kinh tế biển tổng hợp (hệ thống cảng nước sâu Nghi Sơn, Vũng Áng, Đà Nẵng, Dung Quất, Vân Phong, Cam Ranh; nghề cá, nghề muối Cà Ná - Sa Huỳnh) và Con đường Di sản Thế giới.",
        "specialty": {
            "id": "spec_2",
            "name": "Yến Sào Đảo Yến & Muối Tinh Khiết Sa Huỳnh",
            "shortName": "Yến Sào & Muối Biển",
            "icon": "🕊️",
            "baseCost": 2,
            "desc": "Báu vật dinh dưỡng từ những vách đá đảo khơi xa Khánh Hòa và cánh đồng muối trắng miền Trung."
        },
        "atlasGuide": {
            "location": [
                "Dải đất hẹp ngang, <strong>100% các tỉnh đều giáp biển</strong>.",
                "<strong>Đèo Hải Vân – Bạch Mã</strong> (~16°B) chia khí hậu Bắc – Nam.",
                "Chuỗi cảng nước sâu: <strong>Cảng Tiên Sa (Đà Nẵng)</strong>, <strong>Vân Phong</strong>, <strong>Cam Ranh</strong>."
            ],
            "nature": [
                "Bờ biển khúc khuỷu, nhiều <strong>vịnh kín nước sâu</strong>, đầm phá ven bờ.",
                "Mùa hạ chịu <strong>gió Phơn Tây Nam (gió Lào)</strong> khô nóng gay gắt.",
                "<strong>Mùa mưa lệch Thu – Đông</strong> (tháng 9–12), hay có bão, lũ lụt.",
                "<strong>Cực Nam Trung Bộ</strong> khô hạn, nhiều nắng nhất cả nước."
            ],
            "resources": [
                "Đầm phá nước lợ lớn nhất ĐNA: <strong>Tam Giang – Cầu Hai</strong> (Huế).",
                "<strong>Làm muối</strong> (Sa Huỳnh, Cà Ná); ngư trường giàu cá nhờ <strong>nước trồi</strong>.",
                "Khoáng sản: <strong>sắt Thạch Khê</strong>, <strong>titan</strong> ven biển, đá vôi, cát thủy tinh.",
                "<strong>Rừng phòng hộ Trường Sơn</strong> và <strong>rừng phi lao chắn cát</strong> ven biển."
            ],
            "economy": [
                "Phát triển <strong>kinh tế biển tổng hợp</strong>: cảng nước sâu, đánh bắt, du lịch.",
                "Trung tâm <strong>năng lượng gió và mặt trời</strong> hàng đầu (Ninh Thuận, Bình Thuận).",
                "Là <strong>cửa ngõ ra biển</strong> trực tiếp cho <strong>Tây Nguyên</strong> và nước Lào."
            ],
            "quickTags": {
                "nature": "100% giáp biển; gió Lào; mưa Thu–Đông",
                "mineral": "Sắt Thạch Khê, titan; điện gió, mặt trời",
                "agri": "Muối Sa Huỳnh–Cà Ná; cá nước trồi",
                "economy": "Kinh tế biển tổng hợp; cửa Tây Nguyên"
            }
        }
    },
    {
        "id": 3,
        "code": "TN",
        "name": "Tây Nguyên",
        "enName": "Central Highlands",
        "color": "#994920",
        "accent": "#6b3012",
        "terrainDesc": "Các cao nguyên xếp tầng bề mặt rộng lớn (Kon Tum, Pleiku, Đắk Lắk, Mơ Nông, Lâm Viên, Di Linh) phủ lớp đất đỏ bazan dày màu mỡ.",
        "climateDesc": "Cận xích đạo gió mùa phân hóa hai mùa mưa - khô rõ rệt; khí hậu mát mẻ trên các cao nguyên cao.",
        "strengths": "Vùng chuyên canh cây công nghiệp lâu năm lớn nhất Việt Nam (Cà phê số 1 cả nước, hồ tiêu, cao su, chè Lâm Đồng), thủy điện bậc thang và trữ lượng quặng Bô-xít hàng tỷ tấn.",
        "specialty": {
            "id": "spec_3",
            "name": "Cà Phê Buôn Ma Thuột & Hồ Tiêu Đất Đỏ",
            "shortName": "Cà Phê Đất Đỏ Bazan",
            "icon": "☕",
            "baseCost": 2,
            "desc": "Hạt cà phê Robusta thơm nồng trứ danh thế giới kết tinh từ tầng đất đỏ bazan núi lửa cổ."
        },
        "atlasGuide": {
            "location": [
                "<strong>Vùng kinh tế DUY NHẤT Việt Nam không giáp biển</strong>.",
                "Gồm 5 tỉnh: <strong>Đắk Lắk, Đắk Nông, Gia Lai, Kon Tum, Lâm Đồng</strong>.",
                "Xuất hàng ra biển ngắn nhất qua <strong>Quốc lộ 19 → Cảng Quy Nhơn</strong>."
            ],
            "nature": [
                "Các <strong>cao nguyên xếp tầng</strong> phủ <strong>đất đỏ bazan</strong> dày và màu mỡ.",
                "Khí hậu 2 mùa rõ; <strong>mùa khô sâu sắc, thiếu nước tưới</strong>.",
                "<strong>Rừng tự nhiên</strong> giữ nước ngầm, điều hòa dòng chảy cho hạ du."
            ],
            "resources": [
                "Thủ phủ <strong>Cà phê Robusta số 1 cả nước</strong>; mạnh về <strong>hồ tiêu</strong>, chè.",
                "<strong>Quặng Bô-xít</strong> hàng tỷ tấn (tập trung ở <strong>Đắk Nông, Lâm Đồng</strong>).",
                "<strong>Thủy điện bậc thang</strong> lớn thứ 2 nước trên <strong>sông Sê San, Srêpốk</strong>."
            ],
            "economy": [
                "Chuyên canh <strong>cây công nghiệp lâu năm</strong> xuất khẩu quy mô lớn.",
                "Phát triển công nghiệp <strong>khai khoáng bô-xít – alumin</strong> và thủy điện.",
                "Du lịch sinh thái cao nguyên và văn hóa <strong>Cồng chiêng, Nhà Rông</strong>."
            ],
            "quickTags": {
                "nature": "Không giáp biển; đất bazan; mùa khô sâu",
                "mineral": "Quặng Bô-xít tỷ tấn; Thủy điện Sê San",
                "agri": "Cà phê Robusta số 1, hồ tiêu, rừng",
                "economy": "Cây công nghiệp, alumin, xuất qua Quy Nhơn"
            }
        }
    },
    {
        "id": 4,
        "code": "DNB",
        "name": "Đông Nam Bộ",
        "enName": "Southeastern Region",
        "color": "#8a2430",
        "accent": "#5e141d",
        "terrainDesc": "Địa hình bán bình nguyên chuyển tiếp từ cao nguyên xuống đồng bằng, độ cao 20–200m, giàu đất đỏ bazan và đất xám phù sa cổ.",
        "climateDesc": "Cận xích đạo nóng ẩm quanh năm, nền nhiệt cao ổn định, rất ít chịu ảnh hưởng trực tiếp của bão.",
        "strengths": "Đầu tàu kinh tế số 1 Việt Nam (dẫn đầu GDP, công nghiệp công nghệ cao, xuất nhập khẩu và thu hút FDI), khai thác dầu khí thềm lục địa (Bạch Hổ, Rồng, Lan Tây) và thủ phủ cây Cao su.",
        "specialty": {
            "id": "spec_4",
            "name": "Mủ Cao Su Tự Nhiên & Dầu Thô Thềm Lục Địa",
            "shortName": "Vàng Trắng Cao Su & Dầu Khí",
            "icon": "🛢️",
            "baseCost": 2,
            "desc": "Nguồn nguyên liệu chiến lược từ những cánh rừng cao su bạt ngàn Bình Phước - Đồng Nai và giàn khoan dầu khí Vũng Tàu."
        },
        "atlasGuide": {
            "location": [
                "<strong>TP.HCM</strong>, Bình Dương, Bình Phước, Đồng Nai, Tây Ninh, <strong>Bà Rịa – Vũng Tàu</strong>.",
                "Cụm cảng siêu trọng: <strong>Cái Mép – Thị Vải</strong> và <strong>Sài Gòn</strong>.",
                "Cầu nối chiến lược giữa <strong>Tây Nguyên</strong> và <strong>Đồng bằng Sông Cửu Long</strong>."
            ],
            "nature": [
                "<strong>Bán bình nguyên thoải</strong>, đất xám và đất đỏ bazan, ít bão.",
                "<strong>Hồ Dầu Tiếng</strong> (270 km²): <strong>hồ thủy lợi nhân tạo lớn nhất nước</strong>.",
                "Có khu dự trữ sinh quyển <strong>rừng ngập mặn Cần Giờ</strong> (TP.HCM)."
            ],
            "resources": [
                "<strong>Dầu khí</strong> lớn nhất thềm lục địa (mỏ <strong>Bạch Hổ</strong>, Rồng).",
                "Đứng <strong>số 1 cả nước về cây Cao su</strong> (&gt;50% diện tích cả nước).",
                "Mạnh về <strong>hạt điều</strong>, hồ tiêu và cây ăn trái công nghệ cao."
            ],
            "economy": [
                "<strong>Đầu tàu kinh tế số 1 Việt Nam</strong>: dẫn đầu GRDP và xuất khẩu.",
                "Dẫn đầu <strong>công nghiệp chế biến</strong>, công nghệ cao và <strong>vốn FDI</strong>.",
                "Trung tâm tài chính, dịch vụ, logistics lớn nhất cả nước."
            ],
            "quickTags": {
                "nature": "Bán bình nguyên ít bão; Hồ Dầu Tiếng",
                "mineral": "Dầu mỏ & khí đốt (mỏ Bạch Hổ)",
                "agri": "Cao su số 1 (>50%), điều, trái cây",
                "economy": "Đầu tàu GRDP, FDI; cảng Cái Mép"
            }
        }
    },
    {
        "id": 5,
        "code": "DBSCL",
        "name": "Đồng bằng Sông Cửu Long",
        "enName": "Mekong River Delta",
        "color": "#659b38",
        "accent": "#446e22",
        "terrainDesc": "Đồng bằng châu thổ rộng lớn nhất (~40.000 km²), địa hình thấp phẳng, mạng lưới sông Tiền - sông Hậu và kênh rạch chằng chịt.",
        "climateDesc": "Cận xích đạo nóng ẩm, chế độ nước điều hòa kết hợp mùa nước nổi mang phù sa và nguồn lợi thủy sản phong phú.",
        "strengths": "Vựa lúa số 1 Việt Nam (>50% sản lượng lúa và >90% xuất khẩu gạo cả nước), dẫn đầu về nuôi trồng & đánh bắt thủy sản (cá tra, tôm) và vựa trái cây nhiệt đới.",
        "specialty": {
            "id": "spec_5",
            "name": "Gạo Thơm ST25 & Trái Cây Miệt Vườn Chín Rồng",
            "shortName": "Ngọc Thực Gạo ST25",
            "icon": "🌾",
            "baseCost": 2,
            "desc": "Hạt gạo ngon nhất thế giới và nông sản trù phú từ vùng châu thổ Cửu Long."
        },
        "atlasGuide": {
            "location": [
                "Châu thổ rộng nhất nước (~40.000 km²), hệ thống <strong>sông Tiền – sông Hậu</strong>.",
                "Tiêu biểu: <strong>Cần Thơ, Sóc Trăng, Cà Mau, Kiên Giang</strong> (lưu vực Mê Công).",
                "Cửa ngõ giao thương đường thủy: <strong>Thương Cảng Cần Thơ – Cửu Long</strong>."
            ],
            "nature": [
                "Địa hình thấp phẳng; <strong>đất phèn lớn nhất nước</strong> (~1,6 triệu ha).",
                "<strong>Mùa nước nổi</strong> điều hòa bởi <strong>Biển Hồ</strong>, mang phù sa màu mỡ.",
                "Thách thức lớn nhất: <strong>xâm nhập mặn</strong> và thiếu nước ngọt mùa khô."
            ],
            "resources": [
                "Đóng góp <strong>&gt;50% sản lượng lúa</strong>, <strong>&gt;90% gạo xuất khẩu</strong> (<strong>ST25 Sóc Trăng</strong>).",
                "Gần <strong>60% sản lượng thủy sản</strong> cả nước (<strong>tôm, cá tra</strong>); vựa trái cây.",
                "<strong>Rừng tràm U Minh</strong> và <strong>rừng ngập mặn Cà Mau</strong> đặc trưng.",
                "Khoáng sản: <strong>đá vôi Kiên Giang</strong>, <strong>khí đốt Tây Nam</strong> và than bùn."
            ],
            "economy": [
                "<strong>Vựa lương thực – thực phẩm số 1</strong> bảo đảm an ninh lương thực.",
                "Văn hóa sông nước đặc sắc: <strong>Chợ nổi Cây Bẹo</strong> (Cái Răng).",
                "Tiên phong mô hình <strong>&quot;thuận thiên&quot; luân canh Tôm – Lúa</strong> thích ứng mặn.",
                "Cung cấp nông thủy sản cho <strong>Đông Nam Bộ</strong> chế biến, xuất khẩu."
            ],
            "quickTags": {
                "nature": "Châu thổ thấp; đất phèn; xâm nhập mặn",
                "mineral": "Đá vôi Kiên Giang, khí đốt Tây Nam",
                "agri": ">50% lúa, >90% gạo XK, ~60% thủy sản",
                "economy": "Chợ nổi Cây Bẹo; thuận thiên Tôm–Lúa"
            }
        }
    }
];

window.GAME_DATA.regionVesselNames = {
    "0": [
        "Tàu Than Cái Lân",
        "Tàu Vịnh Hạ Long",
        "Tàu Hải Trình Vân Đồn"
    ],
    "1": [
        "Tàu Bạch Đằng",
        "Tàu Cảng Hải Phòng",
        "Tàu Viễn Dương Hồng Hà"
    ],
    "2": [
        "Tàu Tiên Sa",
        "Tàu Sông Hàn",
        "Tàu Nghinh Phong Miền Trung"
    ],
    "3": [
        "Tàu Thị Nại",
        "Tàu Hàng Quy Nhơn",
        "Tàu Cao Nguyên Hướng Biển"
    ],
    "4": [
        "Tàu Hàng Cái Mép",
        "Tàu Cửa Thị Vải",
        "Tàu Viễn Hải Sài Gòn"
    ],
    "5": [
        "Tàu Tây Đô",
        "Tàu Hậu Giang",
        "Tàu Phương Nam Cửu Long"
    ]
};

window.GAME_DATA.shipArchetypes = [
    {
        "id": 0,
        "name": "Hải Đội Hồng Hà",
        "vesselTitle": "Tàu Bạch Đằng",
        "color": "#ff2424",
        "sailColor": "#ff5252",
        "trimColor": "#ffd700",
        "style": "dragon_junk",
        "desc": "Thuyền buồm cánh dơi đỏ rực mũi chạm đầu Rồng uy nghiêm của vùng châu thổ Bắc Bộ."
    },
    {
        "id": 1,
        "name": "Hải Đội Hạ Long",
        "vesselTitle": "Tàu Vịnh Hạ Long",
        "color": "#00e676",
        "sailColor": "#69f0ae",
        "trimColor": "#ffd700",
        "style": "emerald_catamaran",
        "desc": "Thuyền hai thân xanh ngọc lục bảo nổi bật giữa hàng ngàn đảo đá vôi kỳ vĩ."
    },
    {
        "id": 2,
        "name": "Hải Đội Trường Sơn",
        "vesselTitle": "Tàu Tiên Sa",
        "color": "#00b0ff",
        "sailColor": "#40c4ff",
        "trimColor": "#ffffff",
        "style": "ocean_clipper",
        "desc": "Thuyền đi biển xanh lam rực sáng vượt sóng cả Duyên hải Miền Trung."
    },
    {
        "id": 3,
        "name": "Hải Đội Cửu Long",
        "vesselTitle": "Tàu Tây Đô",
        "color": "#ffea00",
        "sailColor": "#ffee58",
        "trimColor": "#ff6d00",
        "style": "golden_galley",
        "desc": "Tàu hoàng kim rực rỡ, linh hoạt luồn lách qua mọi vùng biển Nam Bộ."
    },
    {
        "id": 4,
        "name": "Hải Đội Sài Gòn",
        "vesselTitle": "Tàu Viễn Hải Sài Gòn",
        "color": "#e040fb",
        "sailColor": "#ea80fc",
        "trimColor": "#ffd700",
        "style": "imperial_bark",
        "desc": "Thương thuyền viễn dương sắc tím ánh kim nổi bật kết nối các thương cảng quốc tế."
    }
];
