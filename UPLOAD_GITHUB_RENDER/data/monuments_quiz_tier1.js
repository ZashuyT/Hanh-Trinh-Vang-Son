// ============================================================================
// THE GOLDEN JOURNEY — MONUMENT QUIZZES TIER 1 (Cấp 1 (Dễ))
// Automatically attaches to window.GAME_DATA.monuments[*].tieredQuizzes[1]
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

(function attachMonumentTier1Quizzes() {
    const tier1ByMonumentId = {
    "mon_halong": [
        {
            "q": "[Cấp 1 - Dễ] Vịnh Hạ Long thuộc tỉnh nào của vùng Trung du và Miền núi Bắc Bộ?",
            "options": [
                "Thành phố Hải Phòng (vùng Đồng bằng Sông Hồng)",
                "Tỉnh Quảng Ninh",
                "Tỉnh Thanh Hóa (vùng Bắc Trung Bộ ven biển)",
                "Tỉnh Khánh Hòa (vùng Duyên hải Nam Trung Bộ)"
            ],
            "correct": 1,
            "explanation": "Vịnh Hạ Long thuộc tỉnh Quảng Ninh — tỉnh ven biển duy nhất nằm trong vùng kinh tế Trung du và Miền núi Bắc Bộ.",
            "visualImg": "assets/monuments/halong.jpg",
            "visualCaption": "Quần thể đảo đá vôi Vịnh Hạ Long tại tỉnh Quảng Ninh (Vùng Trung du & Miền núi Bắc Bộ).",
            "visualCredit": "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: UNESCO World Heritage Centre"
        },
        {
            "q": "[Cấp 1 - Dễ] Khoáng sản nhiên liệu nào có trữ lượng lớn nhất cả nước tại tỉnh Quảng Ninh?",
            "options": [
                "Than đá Antraxit",
                "Quặng Bô-xít bazan",
                "Dầu thô thềm lục địa",
                "Khí đốt tự nhiên"
            ],
            "correct": 0,
            "explanation": "Bể than Đông Bắc tại Quảng Ninh chiếm trên 90% trữ lượng than đá của toàn Việt Nam, cung cấp nhiên liệu cho nhiệt điện và xuất khẩu.",
            "visualImg": "assets/monuments/halong.jpg",
            "visualCaption": "Quảng Ninh vừa sở hữu Di sản Vịnh Hạ Long vừa có bể than đá Antraxit lớn nhất Đông Nam Á.",
            "visualCredit": "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Cổng TTĐT tỉnh Quảng Ninh"
        }
    ],
    "mon_sapa": [
        {
            "q": "[Cấp 1 - Dễ] Đỉnh núi Fansipan ('Nóc nhà Đông Dương', cao 3.147,3 m) nằm trên dãy núi nào?",
            "options": [
                "Dãy Trường Sơn Bắc kéo dài dọc miền Trung",
                "Dãy núi cánh cung Đông Triều ở Đông Bắc",
                "Dãy Hoàng Liên Sơn",
                "Dãy Bạch Mã đâm ngang ra biển tại Huế"
            ],
            "correct": 2,
            "explanation": "Đỉnh Fansipan nằm trên dãy Hoàng Liên Sơn thuộc vùng núi Tây Bắc (giáp ranh hai tỉnh Lào Cai và Lai Châu).",
            "visualImg": "assets/monuments/sapa.jpg",
            "visualCaption": "Cảnh quan núi cao dãy Hoàng Liên Sơn và thung lũng ruộng bậc thang Sa Pa (Lào Cai).",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (Public Domain) • Nguồn: Cổng TTĐT tỉnh Lào Cai"
        },
        {
            "q": "[Cấp 1 - Dễ] Thị xã du lịch Sa Pa và danh thắng ruộng bậc thang nổi tiếng thuộc tỉnh nào?",
            "options": [
                "Tỉnh Điện Biên",
                "Tỉnh Sơn La",
                "Tỉnh Hà Giang",
                "Tỉnh Lào Cai"
            ],
            "correct": 3,
            "explanation": "Sa Pa nằm ở phía Tây Bắc tỉnh Lào Cai, nổi tiếng với đỉnh Fansipan, khí hậu mát mẻ quanh năm và ruộng bậc thang kỳ vĩ.",
            "visualImg": "assets/monuments/sapa.jpg",
            "visualCaption": "Hệ thống ruộng bậc thang giữ nước và chống xói mòn đất trên sườn núi dốc Sa Pa.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (Public Domain) • Nguồn: Cục Di sản Văn hóa"
        }
    ],
    "mon_vanmieu": [
        {
            "q": "[Cấp 1 - Dễ] Đồng bằng Sông Hồng được bồi đắp chủ yếu bởi phù sa của hai hệ thống sông nào?",
            "options": [
                "Sông Tiền và sông Hậu",
                "Sông Hồng và sông Thái Bình",
                "Sông Mã và sông Cả",
                "Sông Đồng Nai và sông Sài Gòn"
            ],
            "correct": 1,
            "explanation": "Đồng bằng châu thổ sông Hồng (rộng khoảng 15.000 km²) được hình thành do phù sa của hệ thống sông Hồng và hệ thống sông Thái Bình bồi tụ.",
            "visualImg": "assets/monuments/vanmieu.jpg",
            "visualCaption": "Văn Miếu – Quốc Tử Giám tại Thủ đô Hà Nội, trung tâm vùng châu thổ sông Hồng – Thái Bình.",
            "visualCredit": "Ảnh: Chuoibk / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: TTXVN"
        },
        {
            "q": "[Cấp 1 - Dễ] Văn Miếu – Quốc Tử Giám tọa lạc tại đô thị trung tâm nào của vùng Đồng bằng Sông Hồng?",
            "options": [
                "Thủ đô Hà Nội",
                "Thành phố cảng Hải Phòng ven vịnh Bắc Bộ",
                "Thành phố Nam Định ở phía Nam đồng bằng",
                "Thành phố Ninh Bình gần quần thể Tràng An"
            ],
            "correct": 0,
            "explanation": "Văn Miếu – Quốc Tử Giám nằm tại Thủ đô Hà Nội, là trường đại học đầu tiên của Việt Nam và biểu tượng truyền thống hiếu học của vùng Đồng bằng Sông Hồng.",
            "visualImg": "assets/monuments/vanmieu.jpg",
            "visualCaption": "Truyền thống hiếu học ngàn năm tại Văn Miếu – Quốc Tử Giám tạo nền tảng nhân lực chất lượng cao cho vùng ĐBSH.",
            "visualCredit": "Ảnh: Chuoibk / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Trung tâm VHKH Văn Miếu - Quốc Tử Giám"
        }
    ],
    "mon_phongnha": [
        {
            "q": "[Cấp 1 - Dễ] Hang Sơn Đoòng và Vườn Quốc gia Phong Nha – Kẻ Bàng thuộc tỉnh nào của Bắc Trung Bộ?",
            "options": [
                "Tỉnh Nghệ An",
                "Tỉnh Hà Tĩnh",
                "Tỉnh Quảng Bình",
                "Tỉnh Quảng Trị"
            ],
            "correct": 2,
            "explanation": "Vườn Quốc gia Phong Nha – Kẻ Bàng và hang Sơn Đoòng nằm tại tỉnh Quảng Bình — vùng Bắc Trung Bộ.",
            "visualImg": "assets/monuments/phongnha.jpg",
            "visualCaption": "Hệ thống thạch nhũ kỳ vĩ bên trong động Phong Nha (VQG Phong Nha – Kẻ Bàng, Quảng Bình).",
            "visualCredit": "Ảnh: Genghiskhanviet / Wikimedia Commons (Public Domain) • Nguồn: BQL VQG Phong Nha - Kẻ Bàng"
        },
        {
            "q": "[Cấp 1 - Dễ] Vườn Quốc gia Phong Nha – Kẻ Bàng được UNESCO ghi danh là loại hình di sản nào?",
            "options": [
                "Di sản Văn hóa Phi vật thể đại diện nhân loại",
                "Di sản Tư liệu ký ức thế giới khu vực châu Á",
                "Di sản Văn hóa Thế giới gắn với kiến trúc cổ",
                "Di sản Thiên nhiên Thế giới về địa chất – sinh học"
            ],
            "correct": 3,
            "explanation": "VQG Phong Nha – Kẻ Bàng hai lần được UNESCO công nhận là Di sản Thiên nhiên Thế giới theo tiêu chí địa chất – địa mạo (2003) và đa dạng sinh học (2015).",
            "visualImg": "assets/monuments/phongnha.jpg",
            "visualCaption": "Quảng Bình nằm ở phần eo đất hẹp ngang nhất Việt Nam, lưng tựa dãy Trường Sơn Bắc, mặt hướng ra Biển Đông.",
            "visualCredit": "Ảnh: Genghiskhanviet / Wikimedia Commons (Public Domain) • Nguồn: Cổng TTĐT tỉnh Quảng Bình"
        }
    ],
    "mon_hue": [
        {
            "q": "[Cấp 1 - Dễ] Quần thể Di tích Cố đô Huế được xây dựng bên bờ con sông nổi tiếng nào?",
            "options": [
                "Sông Thu Bồn chảy qua vùng Quảng Nam – Hội An",
                "Sông Hương",
                "Sông Hàn chảy qua trung tâm thành phố Đà Nẵng",
                "Sông Gianh chảy qua địa phận tỉnh Quảng Bình"
            ],
            "correct": 1,
            "explanation": "Sông Hương chảy qua trung tâm Kinh thành Huế là trục cảnh quan thiên nhiên và phong thủy quan trọng nhất của Cố đô.",
            "visualImg": "assets/monuments/hue.jpg",
            "visualCaption": "Ngọ Môn – Đại Nội Kinh thành Huế tọa lạc bên bờ bắc sông Hương.",
            "visualCredit": "Ảnh: NguyenThanhBac123 / Wikimedia Commons (CC0) • Nguồn: Trung tâm Bảo tồn Di tích Cố đô Huế"
        },
        {
            "q": "[Cấp 1 - Dễ] Hệ thống đầm phá nước lợ lớn nhất Đông Nam Á dọc ven biển Huế có tên là gì?",
            "options": [
                "Đầm phá Tam Giang – Cầu Hai",
                "Đầm Thị Nại – Quy Nhơn",
                "Đầm Ô Loan – Phú Yên",
                "Vịnh Vân Phong – Khánh Hòa"
            ],
            "correct": 0,
            "explanation": "Hệ đầm phá Tam Giang – Cầu Hai dài gần 70 km dọc bờ biển Huế là hệ đầm phá nước lợ lớn nhất khu vực Đông Nam Á.",
            "visualImg": "assets/monuments/hue.jpg",
            "visualCaption": "Thừa Thiên Huế sở hữu Quần thể Di tích Cố đô Huế và hệ đầm phá Tam Giang – Cầu Hai rộng hơn 216 km².",
            "visualCredit": "Ảnh: NguyenThanhBac123 / Wikimedia Commons (CC0) • Nguồn: Cổng TTĐT Thừa Thiên Huế"
        }
    ],
    "mon_myson": [
        {
            "q": "[Cấp 1 - Dễ] Thánh địa Mỹ Sơn và Đô thị cổ Hội An cùng nằm trên lưu vực con sông lớn nào?",
            "options": [
                "Sông Đà Rằng chảy qua vùng Phú Yên",
                "Sông Trà Khúc chảy qua tỉnh Quảng Ngãi",
                "Sông Thu Bồn",
                "Sông Cái chảy qua thành phố Nha Trang"
            ],
            "correct": 2,
            "explanation": "Sông Thu Bồn chảy từ miền núi Quảng Nam qua vùng phụ cận Mỹ Sơn và đổ ra biển tại Cửa Đại (Hội An), kết nối giao thương đường thủy từ thời cổ đại.",
            "visualImg": "assets/monuments/myson.jpg",
            "visualCaption": "Quần thể đền tháp Champa cổ tại Thánh địa Mỹ Sơn nằm trong thung lũng bên lưu vực sông Thu Bồn (Quảng Nam).",
            "visualCredit": "Ảnh: Chainwit. / Wikimedia Commons (CC BY 4.0) • Nguồn: Ban Quản lý Di sản Văn hóa Mỹ Sơn"
        },
        {
            "q": "[Cấp 1 - Dễ] Thánh địa Mỹ Sơn (tỉnh Quảng Nam) là Di sản Văn hóa Thế giới tiêu biểu của nền văn hóa cổ nào?",
            "options": [
                "Văn hóa Đông Sơn thời đại Hùng Vương",
                "Văn hóa Óc Eo ở vùng châu thổ Nam Bộ",
                "Văn hóa Sa Huỳnh ven biển cổ đại",
                "Văn hóa Champa với quần thể đền tháp gạch"
            ],
            "correct": 3,
            "explanation": "Thánh địa Mỹ Sơn là trung tâm tôn giáo và kiến trúc đền tháp gạch nung rực rỡ nhất của Vương quốc Champa cổ, được UNESCO vinh danh năm 1999.",
            "visualImg": "assets/monuments/myson.jpg",
            "visualCaption": "Duyên hải Nam Trung Bộ kết hợp du lịch Con đường Di sản Thế giới với kinh tế hàng hải và thủy sản.",
            "visualCredit": "Ảnh: Chainwit. / Wikimedia Commons (CC BY 4.0) • Nguồn: UNESCO Ref. 949"
        }
    ],
    "mon_taynguyen": [
        {
            "q": "[Cấp 1 - Dễ] Trong 6 vùng kinh tế của Việt Nam, vùng nào là vùng DUY NHẤT không giáp biển?",
            "options": [
                "Vùng Trung du và Miền núi Bắc Bộ",
                "Vùng Tây Nguyên",
                "Vùng Đông Nam Bộ",
                "Vùng Đồng bằng Sông Hồng"
            ],
            "correct": 1,
            "explanation": "Tây Nguyên gồm 5 tỉnh cao nguyên nội địa (Kon Tum, Gia Lai, Đắk Lắk, Đắk Nông, Lâm Đồng), là vùng kinh tế duy nhất ở Việt Nam không có đường bờ biển.",
            "visualImg": "assets/monuments/taynguyen.jpg",
            "visualCaption": "Không gian văn hóa Cồng chiêng Tây Nguyên — vùng kinh tế duy nhất của Việt Nam không giáp biển.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Bộ Văn hóa, Thể thao & Du lịch"
        },
        {
            "q": "[Cấp 1 - Dễ] Loại đất chiếm diện tích lớn nhất và thích hợp nhất để trồng Cà phê ở Tây Nguyên là gì?",
            "options": [
                "Đất phù sa ngọt ven các con sông lớn",
                "Đất phèn và đất mặn ở vùng trũng thấp",
                "Đất đỏ bazan",
                "Đất cát biển ven các dải cồn cát dài"
            ],
            "correct": 2,
            "explanation": "Đất đỏ bazan ở Tây Nguyên có tầng phong hóa dày, giàu dinh dưỡng, là nền tảng tạo nên vùng chuyên canh cà phê lớn nhất cả nước.",
            "visualImg": "assets/monuments/taynguyen.jpg",
            "visualCaption": "Vùng cao nguyên đất đỏ bazan Tây Nguyên là thủ phủ cà phê số 1 Việt Nam.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Báo Điện tử Chính phủ"
        }
    ],
    "mon_bennharong": [
        {
            "q": "[Cấp 1 - Dễ] Di tích lịch sử Bến Nhà Rồng (TP. Hồ Chí Minh) nằm bên bờ con sông nào?",
            "options": [
                "Sông Sài Gòn",
                "Sông Đồng Nai",
                "Sông Vàm Cỏ",
                "Sông Tiền Giang"
            ],
            "correct": 0,
            "explanation": "Bến Nhà Rồng tọa lạc tại ngã ba sông Sài Gòn – kênh Bến Nghé (TP. Hồ Chí Minh), nơi người thanh niên Nguyễn Tất Thành ra đi tìm đường cứu nước năm 1911.",
            "visualImg": "assets/monuments/bennharong.jpg",
            "visualCaption": "Di tích Bến Nhà Rồng bên sông Sài Gòn (TP. Hồ Chí Minh) — trung tâm vùng kinh tế Đông Nam Bộ.",
            "visualCredit": "Ảnh: Gary Todd / Wikimedia Commons (CC0) • Nguồn: Bảo tàng Hồ Chí Minh - Chi nhánh TP.HCM"
        },
        {
            "q": "[Cấp 1 - Dễ] Khoáng sản chiến lược quan trọng nhất ở thềm lục địa Đông Nam Bộ (mỏ Bạch Hổ, Rồng...) là gì?",
            "options": [
                "Quặng Apatit sản xuất phân lân hóa học",
                "Quặng Bô-xít trong lớp vỏ phong hóa",
                "Than đá Antraxit có nhiệt lượng cao",
                "Dầu thô và khí tự nhiên thềm lục địa"
            ],
            "correct": 3,
            "explanation": "Thềm lục địa phía Nam thuộc vùng Đông Nam Bộ là trung tâm khai thác dầu thô và khí đốt tự nhiên lớn nhất Việt Nam.",
            "visualImg": "assets/monuments/bennharong.jpg",
            "visualCaption": "Cụm cảng biển và thềm lục địa Đông Nam Bộ là tâm điểm kinh tế hàng hải và dầu khí của cả nước.",
            "visualCredit": "Ảnh: Gary Todd / Wikimedia Commons (CC0) • Nguồn: Cổng TTĐT TP. Hồ Chí Minh"
        }
    ],
    "mon_cairang": [
        {
            "q": "[Cấp 1 - Dễ] Hai nhánh sông chính của sông Mê Công khi chảy vào Đồng bằng Sông Cửu Long là gì?",
            "options": [
                "Sông Hồng và sông Thái Bình",
                "Sông Tiền và sông Hậu",
                "Sông Đồng Nai và sông Bé",
                "Sông Hương và sông Thu Bồn"
            ],
            "correct": 1,
            "explanation": "Sông Mê Công khi vào Đồng bằng Sông Cửu Long chia thành 2 nhánh lớn là sông Tiền và sông Hậu, đổ ra biển qua nhiều cửa sông.",
            "visualImg": "assets/monuments/mekong_basin.png",
            "visualCaption": "Bản đồ lưu vực sông Mê Công chảy vào Việt Nam qua hai nhánh sông Tiền và sông Hậu.",
            "visualCredit": "Bản đồ: Shannon1 / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Ủy hội Sông Mê Công Việt Nam"
        },
        {
            "q": "[Cấp 1 - Dễ] Cây sào tre dựng trên mũi ghe để treo mẫu nông sản bán tại Chợ nổi Cái Răng (Cần Thơ) gọi là gì?",
            "options": [
                "Cây Bẹo",
                "Cột buồm gió mùa Tây Nam truyền thống",
                "Cột mốc đo mực nước mùa nước nổi",
                "Cần cẩu bốc xếp trái cây lên bờ sông"
            ],
            "correct": 0,
            "explanation": "Thương hồ Chợ nổi Cái Răng dùng 'Cây Bẹo' treo mẫu trái cây, nông sản lên cao ('treo gì bán nấy') để người mua nhận biết từ xa giữa mặt sông rộng.",
            "visualImg": "assets/monuments/cairang.jpg",
            "visualCaption": "Ghe thuyền tấp nập giao thương nông sản tại Chợ nổi Cái Răng (TP. Cần Thơ).",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Cục Di sản Văn hóa"
        }
    ]
};

    const monuments = Array.isArray(window.GAME_DATA.monuments) ? window.GAME_DATA.monuments : [];
    monuments.forEach((mon) => {
        if (!mon || !mon.id) return;
        mon.tieredQuizzes = mon.tieredQuizzes || { 1: [], 2: [], 3: [] };
        if (Array.isArray(tier1ByMonumentId[mon.id])) {
            mon.tieredQuizzes[1] = tier1ByMonumentId[mon.id];
        }
    });
})();
