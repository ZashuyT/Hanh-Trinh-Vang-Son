// ============================================================================
// THE GOLDEN JOURNEY — MONUMENT QUIZZES TIER 1 (2025–2026 STANDARD: 34 PROVINCES)
// Automatically attaches to window.GAME_DATA.monuments[*].tieredQuizzes[1]
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

(function attachMonumentTier1Quizzes() {
    const tier1ByMonumentId = {
    "mon_halong": [
        {
            "q": "[Cấp 1 - Dễ] Vịnh Hạ Long thuộc tỉnh nào của vùng Đồng bằng sông Hồng?",
            "options": [
                "Tỉnh Ninh Bình (nổi tiếng quần thể Tràng An)",
                "Tỉnh Quảng Ninh",
                "Tỉnh Thanh Hóa (thuộc vùng Bắc Trung Bộ)",
                "Tỉnh Khánh Hòa (thuộc vùng Duyên hải Nam Trung Bộ và Tây Nguyên)"
            ],
            "correct": 1,
            "explanation": "Vịnh Hạ Long thuộc tỉnh Quảng Ninh — một trong 6 tỉnh/thành phố của vùng Đồng bằng sông Hồng (đã mở rộng thành Di sản Thiên nhiên Thế giới liên tỉnh Vịnh Hạ Long – Quần đảo Cát Bà).",
            "visualImg": "assets/monuments/halong.jpg",
            "visualCaption": "Quần thể đảo đá vôi Vịnh Hạ Long tại tỉnh Quảng Ninh (vùng Đồng bằng sông Hồng).",
            "visualCredit": "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: UNESCO World Heritage Centre"
        },
        {
            "q": "[Cấp 1 - Dễ] Khoáng sản nhiên liệu nào có trữ lượng lớn nhất cả nước tại tỉnh Quảng Ninh?",
            "options": [
                "Than đá Antraxit",
                "Quặng Bô-xít badan",
                "Dầu thô thềm lục địa",
                "Khí đốt tự nhiên"
            ],
            "correct": 0,
            "explanation": "Bể than Quảng Ninh (vùng Đồng bằng sông Hồng) có trữ lượng than đá antraxit lớn nhất cả nước, chất lượng tốt hàng đầu Đông Nam Á, phục vụ nhiệt điện và công nghiệp.",
            "visualImg": "assets/monuments/halong.jpg",
            "visualCaption": "Quảng Ninh vừa sở hữu Di sản Vịnh Hạ Long vừa có bể than đá Antraxit trữ lượng lớn nhất Việt Nam.",
            "visualCredit": "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Cổng TTĐT tỉnh Quảng Ninh"
        }
    ],
    "mon_sapa": [
        {
            "q": "[Cấp 1 - Dễ] Đỉnh núi Fansipan ('Nóc nhà Đông Dương', cao 3.147,3 m) nằm trên dãy núi nào?",
            "options": [
                "Dãy Trường Sơn Bắc kéo dài dọc Bắc Trung Bộ",
                "Dãy núi cánh cung Đông Triều ở Đông Bắc",
                "Dãy Hoàng Liên Sơn",
                "Dãy Bạch Mã đâm ngang ra biển tại TP. Huế"
            ],
            "correct": 2,
            "explanation": "Đỉnh Fansipan nằm trên dãy Hoàng Liên Sơn thuộc vùng Trung du và miền núi phía Bắc (giáp ranh hai tỉnh Lào Cai và Lai Châu).",
            "visualImg": "assets/monuments/sapa.jpg",
            "visualCaption": "Cảnh quan núi cao dãy Hoàng Liên Sơn và thung lũng ruộng bậc thang Sa Pa (Lào Cai).",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (Public Domain) • Nguồn: Cổng TTĐT tỉnh Lào Cai"
        },
        {
            "q": "[Cấp 1 - Dễ] Khu du lịch Sa Pa và danh thắng ruộng bậc thang Mường Hoa nổi tiếng thuộc tỉnh nào?",
            "options": [
                "Tỉnh Điện Biên",
                "Tỉnh Sơn La",
                "Tỉnh Tuyên Quang",
                "Tỉnh Lào Cai"
            ],
            "correct": 3,
            "explanation": "Sa Pa thuộc tỉnh Lào Cai (vùng Trung du và miền núi phía Bắc), nổi tiếng với đỉnh Fansipan, khí hậu mát mẻ quanh năm và ruộng bậc thang kỳ vĩ.",
            "visualImg": "assets/monuments/sapa.jpg",
            "visualCaption": "Hệ thống ruộng bậc thang giữ nước và chống xói mòn đất trên sườn núi dốc Sa Pa (Lào Cai).",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (Public Domain) • Nguồn: Cục Di sản Văn hóa"
        }
    ],
    "mon_vanmieu": [
        {
            "q": "[Cấp 1 - Dễ] Đồng bằng châu thổ sông Hồng được bồi đắp chủ yếu bởi phù sa của hai hệ thống sông nào?",
            "options": [
                "Sông Tiền và sông Hậu",
                "Sông Hồng và sông Thái Bình",
                "Sông Mã và sông Cả",
                "Sông Đồng Nai và sông Sài Gòn"
            ],
            "correct": 1,
            "explanation": "Phần đồng bằng châu thổ sông Hồng (khoảng 15 nghìn km², trong toàn vùng Đồng bằng sông Hồng rộng trên 21 nghìn km²) được hình thành do phù sa của hệ thống sông Hồng và hệ thống sông Thái Bình bồi tụ.",
            "visualImg": "assets/monuments/vanmieu.jpg",
            "visualCaption": "Văn Miếu – Quốc Tử Giám tại Thủ đô Hà Nội, trung tâm vùng châu thổ sông Hồng – Thái Bình.",
            "visualCredit": "Ảnh: Chuoibk / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: TTXVN"
        },
        {
            "q": "[Cấp 1 - Dễ] Văn Miếu – Quốc Tử Giám tọa lạc tại đô thị trung tâm nào của vùng Đồng bằng sông Hồng?",
            "options": [
                "Thủ đô Hà Nội",
                "Thành phố cảng Hải Phòng ven vịnh Bắc Bộ",
                "Tỉnh Hưng Yên ở trung tâm đồng bằng",
                "Tỉnh Ninh Bình gần quần thể Tràng An"
            ],
            "correct": 0,
            "explanation": "Văn Miếu (xây dựng năm 1070) – Quốc Tử Giám (thành lập năm 1076) tọa lạc tại Thủ đô Hà Nội, là trường đại học đầu tiên của Việt Nam và biểu tượng truyền thống hiếu học vùng Đồng bằng sông Hồng.",
            "visualImg": "assets/monuments/vanmieu.jpg",
            "visualCaption": "Truyền thống hiếu học ngàn năm tại Văn Miếu – Quốc Tử Giám tạo nền tảng nhân lực chất lượng cao cho vùng Đồng bằng sông Hồng.",
            "visualCredit": "Ảnh: Chuoibk / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Trung tâm VHKH Văn Miếu - Quốc Tử Giám"
        }
    ],
    "mon_phongnha": [
        {
            "q": "[Cấp 1 - Dễ] Hang Sơn Đoòng và Vườn Quốc gia Phong Nha – Kẻ Bàng thuộc tỉnh nào của vùng Bắc Trung Bộ?",
            "options": [
                "Tỉnh Nghệ An",
                "Tỉnh Hà Tĩnh",
                "Tỉnh Thanh Hóa",
                "Tỉnh Quảng Trị"
            ],
            "correct": 3,
            "explanation": "Vườn Quốc gia Phong Nha – Kẻ Bàng và hang Sơn Đoòng nằm tại tỉnh Quảng Trị — vùng Bắc Trung Bộ, nơi có phần eo đất hẹp ngang nhất Việt Nam (chưa đầy 50 km).",
            "visualImg": "assets/monuments/phongnha.jpg",
            "visualCaption": "Hệ thống thạch nhũ kỳ vĩ bên trong động Phong Nha (VQG Phong Nha – Kẻ Bàng, Quảng Trị).",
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
            "explanation": "VQG Phong Nha – Kẻ Bàng (Quảng Trị) hai lần được UNESCO công nhận là Di sản Thiên nhiên Thế giới theo tiêu chí địa chất – địa mạo (2003) và đa dạng sinh học (2015).",
            "visualImg": "assets/monuments/phongnha.jpg",
            "visualCaption": "Tỉnh Quảng Trị nằm ở phần eo đất hẹp ngang nhất Việt Nam, lưng tựa dãy Trường Sơn Bắc, mặt hướng ra Biển Đông.",
            "visualCredit": "Ảnh: Genghiskhanviet / Wikimedia Commons (Public Domain) • Nguồn: BQL VQG Phong Nha - Kẻ Bàng"
        }
    ],
    "mon_hue": [
        {
            "q": "[Cấp 1 - Dễ] Quần thể Di tích Cố đô Huế được xây dựng bên bờ con sông nổi tiếng nào?",
            "options": [
                "Sông Thu Bồn chảy qua địa phận TP. Đà Nẵng",
                "Sông Hương",
                "Sông Hàn chảy qua trung tâm TP. Đà Nẵng",
                "Sông Gianh chảy qua địa phận tỉnh Quảng Trị"
            ],
            "correct": 1,
            "explanation": "Sông Hương chảy qua trung tâm Kinh thành Huế (TP. Huế) là trục cảnh quan thiên nhiên và phong thủy quan trọng nhất của Cố đô.",
            "visualImg": "assets/monuments/hue.jpg",
            "visualCaption": "Ngọ Môn – Đại Nội Kinh thành Huế tọa lạc bên bờ bắc sông Hương (TP. Huế).",
            "visualCredit": "Ảnh: NguyenThanhBac123 / Wikimedia Commons (CC0) • Nguồn: Trung tâm Bảo tồn Di tích Cố đô Huế"
        },
        {
            "q": "[Cấp 1 - Dễ] Hệ thống đầm phá nước lợ lớn nhất Đông Nam Á dọc ven biển TP. Huế có tên là gì?",
            "options": [
                "Đầm phá Tam Giang – Cầu Hai",
                "Đầm Thị Nại – Quy Nhơn (Gia Lai)",
                "Đầm Ô Loan (Đắk Lắk)",
                "Vịnh Vân Phong (Khánh Hòa)"
            ],
            "correct": 0,
            "explanation": "Hệ đầm phá Tam Giang – Cầu Hai dài gần 70 km dọc bờ biển TP. Huế là hệ đầm phá nước lợ lớn nhất khu vực Đông Nam Á.",
            "visualImg": "assets/monuments/hue.jpg",
            "visualCaption": "TP. Huế sở hữu Quần thể Di tích Cố đô Huế và hệ đầm phá Tam Giang – Cầu Hai rộng hơn 216 km².",
            "visualCredit": "Ảnh: NguyenThanhBac123 / Wikimedia Commons (CC0) • Nguồn: Cổng TTĐT TP. Huế"
        }
    ],
    "mon_myson": [
        {
            "q": "[Cấp 1 - Dễ] Thánh địa Mỹ Sơn và Đô thị cổ Hội An cùng nằm trên lưu vực con sông lớn nào?",
            "options": [
                "Sông Ba (Đà Rằng) chảy qua tỉnh Đắk Lắk",
                "Sông Trà Khúc chảy qua tỉnh Quảng Ngãi",
                "Sông Thu Bồn",
                "Sông Cái chảy qua tỉnh Khánh Hòa"
            ],
            "correct": 2,
            "explanation": "Sông Thu Bồn chảy qua vùng phụ cận Thánh địa Mỹ Sơn và đổ ra biển tại Cửa Đại – Hội An (TP. Đà Nẵng), kết nối giao thương đường thủy từ thời cổ đại.",
            "visualImg": "assets/monuments/myson.jpg",
            "visualCaption": "Quần thể đền tháp Champa cổ tại Thánh địa Mỹ Sơn nằm trong thung lũng bên lưu vực sông Thu Bồn (TP. Đà Nẵng).",
            "visualCredit": "Ảnh: Chainwit. / Wikimedia Commons (CC BY 4.0) • Nguồn: Ban Quản lý Di sản Văn hóa Mỹ Sơn"
        },
        {
            "q": "[Cấp 1 - Dễ] Thánh địa Mỹ Sơn (TP. Đà Nẵng) là Di sản Văn hóa Thế giới tiêu biểu của nền văn hóa cổ nào?",
            "options": [
                "Văn hóa Đông Sơn thời đại Hùng Vương",
                "Văn hóa Óc Eo ở vùng châu thổ Nam Bộ",
                "Văn hóa Sa Huỳnh ven biển cổ đại",
                "Văn hóa Champa với quần thể đền tháp gạch"
            ],
            "correct": 3,
            "explanation": "Thánh địa Mỹ Sơn (TP. Đà Nẵng) là trung tâm tôn giáo và kiến trúc đền tháp gạch nung rực rỡ nhất của Vương quốc Champa cổ, được UNESCO vinh danh năm 1999.",
            "visualImg": "assets/monuments/myson.jpg",
            "visualCaption": "Vùng Duyên hải Nam Trung Bộ và Tây Nguyên kết hợp du lịch di sản với kinh tế hàng hải và cây công nghiệp.",
            "visualCredit": "Ảnh: Chainwit. / Wikimedia Commons (CC BY 4.0) • Nguồn: UNESCO Ref. 949"
        }
    ],
    "mon_taynguyen": [
        {
            "q": "[Cấp 1 - Dễ] Trong 6 vùng kinh tế – xã hội hiện nay của Việt Nam, vùng nào là vùng DUY NHẤT hoàn toàn không giáp biển?",
            "options": [
                "Vùng Trung du và miền núi phía Bắc",
                "Vùng Duyên hải Nam Trung Bộ và Tây Nguyên",
                "Vùng Đông Nam Bộ",
                "Vùng Đồng bằng sông Hồng"
            ],
            "correct": 0,
            "explanation": "Theo 6 vùng kinh tế – xã hội hiện hành (34 tỉnh/TP), Trung du và miền núi phía Bắc (9 tỉnh nội địa) là vùng duy nhất không giáp biển; còn 5 vùng còn lại (kể cả Duyên hải Nam Trung Bộ và Tây Nguyên) đều giáp biển.",
            "visualImg": "assets/monuments/taynguyen.jpg",
            "visualCaption": "Không gian văn hóa Cồng chiêng Tây Nguyên nay thuộc vùng Duyên hải Nam Trung Bộ và Tây Nguyên kết nối liền mạch ra Biển Đông.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Bộ Văn hóa, Thể thao & Du lịch"
        },
        {
            "q": "[Cấp 1 - Dễ] Loại đất đặc trưng có diện tích lớn nhất cả nước tập trung trên các cao nguyên Tây Nguyên và thích hợp nhất để trồng Cà phê là gì?",
            "options": [
                "Đất phù sa ngọt ven các con sông lớn",
                "Đất phèn và đất mặn ở vùng trũng thấp",
                "Đất đỏ badan",
                "Đất cát biển ven các dải cồn cát dài"
            ],
            "correct": 2,
            "explanation": "Đất đỏ badan trên các cao nguyên Tây Nguyên có tầng phong hóa dày, giàu dinh dưỡng và diện tích lớn nhất cả nước, là nền tảng tạo nên vùng chuyên canh cà phê đứng đầu Việt Nam.",
            "visualImg": "assets/monuments/taynguyen.jpg",
            "visualCaption": "Vùng cao nguyên đất đỏ badan là thủ phủ cà phê số 1 Việt Nam.",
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
                "Sông Tiền"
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
            "explanation": "Thềm lục địa phía Nam thuộc vùng Đông Nam Bộ (TP. Hồ Chí Minh) là trung tâm khai thác dầu thô và khí đốt tự nhiên lớn nhất Việt Nam.",
            "visualImg": "assets/monuments/bennharong.jpg",
            "visualCaption": "Cụm cảng biển và thềm lục địa Đông Nam Bộ là tâm điểm kinh tế hàng hải và dầu khí của cả nước.",
            "visualCredit": "Ảnh: Gary Todd / Wikimedia Commons (CC0) • Nguồn: Cổng TTĐT TP. Hồ Chí Minh"
        }
    ],
    "mon_cairang": [
        {
            "q": "[Cấp 1 - Dễ] Hai nhánh sông chính của sông Mê Công khi chảy vào Đồng bằng sông Cửu Long là gì?",
            "options": [
                "Sông Hồng và sông Thái Bình",
                "Sông Tiền và sông Hậu",
                "Sông Đồng Nai và sông Bé",
                "Sông Hương và sông Thu Bồn"
            ],
            "correct": 1,
            "explanation": "Sông Mê Công khi vào Đồng bằng sông Cửu Long chia thành 2 nhánh lớn là sông Tiền và sông Hậu, đổ ra biển qua nhiều cửa sông.",
            "visualImg": "assets/monuments/mekong_basin.png",
            "visualCaption": "Bản đồ lưu vực sông Mê Công chảy vào Việt Nam qua hai nhánh sông Tiền và sông Hậu.",
            "visualCredit": "Bản đồ: Shannon1 / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Ủy hội Sông Mê Công Việt Nam"
        },
        {
            "q": "[Cấp 1 - Dễ] Cây sào tre dựng trên mũi ghe để treo mẫu nông sản bán tại Chợ nổi Cái Răng (TP. Cần Thơ) gọi là gì?",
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
