// ============================================================================
// THE GOLDEN JOURNEY — MONUMENT QUIZZES TIER 2 (2025–2026 STANDARD: 34 PROVINCES)
// Automatically attaches to window.GAME_DATA.monuments[*].tieredQuizzes[2]
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

(function attachMonumentTier2Quizzes() {
    const tier2ByMonumentId = {
    "mon_halong": [
        {
            "q": "[Cấp 2 - Trung bình] Dạng địa hình đặc trưng nhất giúp Vịnh Hạ Long hai lần được UNESCO vinh danh Di sản Thiên nhiên Thế giới là gì?",
            "options": [
                "Miệng núi lửa badan cổ bị biển tiến ngập chìm",
                "Vịnh hẹp Fjord do băng hà cổ bào mòn sâu",
                "Địa hình Karst đá vôi ngập nước",
                "Đồng bằng châu thổ phù sa sông Thái Bình mở rộng"
            ],
            "correct": 2,
            "explanation": "Vịnh Hạ Long là mẫu hình tiêu biểu toàn cầu về quá trình tiến hóa địa hình Karst đá vôi nhiệt đới ẩm bị biển tiến làm ngập chìm.",
            "visualImg": "assets/monuments/halong.jpg",
            "visualCaption": "Các tháp và chóp đá vôi Karst ngập chìm trong nước biển tại Vịnh Hạ Long.",
            "visualCredit": "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: UNESCO Ref. 672ter"
        },
        {
            "q": "[Cấp 2 - Trung bình] Hệ thống gần 2.000 hòn đảo (chủ yếu là đảo đá vôi) bao bọc Vịnh Hạ Long mang lại điều kiện thuận lợi nổi bật nào cho kinh tế biển Quảng Ninh?",
            "options": [
                "Tạo mặt nước êm kín gió cho cảng nước sâu và nuôi trồng thủy sản lồng bè",
                "Ngăn hoàn toàn thủy triều lên xuống giúp nước vịnh đứng yên quanh năm",
                "Tạo nguồn phù sa sông lớn bồi tụ nhanh mở rộng đất trồng lúa nước ven bờ",
                "Cung cấp lượng nước ngọt dồi dào cho toàn bộ các khu công nghiệp ven vịnh"
            ],
            "correct": 0,
            "explanation": "Hàng ngàn hòn đảo đóng vai trò bức tường chắn sóng gió tự nhiên, tạo vùng vịnh kín gió, luồng lạch sâu lý tưởng cho cảng Cái Lân và nuôi thủy sản lồng bè.",
            "visualImg": "assets/monuments/halong.jpg",
            "visualCaption": "Mặt nước êm ả được che chắn bởi hàng ngàn hòn đảo trên Vịnh Hạ Long.",
            "visualCredit": "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Báo Nhân Dân"
        }
    ],
    "mon_sapa": [
        {
            "q": "[Cấp 2 - Trung bình] Vai trò địa lý tự nhiên nổi bật của dãy Hoàng Liên Sơn đối với khí hậu vùng núi Tây Bắc nước ta là gì?",
            "options": [
                "Mở rộng hình cánh cung hút mạnh gió mùa Đông Bắc vào sâu nội địa",
                "Chắn gió mùa Đông Bắc làm mùa đông ở vùng núi thấp Tây Bắc ngắn và ấm hơn Đông Bắc",
                "Tạo hiệu ứng gió Phơn khô nóng kéo dài suốt cả mùa đông ở Lào Cai",
                "Ngăn hoàn toàn mưa mùa hạ khiến Tây Bắc trở thành vùng khô hạn nhất nước"
            ],
            "correct": 1,
            "explanation": "Khác với vùng Đông Bắc có các cánh cung mở đón gió lạnh, vùng núi thấp Tây Bắc được dãy Hoàng Liên Sơn cao đồ sộ che chắn nên mùa đông ngắn và ít khắc nghiệt hơn (trong khi vùng núi cao vẫn rất lạnh do độ cao).",
            "visualImg": "assets/monuments/sapa.jpg",
            "visualCaption": "Dãy Hoàng Liên Sơn chạy hướng Tây Bắc – Đông Nam tạo bức tường chắn gió mùa Đông Bắc.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (Public Domain) • Nguồn: Viện Địa lý Việt Nam"
        },
        {
            "q": "[Cấp 2 - Trung bình] Mỏ khoáng sản phi kim loại lớn nhất Việt Nam tại Lào Cai (quê hương Sa Pa) phục vụ ngành công nghiệp hóa chất là gì?",
            "options": [
                "Cát trắng thủy tinh ven thung lũng sông Hồng",
                "Muối mỏ Kali dùng trong chế biến thực phẩm",
                "Đá vôi trắng phục vụ xuất khẩu vật liệu xây dựng",
                "Quặng Apatit Cam Đường"
            ],
            "correct": 3,
            "explanation": "Mỏ Apatit Cam Đường (Lào Cai) có trữ lượng lớn nhất cả nước, là nguồn nguyên liệu trụ cột cho ngành công nghiệp sản xuất phân lân.",
            "visualImg": "assets/monuments/sapa.jpg",
            "visualCaption": "Lào Cai nổi tiếng với cả du lịch sinh thái Sa Pa và mỏ quặng Apatit Cam Đường lớn nhất nước.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (Public Domain) • Nguồn: Cổng TTĐT Lào Cai"
        }
    ],
    "mon_vanmieu": [
        {
            "q": "[Cấp 2 - Trung bình] Hệ quả địa lý tự nhiên đáng chú ý nhất đối với vùng đất 'trong đê' ở Đồng bằng sông Hồng là gì?",
            "options": [
                "Thường xuyên bị nước biển mặn tràn sâu vào làm tăng độ mặn đất canh tác",
                "Không còn được bồi tụ phù sa tự nhiên hằng năm và hình thành nhiều ô trũng",
                "Được phù sa sông Hồng bồi cao thêm hàng mét sau mỗi mùa mưa lũ lớn",
                "Chuyển hóa dần thành địa hình đá vôi Karst có nhiều hang động ngầm"
            ],
            "correct": 1,
            "explanation": "Hệ thống đê ngăn lũ bảo vệ dân cư và mùa màng, nhưng khiến đất trong đê không còn nhận phù sa mới hằng năm, bị chia cắt thành nhiều ô trũng cần thâm canh cải tạo.",
            "visualImg": "assets/monuments/vanmieu.jpg",
            "visualCaption": "Văn minh châu thổ sông Hồng gắn liền với hệ thống đê điều trị thủy và thâm canh nông nghiệp.",
            "visualCredit": "Ảnh: Chuoibk / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Viện Địa lý Việt Nam"
        },
        {
            "q": "[Cấp 2 - Trung bình] Điều kiện khí hậu đặc trưng nào giúp Đồng bằng sông Hồng đưa Vụ Đông thành vụ sản xuất chính giàu giá trị?",
            "options": [
                "Có mùa đông lạnh 2–3 tháng",
                "Nắng nóng cận xích đạo ổn định suốt 12 tháng không có tháng lạnh",
                "Lượng mưa lớn nhất cả nước tập trung đều vào các tháng đầu năm",
                "Chịu ảnh hưởng trực tiếp của gió Phơn Tây Nam khô nóng vào mùa đông"
            ],
            "correct": 0,
            "explanation": "Mùa đông lạnh do gió mùa Đông Bắc tạo điều kiện sinh thái đặc thù để Đồng bằng sông Hồng trồng nhiều loại rau màu ôn đới, cận nhiệt (khoai tây, su hào, bắp cải, ngô đông).",
            "visualImg": "assets/monuments/vanmieu.jpg",
            "visualCaption": "Khí hậu có mùa đông lạnh tạo lợi thế độc đáo cho nông nghiệp Vụ Đông vùng Đồng bằng sông Hồng.",
            "visualCredit": "Ảnh: Chuoibk / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Bộ Nông nghiệp & PTNT"
        }
    ],
    "mon_phongnha": [
        {
            "q": "[Cấp 2 - Trung bình] Quá trình địa chất chủ đạo nào đã tạo nên hệ thống hang động khổng lồ và thạch nhũ ở Phong Nha – Kẻ Bàng?",
            "options": [
                "Dung nham núi lửa phun trào nguội nhanh tạo thành các ống rỗng",
                "Sóng biển và gió cát bào mòn cơ học vào các khối đá granit cổ",
                "Hòa tan đá vôi bởi nước mưa và sông ngầm",
                "Băng hà cổ di chuyển và tan chảy tạo các khe nứt sâu trên sườn núi"
            ],
            "correct": 2,
            "explanation": "Phong Nha – Kẻ Bàng (Quảng Trị) là khối đá vôi cổ bị phong hóa hóa học mạnh: nước mưa và sông suối ngầm giàu CO2 hòa tan CaCO3 tạo hang lớn và kết tủa thành thạch nhũ.",
            "visualImg": "assets/monuments/phongnha.jpg",
            "visualCaption": "Thạch nhũ và măng đá hình thành do quá trình hòa tan và kết tủa Canxi Cacbonat (CaCO3) trong hang đá vôi.",
            "visualCredit": "Ảnh: Genghiskhanviet / Wikimedia Commons (Public Domain) • Nguồn: UNESCO Ref. 951bis"
        },
        {
            "q": "[Cấp 2 - Trung bình] Hiện tượng 'Gió Lào' khô nóng vào đầu và giữa mùa hạ ở đồng bằng ven biển Bắc Trung Bộ hình thành từ quá trình nào?",
            "options": [
                "Gió mùa Đông Bắc bị đốt nóng khi di chuyển qua Đồng bằng sông Hồng",
                "Gió biển từ Biển Đông thổi vào mang hơi nóng bốc lên từ mặt nước",
                "Gió Tín phong Bắc bán cầu bị hút mạnh vào các thung lũng đá vôi khô",
                "Gió Tây Nam vượt dãy Trường Sơn trút mưa sườn Tây rồi biến tính khô nóng"
            ],
            "correct": 3,
            "explanation": "Theo hiệu ứng Phơn, khối khí ẩm Tây Nam trút mưa ở sườn Tây Trường Sơn (Lào), khi vượt núi tràn xuống sườn Đông Việt Nam trở nên cực kỳ khô và nóng.",
            "visualImg": "assets/monuments/phongnha.jpg",
            "visualCaption": "Dãy Trường Sơn Bắc đóng vai trò bức chắn địa hình tạo hiệu ứng gió Phơn Tây Nam khô nóng vào mùa hạ.",
            "visualCredit": "Ảnh: Genghiskhanviet / Wikimedia Commons (Public Domain) • Nguồn: Trung tâm Dự báo KTTV Quốc gia"
        }
    ],
    "mon_hue": [
        {
            "q": "[Cấp 2 - Trung bình] Dãy núi Bạch Mã (với đèo Hải Vân giữa TP. Huế và TP. Đà Nẵng) giữ vai trò địa lý tự nhiên đặc biệt nào?",
            "options": [
                "Ranh giới khí hậu Bắc – Nam",
                "Nơi bắt nguồn của hệ thống sông Mê Công chảy về Nam Bộ",
                "Khu vực duy nhất ở Việt Nam có băng tuyết vĩnh cửu trên đỉnh núi",
                "Hành lang chắn hoàn toàn bão nhiệt đới từ Biển Đông vào đất liền"
            ],
            "correct": 0,
            "explanation": "Dãy Bạch Mã (~16°B) đâm ngang ra biển chặn các đợt gió mùa Đông Bắc suy yếu, phân chia miền khí hậu phía Bắc có mùa đông lạnh và phía Nam nóng ẩm quanh năm.",
            "visualImg": "assets/monuments/haivan_pass.jpg",
            "visualCaption": "Đèo Hải Vân trên dãy Bạch Mã đâm ngang ra Biển Đông — ranh giới khí hậu Bắc – Nam của Việt Nam.",
            "visualCredit": "Ảnh: Viethavvh / Vietnamese Wikipedia (Public Domain) • Nguồn: Viện Địa lý Việt Nam"
        },
        {
            "q": "[Cấp 2 - Trung bình] Khác với Bắc Bộ và Nam Bộ mưa chủ yếu vào mùa hạ, mùa mưa ở TP. Huế và Trung Trung Bộ tập trung vào thời gian nào?",
            "options": [
                "Mùa Xuân (từ tháng 1 đến tháng 3)",
                "Mùa Thu – Đông (từ tháng 9 đến tháng 12)",
                "Đầu mùa Hạ (từ tháng 4 đến tháng 6)",
                "Mưa đều suốt 12 tháng không có mùa khô"
            ],
            "correct": 1,
            "explanation": "Vào Thu – Đông, gió mùa Đông Bắc và Tín phong qua Biển Đông đập vào bức chắn Trường Sơn kết hợp bão và dải hội tụ nhiệt đới gây mưa lớn vào tháng 9–12.",
            "visualImg": "assets/monuments/hue.jpg",
            "visualCaption": "Khu vực TP. Huế và Trung Trung Bộ có chế độ mưa lệch về Thu – Đông đặc trưng.",
            "visualCredit": "Ảnh: NguyenThanhBac123 / Wikimedia Commons (CC0) • Nguồn: Trung tâm Dự báo KTTV Quốc gia"
        }
    ],
    "mon_myson": [
        {
            "q": "[Cấp 2 - Trung bình] Điều kiện địa hình bờ biển nào giúp vùng Duyên hải Nam Trung Bộ và Tây Nguyên có nhiều cảng nước sâu bậc nhất nước (Tiên Sa, Vân Phong, Cam Ranh)?",
            "options": [
                "Thềm lục địa mở rộng rất nông và bằng phẳng kéo dài hàng trăm km",
                "Bờ biển thẳng tắp, ít đảo ven bờ và có nhiều cửa sông lớn nhiều phù sa",
                "Bờ biển khúc khuỷu, thềm lục địa hẹp sâu và nhiều vũng vịnh kín gió",
                "Hệ thống rừng ngập mặn dày đặc bao phủ toàn bộ dải ven biển miền Trung"
            ],
            "correct": 2,
            "explanation": "Các nhánh núi Trường Sơn Nam đâm sát biển tạo bờ biển khúc khuỷu, vịnh nước sâu kín gió, ít phù sa bồi lắng — rất thuận lợi xây dựng cảng nước sâu.",
            "visualImg": "assets/monuments/haivan_pass.jpg",
            "visualCaption": "Địa hình bán đảo và núi đâm ra biển tạo nên các vịnh nước sâu kín gió dọc Duyên hải Nam Trung Bộ.",
            "visualCredit": "Ảnh: Viethavvh / Vietnamese Wikipedia (Public Domain) • Nguồn: Cục Hàng hải Việt Nam"
        },
        {
            "q": "[Cấp 2 - Trung bình] Điều kiện tự nhiên thuận lợi nhất giúp Sa Huỳnh (Quảng Ngãi) và Cà Ná (Khánh Hòa) nổi tiếng nghề làm muối là gì?",
            "options": [
                "Nhiều sông lớn đổ ra mang nguồn khoáng chất hòa tan vào nước biển",
                "Mưa đều quanh năm giúp rửa sạch tạp chất trên các ruộng muối ven bờ",
                "Địa hình núi cao sát biển làm nước biển có nhiệt độ thấp quanh năm",
                "Nắng nhiều, ít mưa, bốc hơi mạnh và ít sông lớn pha loãng độ mặn"
            ],
            "correct": 3,
            "explanation": "Ven biển Duyên hải Nam Trung Bộ — tiêu biểu là vùng Sa Huỳnh (Quảng Ngãi) và khu vực cực Nam Trung Bộ khô hạn như Cà Ná (Khánh Hòa) — có nền nhiệt cao, nhiều nắng, gió mạnh và ít sông lớn đổ ra nên muối kết tinh nhanh, tinh khiết.",
            "visualImg": "assets/monuments/myson.jpg",
            "visualCaption": "Khí hậu nhiều nắng và độ mặn nước biển cao giúp ven biển Nam Trung Bộ dẫn đầu cả nước về nghề muối.",
            "visualCredit": "Ảnh: Chainwit. / Wikimedia Commons (CC BY 4.0) • Nguồn: Bộ Nông nghiệp & PTNT"
        }
    ],
    "mon_taynguyen": [
        {
            "q": "[Cấp 2 - Trung bình] Mùa khô kéo dài 4–5 tháng trên các cao nguyên Tây Nguyên mang lại thuận lợi và khó khăn song hành nào đối với cây Cà phê?",
            "options": [
                "Thuận lợi phơi sấy hạt cà phê nhưng dễ thiếu nước tưới do mực nước ngầm hạ thấp",
                "Giúp cây cà phê phát triển quanh năm mà không cần hệ thống hồ chứa thủy lợi",
                "Hạn chế hoàn toàn sâu bệnh nhưng làm đất đỏ badan biến thành đất mặn ven biển",
                "Tạo điều kiện tuyết rơi nhẹ giúp bảo quản hạt cà phê tự nhiên ngay tại vườn"
            ],
            "correct": 0,
            "explanation": "Mùa khô nắng nhiều giúp thu hoạch, phơi sấy và phân hóa mầm hoa cà phê rất tốt, nhưng lại gây nguy cơ thiếu nước tưới nghiêm trọng vào cuối mùa khô.",
            "visualImg": "assets/monuments/taynguyen.jpg",
            "visualCaption": "Hai mùa mưa – khô tương phản sâu sắc định hình nhịp điệu sản xuất nông nghiệp và lễ hội ở Tây Nguyên.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Viện KHKT Nông Lâm nghiệp Tây Nguyên"
        },
        {
            "q": "[Cấp 2 - Trung bình] Điều kiện địa hình – thủy văn nào giúp khu vực Tây Nguyên có trữ năng thủy điện đứng thứ hai cả nước (chỉ sau miền núi phía Bắc)?",
            "options": [
                "Sông chảy trên địa hình đồng bằng thấp phẳng có thủy triều lên xuống mạnh",
                "Sông chảy qua cao nguyên xếp tầng nhiều thác ghềnh và lưu lượng mùa mưa lớn",
                "Hệ thống kênh đào nhân tạo nối thẳng từ Biển Đông lên các cao nguyên đá vôi",
                "Mạng lưới đầm phá nước lợ rộng lớn tích trữ nước mưa quanh năm ở trung tâm vùng"
            ],
            "correct": 1,
            "explanation": "Các sông Sê San, Srêpốk và thượng nguồn sông Đồng Nai chảy qua địa hình cao nguyên xếp tầng độ dốc lớn, rất thuận lợi xây dựng thủy điện bậc thang (Ialy, Buôn Kuốp...).",
            "visualImg": "assets/monuments/taynguyen.jpg",
            "visualCaption": "Địa hình cao nguyên xếp tầng tạo trữ năng thủy điện bậc thang dồi dào cho khu vực Tây Nguyên.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Tập đoàn Điện lực Việt Nam (EVN)"
        }
    ],
    "mon_bennharong": [
        {
            "q": "[Cấp 2 - Trung bình] Yếu tố tự nhiên nào giúp Đông Nam Bộ dẫn đầu cả nước về diện tích và sản lượng cây Cao su?",
            "options": [
                "Mùa đông lạnh kéo dài giúp cây cao su tích tụ lượng mủ cao hơn vùng khác",
                "Hệ thống sông kênh chằng chịt thường xuyên ngập lũ sâu 2–3 mét mỗi năm",
                "Đất badan, đất xám thoải thoát nước tốt cùng khí hậu cận xích đạo ít gió bão",
                "Độ cao địa hình trên 1.500 mét tạo khí hậu ôn đới mát mẻ quanh năm"
            ],
            "correct": 2,
            "explanation": "Cây cao su ưa nhiệt ẩm ổn định, đất tầng dày thoát nước tốt và rất kỵ gió bão; Đông Nam Bộ hội tụ trọn vẹn các điều kiện này cùng công nghiệp chế biến phát triển.",
            "visualImg": "assets/monuments/rubber_latex.jpg",
            "visualCaption": "Thu hoạch mủ cao su ('vàng trắng') — cây công nghiệp chủ lực số 1 của vùng Đông Nam Bộ.",
            "visualCredit": "Ảnh: AxelBoldt / Wikimedia Commons (Public Domain) • Nguồn: Hiệp hội Cao su Việt Nam"
        },
        {
            "q": "[Cấp 2 - Trung bình] Hồ thủy lợi nhân tạo lớn nhất Việt Nam trên thượng nguồn sông Sài Gòn giúp điều tiết nước ngọt cho Đông Nam Bộ là hồ nào?",
            "options": [
                "Hồ thủy điện Hòa Bình trên sông Đà",
                "Hồ thủy điện Thác Bà ở tỉnh Lào Cai",
                "Hồ tự nhiên Ba Bể ở tỉnh Thái Nguyên",
                "Hồ Dầu Tiếng"
            ],
            "correct": 3,
            "explanation": "Hồ Dầu Tiếng (rộng khoảng 270 km², thuộc Tây Ninh – TP. Hồ Chí Minh – Đồng Nai) là hồ thủy lợi nhân tạo lớn nhất Việt Nam, cung cấp nước tưới mùa khô, nước sinh hoạt và đẩy mặn cho hạ lưu sông Sài Gòn – Vàm Cỏ.",
            "visualImg": "assets/monuments/bennharong.jpg",
            "visualCaption": "Hệ thống sông Sài Gòn được điều tiết nguồn nước ngọt từ hồ thủy lợi Dầu Tiếng ở thượng nguồn.",
            "visualCredit": "Ảnh: Gary Todd / Wikimedia Commons (CC0) • Nguồn: Bộ Nông nghiệp & PTNT"
        }
    ],
    "mon_cairang": [
        {
            "q": "[Cấp 2 - Trung bình] Trong các nhóm đất ở Đồng bằng sông Cửu Long, nhóm đất nào chiếm diện tích lớn nhất (tập trung ở Đồng Tháp Mười, Tứ giác Long Xuyên)?",
            "options": [
                "Đất phù sa ngọt ven sông Tiền và sông Hậu",
                "Đất phèn",
                "Đất đỏ badan phong hóa từ đá núi lửa cổ",
                "Đất xám bạc màu trên các bậc thềm phù sa cổ"
            ],
            "correct": 1,
            "explanation": "Đất phèn có diện tích lớn nhất ở Đồng bằng sông Cửu Long (chiếm khoảng 40% diện tích vùng), tập trung ở các vùng trũng Đồng Tháp Mười, Tứ giác Long Xuyên và bán đảo Cà Mau, cần nước ngọt thau chua rửa phèn.",
            "visualImg": "assets/monuments/cairang.jpg",
            "visualCaption": "Hệ thống sông rạch ở Đồng bằng sông Cửu Long đóng vai trò dẫn nước ngọt phù sa để thau chua rửa phèn.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Viện Lúa Đồng bằng Sông Cửu Long"
        },
        {
            "q": "[Cấp 2 - Trung bình] Mùa nước nổi hằng năm (tháng 8–11) ở Đồng bằng sông Cửu Long mang lại lợi ích sinh thái – kinh tế nổi bật nào?",
            "options": [
                "Bồi đắp phù sa màu mỡ, rửa phèn – mặn, diệt sâu bệnh và mang nguồn cá tôm tự nhiên",
                "Đẩy mạnh xâm nhập mặn sâu vào thượng nguồn sông Tiền giúp nuôi trồng hải sản biển",
                "Làm đóng băng lớp đất mặt giúp diệt toàn bộ cỏ dại trên các cánh đồng lúa trũng",
                "Ngăn dòng chảy phù sa từ thượng nguồn để bảo vệ hệ thống đê bao kín toàn vùng"
            ],
            "correct": 0,
            "explanation": "Mùa nước nổi ở Đồng bằng sông Cửu Long dâng lên từ từ qua mạng lưới kênh rạch, bồi đắp phù sa, thau chua rửa phèn và cung cấp nguồn lợi thủy sản nước ngọt dồi dào.",
            "visualImg": "assets/monuments/mekong_basin.png",
            "visualCaption": "Biển Hồ (Tonlé Sap) và hạ lưu sông Mê Công điều tiết dòng chảy tạo nên mùa nước nổi trù phú ở Đồng bằng sông Cửu Long.",
            "visualCredit": "Bản đồ: Shannon1 / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Báo Nông Nghiệp Việt Nam"
        }
    ]
};

    const monuments = Array.isArray(window.GAME_DATA.monuments) ? window.GAME_DATA.monuments : [];
    monuments.forEach((mon) => {
        if (!mon || !mon.id) return;
        mon.tieredQuizzes = mon.tieredQuizzes || { 1: [], 2: [], 3: [] };
        if (Array.isArray(tier2ByMonumentId[mon.id])) {
            mon.tieredQuizzes[2] = tier2ByMonumentId[mon.id];
        }
    });
})();
