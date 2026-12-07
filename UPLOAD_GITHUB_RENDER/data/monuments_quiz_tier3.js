// ============================================================================
// THE GOLDEN JOURNEY — MONUMENT QUIZZES TIER 3 (Cấp 3 (Khó))
// Automatically attaches to window.GAME_DATA.monuments[*].tieredQuizzes[3]
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

(function attachMonumentTier3Quizzes() {
    const tier3ByMonumentId = {
    "mon_halong": [
        {
            "q": "[Cấp 3 - Khó] Vì sao hai dạng địa mạo 'Fengcong' và 'Fenglin' ở Vịnh Hạ Long được UNESCO đánh giá là giá trị địa chất nổi bật toàn cầu?",
            "options": [
                "Phản ánh sự xen kẽ giữa các rạn san hô hóa thạch cổ và đầm lầy rừng ngập mặn ven bờ",
                "Thể hiện quá trình bào mòn băng hà cổ tạo ra các thung lũng vịnh hẹp có vách đá granit",
                "Thể hiện hai giai đoạn tiến hóa Karst nhiệt đới ẩm đỉnh cao: cụm chóp nối chân và tháp vách đứng ngập nước",
                "Chứng minh hoạt động phun trào núi lửa dưới đáy biển tạo nên các cột bazan lục giác ven vịnh"
            ],
            "correct": 2,
            "explanation": "Theo hồ sơ địa chất UNESCO của Vịnh Hạ Long, Fengcong (cụm chóp đá vôi chung chân đế) và Fenglin (tháp đá vôi vách đứng cô lập) là hai giai đoạn tiến hóa Karst đỉnh cao hiếm có trên thế giới.",
            "visualImg": "assets/monuments/halong.jpg",
            "visualCaption": "Sự giao thoa giữa cụm đảo chóp nón (Fengcong) và đảo tháp vách đứng (Fenglin) trên Vịnh Hạ Long.",
            "visualCredit": "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Ban Quản lý Vịnh Hạ Long"
        },
        {
            "q": "[Cấp 3 - Khó] Nguyên nhân địa chất nào tạo nên hệ sinh thái khép kín độc đáo 'Áng' và 'Tùng' trong lòng các đảo đá vôi Vịnh Hạ Long – Cát Bà?",
            "options": [
                "Hố sụt Karst ngập biển thông qua hang ngầm",
                "Các hồ nước ngọt trên núi cao bị ngăn cách hoàn toàn bởi đập đá nhân tạo thời cổ",
                "Các nhánh sông phù sa ngọt từ đất liền chảy xuyên qua thềm lục địa đổ ra giữa đảo",
                "Các hố khai thác than lộ thiên bị sạt lở và ngập nước biển sau các đợt bão lớn"
            ],
            "correct": 0,
            "explanation": "Áng là các hố sụt Karst (dolines) ngập nước biển khép kín trong lòng đảo, thông với biển qua hang ngầm/khe hẹp; Tùng là vụng biển ăn sâu vào đảo, lưu giữ hệ sinh thái đặc hữu nguyên sơ.",
            "visualImg": "assets/monuments/halong.jpg",
            "visualCaption": "Cấu trúc đảo đá vôi rỗng với các hồ nước mặn kín (Áng) và vụng kín (Tùng).",
            "visualCredit": "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Viện Địa chất & Khoáng sản Việt Nam"
        }
    ],
    "mon_sapa": [
        {
            "q": "[Cấp 3 - Khó] Vì sao 'Đai ôn đới gió mùa trên núi' (đất mùn thô, đỗ quyên, lãnh sam, trúc lùn) ở Việt Nam chỉ xuất hiện duy nhất trên dãy Hoàng Liên Sơn?",
            "options": [
                "Vì Hoàng Liên Sơn nằm sát bờ Biển Đông nên đón luồng không khí lạnh ẩm quanh năm",
                "Vì chỉ có dãy Hoàng Liên Sơn đạt độ cao trên 2.600 m làm nhiệt độ quanh năm dưới 15°C",
                "Vì đây là khu vực duy nhất ở miền Bắc có lớp đất đỏ bazan hình thành từ núi lửa cổ",
                "Vì dãy núi này chạy theo hướng Đông – Tây nên giữ lại toàn bộ tuyết rơi suốt bốn mùa"
            ],
            "correct": 1,
            "explanation": "Theo quy luật đai cao, đai ôn đới gió mùa trên núi ở Việt Nam bắt đầu từ độ cao trên 2.600 m (nhiệt độ quanh năm dưới 15°C), chỉ xuất hiện duy nhất trên khối núi Hoàng Liên Sơn.",
            "visualImg": "assets/monuments/sapa.jpg",
            "visualCaption": "Phân hóa đai cao tự nhiên trên dãy Hoàng Liên Sơn (Lào Cai).",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (Public Domain) • Nguồn: Sách giáo khoa Địa lý 12 – NXB Giáo dục"
        }
    ],
    "mon_vanmieu": [
        {
            "q": "[Cấp 3 - Khó] So sánh sản xuất lúa giữa Đồng bằng Sông Hồng và Đồng bằng Sông Cửu Long, vì sao ĐBSH dẫn đầu năng suất (tạ/ha) nhưng xuất khẩu gạo ít hơn nhiều?",
            "options": [
                "Đất phù sa sông Hồng kém màu mỡ hơn đất phèn ở Đồng bằng Sông Cửu Long",
                "Đồng bằng Sông Hồng thiếu hệ thống thủy lợi và chưa áp dụng giống lúa mới",
                "Khí hậu mùa đông lạnh khiến ĐBSH chỉ trồng được duy nhất 1 vụ lúa mỗi năm",
                "Thâm canh rất cao nhưng quỹ đất lúa nhỏ và dân số quá đông nên tiêu thụ nội vùng lớn"
            ],
            "correct": 3,
            "explanation": "Nhờ trình độ thâm canh và thủy lợi hoàn chỉnh, năng suất lúa ĐBSH cao nhất nước; song diện tích đất trồng lúa nhỏ và mật độ dân số rất cao nên lượng gạo dư thừa để xuất khẩu thấp hơn nhiều so với ĐBSCL.",
            "visualImg": "assets/monuments/vanmieu.jpg",
            "visualCaption": "Đồng bằng Sông Hồng dẫn đầu cả nước về trình độ thâm canh và năng suất lúa trên một đơn vị diện tích.",
            "visualCredit": "Ảnh: Chuoibk / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Tổng cục Thống kê Việt Nam"
        }
    ],
    "mon_phongnha": [
        {
            "q": "[Cấp 3 - Khó] Vì sao cơ cấu nông – lâm – ngư nghiệp của các tỉnh Bắc Trung Bộ luôn gắn liền với mô hình 'Lát cắt lãnh thổ từ Tây sang Đông'?",
            "options": [
                "Do mọi tỉnh đều có địa hình phân bậc tuần tự: núi Trường Sơn – đồi trước núi – đồng bằng hẹp – biển đảo",
                "Do tất cả các con sông lớn trong vùng đều chảy ngược từ bờ Biển Đông lên biên giới Việt – Lào",
                "Do toàn bộ vùng chỉ có một dạng địa hình cao nguyên bazan bằng phẳng kéo dài ra tận bờ biển",
                "Do phía Tây thuộc đới khí hậu hàn đới băng tuyết còn phía Đông thuộc khí hậu xích đạo ẩm"
            ],
            "correct": 0,
            "explanation": "Mỗi tỉnh Bắc Trung Bộ đều có đủ 4 dải địa hình nối tiếp từ Tây sang Đông; khai thác liên hoàn 'Rừng – Đồi – Đồng bằng – Biển' vừa tạo thế mạnh tổng hợp vừa giảm nhẹ thiên tai.",
            "visualImg": "assets/monuments/phongnha.jpg",
            "visualCaption": "Mô hình kinh tế liên hoàn từ rừng đầu nguồn Trường Sơn (Phong Nha) xuống đồng bằng và biển Đông.",
            "visualCredit": "Ảnh: Genghiskhanviet / Wikimedia Commons (Public Domain) • Nguồn: Sách giáo khoa Địa lý 12"
        }
    ],
    "mon_hue": [
        {
            "q": "[Cấp 3 - Khó] Nguyên nhân chủ yếu khiến lũ trên sông Hương, sông Bồ và các sông miền Trung thường lên rất nhanh khi có mưa bão là gì?",
            "options": [
                "Lòng sông kéo dài hàng nghìn km qua đồng bằng thấp phẳng nên nước thoát ra biển rất chậm",
                "Băng tuyết trên đỉnh dãy Bạch Mã tan chảy đột ngột kết hợp triều cường dâng cao",
                "Sông ngắn, dốc do núi sát biển",
                "Hệ thống đê điều ven sông quá cao làm dòng chảy bị dồn ứ hoàn toàn ở vùng cửa biển"
            ],
            "correct": 2,
            "explanation": "Do lãnh thổ miền Trung hẹp ngang và dãy Trường Sơn đâm sát biển, các con sông đều ngắn, độ dốc lòng sông lớn nên nước mưa tập trung cực nhanh gây lũ lên đột ngột.",
            "visualImg": "assets/monuments/haivan_pass.jpg",
            "visualCaption": "Địa hình núi cao đâm sát biển khiến mạng lưới sông ngòi miền Trung ngắn và dốc.",
            "visualCredit": "Ảnh: Viethavvh / Vietnamese Wikipedia (Public Domain) • Nguồn: Sách giáo khoa Địa lý 12"
        }
    ],
    "mon_myson": [
        {
            "q": "[Cấp 3 - Khó] Nguyên nhân tự nhiên chủ yếu khiến cực Nam Trung Bộ (Ninh Thuận – Bình Thuận) có lượng mưa thấp nhất Việt Nam (700–800 mm/năm) là gì?",
            "options": [
                "Nằm ở vĩ độ cao nhất cả nước nên lượng bức xạ mặt trời và bốc hơi rất thấp",
                "Bờ biển và địa hình chạy song song hướng gió Tây Nam, lại khuất gió mùa Đông Bắc",
                "Diện tích rừng ngập mặn quá lớn hấp thụ gần hết hơi ẩm từ Biển Đông thổi vào",
                "Không tiếp giáp trực tiếp với Biển Đông nên không đón được khối khí ẩm đại dương"
            ],
            "correct": 1,
            "explanation": "Hướng bờ biển và các khối núi cực Nam Trung Bộ gần như song song với gió mùa Tây Nam mùa hạ và nằm ở sườn khuất gió mùa Đông Bắc, tạo tiểu vùng khô hạn đặc thù.",
            "visualImg": "assets/monuments/myson.jpg",
            "visualCaption": "Địa hình song song với hướng gió tạo nên tiểu vùng khí hậu khô hạn đặc trưng ở cực Nam Trung Bộ.",
            "visualCredit": "Ảnh: Chainwit. / Wikimedia Commons (CC BY 4.0) • Nguồn: Viện Địa lý Việt Nam"
        }
    ],
    "mon_taynguyen": [
        {
            "q": "[Cấp 3 - Khó] Dù nằm ở vĩ độ cận xích đạo phía Nam, vì sao cao nguyên Lâm Viên (Đà Lạt – Lâm Đồng) vẫn chuyên canh mạnh chè, rau và hoa ôn đới quanh năm?",
            "options": [
                "Nhờ độ cao ~1.500 m làm nền nhiệt giảm theo quy luật đai cao",
                "Nhờ chịu tác động trực tiếp của các đợt gió mùa Đông Bắc lạnh buốt từ miền Bắc tràn xuống",
                "Nhờ nằm ở vĩ độ cao nhất trên bản đồ Việt Nam nên có mùa đông lạnh kéo dài 4 tháng",
                "Nhờ địa hình trũng thấp hơn mực nước biển nên nhận được không khí mát từ đại dương"
            ],
            "correct": 0,
            "explanation": "Theo quy luật đai cao (lên cao 100 m nhiệt độ giảm ~0,6°C), cao nguyên Lâm Viên cao khoảng 1.500 m có khí hậu mát mẻ quanh năm (~18°C), rất lý tưởng cho cây chè, rau và hoa ôn đới.",
            "visualImg": "assets/monuments/taynguyen.jpg",
            "visualCaption": "Quy luật đai cao trên các cao nguyên trên 1.000m (như Lâm Viên) tạo khí hậu mát mẻ quanh năm.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Cổng TTĐT tỉnh Lâm Đồng"
        }
    ],
    "mon_bennharong": [
        {
            "q": "[Cấp 3 - Khó] So với các bến cảng nội đô nằm sâu trong sông Sài Gòn, cụm cảng Cái Mép – Thị Vải (Bà Rịa – Vũng Tàu) có ưu thế chiến lược nào?",
            "options": [
                "Nằm hoàn toàn trong vùng nước ngọt cách bờ biển hơn 200 km nên ít bị ăn mòn tàu",
                "Chuyên phục vụ các đội ghe thuyền nhỏ dưới 5 tấn vận chuyển nông sản nội địa",
                "Nằm trên vùng cao nguyên đá cứng nên không bị ảnh hưởng bởi thủy triều lên xuống",
                "Sát cửa biển, luồng sâu tự nhiên đón siêu tàu container đi thẳng Âu – Mỹ"
            ],
            "correct": 3,
            "explanation": "Các cảng nội đô sông Sài Gòn bị giới hạn độ sâu luồng và tĩnh không cầu, còn Cái Mép – Thị Vải nằm sát biển với luồng sâu tự nhiên (-14 m đến -16 m) đón siêu tàu mẹ trên 100.000–200.000 DWT.",
            "visualImg": "assets/monuments/mangrove_cangio.jpg",
            "visualCaption": "Hệ thống sông và cửa biển qua rừng ngập mặn Cần Giờ – Thị Vải mở ra tuyến hàng hải quốc tế của Đông Nam Bộ.",
            "visualCredit": "Ảnh: Tho nau / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Cục Hàng hải Việt Nam"
        }
    ],
    "mon_cairang": [
        {
            "q": "[Cấp 3 - Khó] Trước thách thức xâm nhập mặn sâu vào mùa khô ở ven biển Đồng bằng Sông Cửu Long, giải pháp canh tác 'Thuận thiên' nào bền vững nhất?",
            "options": [
                "Đắp đê bê tông bịt kín toàn bộ các cửa sông Cửu Long để ngăn nước biển vào",
                "Luân canh một vụ Tôm (mùa khô) – một vụ Lúa chịu mặn (mùa mưa)",
                "Bơm nước biển mặn tràn ngập đồng ruộng quanh năm để trồng lúa truyền thống",
                "Phá bỏ toàn bộ đai rừng ngập mặn ven biển để chuyển sang trồng cây thông ôn đới"
            ],
            "correct": 1,
            "explanation": "Mô hình luân canh Tôm – Lúa ('con tôm ôm cây lúa') tận dụng nước lợ mùa khô nuôi tôm và nước mưa mùa mưa rửa mặn trồng lúa thơm chịu mặn (ST24, ST25), vừa hiệu quả kinh tế vừa bền vững sinh thái.",
            "visualImg": "assets/monuments/cairang.jpg",
            "visualCaption": "Mô hình kinh tế nông – thủy sản thuận thiên giúp ĐBSCL giữ vững vị thế vựa lúa và thủy sản số 1 Việt Nam.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Nghị quyết 120/NQ-CP về phát triển bền vững ĐBSCL"
        }
    ]
};

    const monuments = Array.isArray(window.GAME_DATA.monuments) ? window.GAME_DATA.monuments : [];
    monuments.forEach((mon) => {
        if (!mon || !mon.id) return;
        mon.tieredQuizzes = mon.tieredQuizzes || { 1: [], 2: [], 3: [] };
        if (Array.isArray(tier3ByMonumentId[mon.id])) {
            mon.tieredQuizzes[3] = tier3ByMonumentId[mon.id];
        }
    });
})();
