// ============================================================================
// THE GOLDEN JOURNEY — RESOURCE MINING QUIZZES (food / wood / iron)
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

window.GAME_DATA.resourceQuizzes = {
    "food": [
        {
            "q": "Hai đồng bằng châu thổ lớn nhất đảm bảo an ninh lương thực (lúa gạo) cho Việt Nam là?",
            "options": [
                "Đồng bằng Thanh – Nghệ – Tĩnh và đồng bằng Tuy Hòa",
                "Đồng bằng sông Cửu Long và đồng bằng sông Hồng",
                "Cao nguyên Lâm Viên và cao nguyên Đắk Lắk",
                "Bán bình nguyên Đông Nam Bộ và trung du Bắc Bộ"
            ],
            "correct": 1,
            "explanation": "Đồng bằng sông Cửu Long (~40.000 km²) và Đồng bằng sông Hồng (~15.000 km²) là hai vựa lúa trụ cột của quốc gia.",
            "visualImg": "assets/monuments/cairang.jpg",
            "visualCaption": "Đồng bằng sông Cửu Long và Đồng bằng sông Hồng cung cấp hơn 70% tổng sản lượng lúa cả nước.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Tổng cục Thống kê"
        },
        {
            "q": "Ngoài Hải Phòng – Quảng Ninh, Hoàng Sa – Trường Sa và Ninh Thuận – Bình Thuận – Bà Rịa Vũng Tàu, ngư trường trọng điểm thứ tư của nước ta là?",
            "options": [
                "Ngư trường vịnh Bắc Bộ mở rộng ngoài khơi Thanh Hóa – Nghệ An",
                "Ngư trường ven biển Bắc Trung Bộ từ Hà Tĩnh đến Quảng Trị",
                "Ngư trường Cà Mau – Kiên Giang",
                "Ngư trường vùng biển sâu ngoài khơi quần đảo Côn Đảo – Phú Quý"
            ],
            "correct": 2,
            "explanation": "Ngư trường Cà Mau – Kiên Giang nằm ở vùng biển Tây Nam ấm và nông (vịnh Thái Lan), giàu nguồn lợi tôm cá bậc nhất cả nước.",
            "visualImg": "assets/monuments/halong.jpg",
            "visualCaption": "Việt Nam có 4 ngư trường trọng điểm trải dài từ Vịnh Bắc Bộ (Hải Phòng – Quảng Ninh) đến vùng biển Cà Mau – Kiên Giang.",
            "visualCredit": "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Bộ Nông nghiệp & PTNT"
        },
        {
            "q": "Điều kiện tự nhiên nào giúp Đồng bằng Sông Cửu Long dẫn đầu cả nước về sản lượng nuôi trồng thủy sản (cá tra, tôm sú)?",
            "options": [
                "Mạng lưới sông rạch dày đặc, bãi triều rộng và khí hậu ấm quanh năm",
                "Nhiều hồ nước ngọt sâu trên vùng núi đá vôi cao cùng khí hậu mát mẻ",
                "Bờ biển dốc sâu với nhiều vũng vịnh kín gió ít chịu ảnh hưởng thủy triều",
                "Lượng phù sa sông Hồng bồi tụ mạnh tạo nhiều ao hồ nuôi cá nước lạnh"
            ],
            "correct": 0,
            "explanation": "ĐBSCL hội tụ đủ 3 hệ sinh thái nước ngọt, nước lợ và nước mặn diện tích lớn cùng nguồn thức ăn tự nhiên phong phú.",
            "visualImg": "assets/monuments/mekong_basin.png",
            "visualCaption": "Mạng lưới sông Tiền, sông Hậu và bờ biển dài giúp ĐBSCL chiếm gần 60% sản lượng thủy sản cả nước.",
            "visualCredit": "Bản đồ: Shannon1 / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Hiệp hội Chế biến & Xuất khẩu Thủy sản Việt Nam (VASEP)"
        },
        {
            "q": "Giống lúa thơm ST25 (từng đạt giải Gạo ngon nhất thế giới) được lai tạo đầu tiên tại tỉnh nào ở ĐBSCL?",
            "options": [
                "Tỉnh An Giang (vùng Tứ giác Long Xuyên)",
                "Tỉnh Đồng Tháp (vùng Đồng Tháp Mười)",
                "Tỉnh Long An (cửa ngõ phía Đông đồng bằng)",
                "Tỉnh Sóc Trăng"
            ],
            "correct": 3,
            "explanation": "Chữ 'ST' trong gạo ST24, ST25 là viết tắt của Sóc Trăng — nơi kỹ sư Hồ Quang Cua và nhóm nghiên cứu lai tạo thành công giống lúa thơm trứ danh này.",
            "visualImg": "assets/monuments/cairang.jpg",
            "visualCaption": "Gạo thơm ST25 của tỉnh Sóc Trăng là niềm tự hào của nông nghiệp vùng Đồng bằng Sông Cửu Long.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Báo Nông Nghiệp Việt Nam"
        }
    ],
    "wood": [
        {
            "q": "Hệ sinh thái rừng ngập mặn ven biển có diện tích lớn nhất Việt Nam tập trung ở đâu?",
            "options": [
                "Cà Mau và Cần Giờ",
                "Dải ven biển tỉnh Quảng Ninh – Hải Phòng ở Đông Bắc",
                "Vùng cửa sông Mã và sông Cả thuộc Bắc Trung Bộ",
                "Các thung lũng núi cao ven sông Đà vùng Tây Bắc"
            ],
            "correct": 0,
            "explanation": "Rừng ngập mặn Mũi Cà Mau (ĐBSCL) và Khu dự trữ sinh quyển Cần Giờ (Đông Nam Bộ) là hai vùng rừng ngập mặn tiêu biểu, rộng lớn nhất nước.",
            "visualImg": "assets/monuments/mangrove_cangio.jpg",
            "visualCaption": "Hệ sinh thái rừng ngập mặn ven biển Cần Giờ (Đông Nam Bộ) – Khu dự trữ sinh quyển thế giới được UNESCO công nhận.",
            "visualCredit": "Ảnh: Tho nau / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: UNESCO Man and the Biosphere Programme"
        },
        {
            "q": "Theo mục đích sử dụng trong Luật Lâm nghiệp Việt Nam, rừng nước ta được chia thành 3 loại chính nào?",
            "options": [
                "Rừng lá rộng, rừng lá kim và rừng ngập mặn ven biển",
                "Rừng tự nhiên, rừng trồng công nghiệp và rừng vườn nhà",
                "Rừng đặc dụng, rừng phòng hộ và rừng sản xuất",
                "Rừng đầu nguồn, rừng quốc gia và rừng cây ăn quả"
            ],
            "correct": 2,
            "explanation": "Luật Lâm nghiệp Việt Nam quy hoạch 3 loại rừng: Rừng đặc dụng (bảo tồn sinh thái), Rừng phòng hộ (chống thiên tai, giữ nước) và Rừng sản xuất (khai thác gỗ bền vững).",
            "visualImg": "assets/monuments/mangrove_cangio.jpg",
            "visualCaption": "Phát triển lâm nghiệp bền vững kết hợp chặt chẽ giữa bảo tồn Rừng đặc dụng, Rừng phòng hộ và Rừng sản xuất.",
            "visualCredit": "Ảnh: Tho nau / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Luật Lâm nghiệp Việt Nam"
        },
        {
            "q": "Cây công nghiệp lâu năm nào vừa cho mủ ('Vàng trắng') vừa cung cấp gỗ, có diện tích lớn nhất ở Đông Nam Bộ và Tây Nguyên?",
            "options": [
                "Cây Điều xuất khẩu trên đất xám bạc màu",
                "Cây Cao su",
                "Cây Cà phê Robusta trên cao nguyên bazan",
                "Cây Chè xanh vùng trung du và miền núi"
            ],
            "correct": 1,
            "explanation": "Cây cao su phát triển mạnh trên đất đỏ bazan và đất xám phù sa cổ ở Đông Nam Bộ và Tây Nguyên, vừa cho mủ cao su tự nhiên ('vàng trắng') vừa cung cấp gỗ chế biến.",
            "visualImg": "assets/monuments/rubber_latex.jpg",
            "visualCaption": "Khai thác mủ cao su tự nhiên tại vùng chuyên canh cây công nghiệp Đông Nam Bộ.",
            "visualCredit": "Ảnh: AxelBoldt / Wikimedia Commons (Public Domain) • Nguồn: Hiệp hội Cao su Việt Nam"
        }
    ],
    "iron": [
        {
            "q": "Vùng kinh tế nào giàu có và đa dạng nhất về khoáng sản kim loại và năng lượng (than đá, sắt, thiếc, chì – kẽm, apatit)?",
            "options": [
                "Vùng Đồng bằng Sông Cửu Long",
                "Vùng Duyên hải Nam Trung Bộ",
                "Vùng Đồng bằng Sông Hồng",
                "Vùng Trung du và Miền núi Bắc Bộ"
            ],
            "correct": 3,
            "explanation": "Do lịch sử kiến tạo địa chất lâu dài với nhiều đứt gãy và xâm nhập magma, vùng Trung du và Miền núi Bắc Bộ giàu khoáng sản bậc nhất cả nước.",
            "visualImg": "assets/monuments/sapa.jpg",
            "visualCaption": "Cấu trúc địa chất kiến tạo phức tạp giúp vùng Trung du & Miền núi Bắc Bộ giàu khoáng sản nhất cả nước.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (Public Domain) • Nguồn: Tổng cục Địa chất và Khoáng sản Việt Nam"
        },
        {
            "q": "Các mỏ sắt Trại Cau (Thái Nguyên), Quý Xa (Lào Cai) và Thạch Khê (Hà Tĩnh) cung cấp nguyên liệu chính cho ngành công nghiệp nào?",
            "options": [
                "Công nghiệp luyện kim đen",
                "Công nghiệp hóa chất sản xuất phân lân và phân đạm",
                "Công nghiệp lọc hóa dầu và sản xuất khí đốt hóa lỏng",
                "Công nghiệp sản xuất vật liệu gốm sứ và thủy tinh cao cấp"
            ],
            "correct": 0,
            "explanation": "Quặng sắt là nguyên liệu cốt lõi của ngành công nghiệp luyện kim đen để sản xuất gang thép, cơ khí và vật liệu đóng tàu.",
            "visualImg": "assets/monuments/phongnha.jpg",
            "visualCaption": "Khoáng sản kim loại ở Bắc Bộ và Bắc Trung Bộ là nguồn nguyên liệu trụ cột cho ngành luyện kim và cơ khí đóng tàu.",
            "visualCredit": "Ảnh: Genghiskhanviet / Wikimedia Commons (Public Domain) • Nguồn: Bộ Công Thương"
        },
        {
            "q": "Quặng Bô-xít (nguyên liệu luyện nhôm – Alumina) với trữ lượng khoảng 5,4 tỷ tấn tập trung nhiều nhất ở vùng nào?",
            "options": [
                "Vùng Đông Nam Bộ (Bình Phước – Đồng Nai)",
                "Vùng Tây Nguyên",
                "Vùng Đồng bằng Sông Hồng (Hải Dương – Ninh Bình)",
                "Vùng Duyên hải Bắc Trung Bộ (Thanh Hóa – Nghệ An)"
            ],
            "correct": 1,
            "explanation": "Vỏ phong hóa bazan ở Tây Nguyên chứa trữ lượng quặng Bô-xít khổng lồ (~5,4 tỷ tấn), tập trung nhiều nhất tại Đắk Nông và Lâm Đồng.",
            "visualImg": "assets/monuments/taynguyen.jpg",
            "visualCaption": "Tây Nguyên sở hữu trữ lượng quặng Bô-xít hàng tỷ tấn nằm trong lớp vỏ phong hóa đá bazan.",
            "visualCredit": "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Viện Địa chất và Khoáng sản"
        }
    ]
};


window.GAME_DATA.regionalMineIdentities = {
    0: {
        iron: {
            name: "⛏️ Mỏ Than Quảng Ninh / Apatit Lào Cai",
            shortFact: "Bể than Antraxit chiếm >90% trữ lượng cả nước và mỏ Apatit Cam Đường lớn nhất Việt Nam."
        },
        wood: {
            name: "🌲 Rừng Phòng Hộ & Chè Tây Bắc",
            shortFact: "Rừng đầu nguồn lưu vực sông Đà bảo vệ các đại thủy điện Sơn La – Hòa Bình."
        },
        food: {
            name: "🌾 Lúa Ruộng Bậc Thang & Ngư Trường Vịnh Bắc Bộ",
            shortFact: "Canh tác lúa nương chống xói mòn và khai thác ngư trường Hải Phòng – Quảng Ninh."
        }
    },
    1: {
        food: {
            name: "🌾 Vựa Lúa Thâm Canh & Rau Vụ Đông",
            shortFact: "Năng suất lúa (tạ/ha) dẫn đầu cả nước, tận dụng mùa đông lạnh trồng rau ôn đới."
        },
        wood: {
            name: "🌲 Rừng Ngập Mặn Cát Bà – Xuân Thủy",
            shortFact: "Khu dự trữ sinh quyển chắn sóng ven vịnh Bắc Bộ và bảo tồn đa dạng sinh học."
        },
        iron: {
            name: "⛏️ Đá Vôi Xi Măng & Sét Cao Lanh Hải Dương",
            shortFact: "Nguồn nguyên liệu chủ lực cho công nghiệp vật liệu xây dựng và gốm sứ Bát Tràng."
        }
    },
    2: {
        food: {
            name: "🌾 Ngư Trường Nam Trung Bộ & Đồng Muối Sa Huỳnh",
            shortFact: "Hiện tượng nước trồi giàu cá nổi và khí hậu nhiều nắng thuận lợi sản xuất muối tinh."
        },
        wood: {
            name: "🌲 Rừng Phòng Hộ Trường Sơn & Phi Lao Chắn Cát",
            shortFact: "Giữ nước chống lũ quét ở sườn Đông Trường Sơn và chắn cát bay ven biển."
        },
        iron: {
            name: "⛏️ Mỏ Sắt Thạch Khê & Titan Ven Biển",
            shortFact: "Tập trung nhiều khoáng sản kim loại và cát thủy tinh dọc dải ven biển miền Trung."
        }
    },
    3: {
        wood: {
            name: "🌲 Đại Ngàn Rừng Tự Nhiên Tây Nguyên",
            shortFact: "Kho gỗ quý và lá phổi giữ nguồn nước ngầm sống còn cho cao nguyên mùa khô."
        },
        food: {
            name: "🌾 Nông Sản Cao Nguyên & Cà Phê Đắk Lắk",
            shortFact: "Đất đỏ bazan màu mỡ tạo nên thủ phủ Cà phê Robusta và Hồ tiêu số 1 cả nước."
        },
        iron: {
            name: "⛏️ Mỏ Bô-xít Đắk Nông – Lâm Đồng",
            shortFact: "Trữ lượng quặng Bô-xít khoảng 5,4 tỷ tấn nằm trong lớp vỏ phong hóa bazan."
        }
    },
    4: {
        iron: {
            name: "⛏️ Mỏ Dầu Khí Bạch Hổ – Thềm Lục Địa",
            shortFact: "Trung tâm khai thác dầu thô và khí tự nhiên lớn nhất Việt Nam phục vụ lọc hóa dầu."
        },
        wood: {
            name: "🌲 Rừng Cao Su Bình Phước & Sinh Quyển Cần Giờ",
            shortFact: "Chiếm >50% diện tích cao su cả nước cùng lá phổi xanh rừng ngập mặn ven biển."
        },
        food: {
            name: "🌾 Vùng Cây Ăn Trái & Thủy Sản Vũng Tàu",
            shortFact: "Khai thác ngư trường Ninh Thuận – Bình Thuận – Bà Rịa Vũng Tàu giàu nguồn lợi."
        }
    },
    5: {
        food: {
            name: "🌾 Vựa Lúa ST25 Sóc Trăng & Thủy Sản Cửu Long",
            shortFact: "Đóng góp >50% sản lượng lúa, >90% gạo xuất khẩu và gần 60% sản lượng thủy sản."
        },
        wood: {
            name: "🌲 Rừng Tràm U Minh & Rừng Ngập Mặn Cà Mau",
            shortFact: "Hệ sinh thái rừng ngập mặn lớn nhất cả nước giúp cố định phù sa và chắn sóng."
        },
        iron: {
            name: "⛏️ Đá Vôi Kiên Giang & Khí Đốt Tây Nam",
            shortFact: "Nguyên liệu công nghiệp xi măng Hà Tiên và cụm khí – điện – đạm Cà Mau."
        }
    }
};

window.GAME_DATA.hardContestQuizzes = {
    food: [
        {
            q: "Vì sao Đồng bằng sông Hồng dẫn đầu cả nước về năng suất lúa (tạ/ha) nhưng lượng gạo xuất khẩu lại thấp hơn nhiều so với Đồng bằng sông Cửu Long?",
            options: [
                "Đất phù sa sông Hồng kém màu mỡ hơn đất phèn ở Đồng bằng sông Cửu Long",
                "Đồng bằng sông Hồng thiếu cảng nước sâu và đường thủy để vận chuyển xuất khẩu",
                "Diện tích trồng lúa nhỏ hơn nhiều và mật độ dân số rất cao nên tiêu thụ nội vùng lớn",
                "Khí hậu mùa đông lạnh khiến Đồng bằng sông Hồng chỉ gieo trồng được một vụ lúa mỗi năm"
            ],
            correct: 2,
            explanation: "ĐB Sông Hồng thâm canh cao nên dẫn đầu về năng suất, nhưng diện tích gieo trồng nhỏ và dân số rất đông (mật độ cao nhất nước) nên bình quân lương thực đầu người thấp hơn nhiều so với ĐBSCL.",
            visualImg: "assets/monuments/cairang.jpg",
            visualCaption: "Đồng bằng sông Cửu Long có quỹ đất rộng và bình quân lương thực đầu người cao nhất cả nước, tạo nguồn gạo xuất khẩu chủ lực.",
            visualCredit: "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Tổng cục Thống kê"
        },
        {
            q: "Nguyên nhân tự nhiên quan trọng nhất khiến vùng biển Ninh Thuận – Bình Thuận – Bà Rịa Vũng Tàu trở thành ngư trường trọng điểm giàu cá nổi là gì?",
            options: [
                "Có dòng biển lạnh từ vùng cực chảy thẳng xuống quanh năm làm giảm nhiệt độ nước biển",
                "Hiện tượng nước trồi mùa gió Tây Nam",
                "Có mạng lưới sông lớn nhất cả nước đổ ra mang lượng phù sa hữu cơ dày đặc quanh năm",
                "Vùng biển kín hoàn toàn bởi các bán đảo lớn nên không chịu tác động của sóng và gió mùa"
            ],
            correct: 1,
            explanation: "Hoạt động của gió mùa Tây Nam tạo nên hiện tượng nước trồi ven bờ Nam Trung Bộ, đưa muối khoáng dinh dưỡng từ đáy lên giúp sinh vật phù du và đàn cá nổi phát triển dày đặc.",
            visualImg: "assets/monuments/halong.jpg",
            visualCaption: "Hiện tượng nước trồi ven bờ là nhân tố sinh thái quan trọng tạo nên các ngư trường trọng điểm giàu cá nổi.",
            visualCredit: "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Bộ Nông nghiệp & PTNT"
        },
        {
            q: "Để thích ứng bền vững với tình trạng xâm nhập mặn và hạn hán mùa khô ở Đồng bằng sông Cửu Long, giải pháp nông nghiệp chiến lược nhất là gì?",
            options: [
                "Chuyển đổi linh hoạt lúa chịu mặn, mô hình lúa – tôm kết hợp thủy lợi trữ ngọt",
                "Phá bỏ toàn bộ đai rừng ngập mặn ven biển để mở rộng diện tích trồng lúa ba vụ",
                "Đắp đê bê tông ngăn kín hoàn toàn chín cửa sông Cửu Long giữ nước ngọt quanh năm",
                "Xây dựng nhiều nhà máy thủy điện lớn ngay trên hạ lưu sông Tiền và sông Hậu"
            ],
            correct: 0,
            explanation: "Thích ứng thuận thiên ở ĐBSCL đòi hỏi kết hợp giống lúa chịu hạn – mặn, luân canh lúa – tôm ở vùng ven biển, bảo vệ rừng ngập mặn và hoàn thiện hệ thống thủy lợi trữ ngọt.",
            visualImg: "assets/monuments/mekong_basin.png",
            visualCaption: "Hệ thống sông Tiền, sông Hậu và chuyển đổi cơ cấu sản xuất thuận thiên là chìa khóa phát triển bền vững ĐBSCL.",
            visualCredit: "Bản đồ: Shannon1 / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Hiệp hội Chế biến & Xuất khẩu Thủy sản Việt Nam (VASEP)"
        },
        {
            q: "Lợi thế khí hậu khác biệt nào giúp Đồng bằng sông Hồng phát triển vụ Đông thành vụ sản xuất chính với nhiều rau ôn đới mà các vùng phía Nam khó có được?",
            options: [
                "Lượng mưa cao nhất cả nước tập trung đều vào các tháng cuối năm",
                "Khí hậu cận xích đạo nắng nóng ổn định quanh năm ít biến động nhiệt",
                "Chịu tác động mạnh của gió phơn Tây Nam khô nóng vào mùa đông",
                "Có mùa đông lạnh do gió mùa Đông Bắc"
            ],
            correct: 3,
            explanation: "Nhờ mùa đông lạnh do gió mùa Đông Bắc, ĐB Sông Hồng trồng được vụ Đông với các cây ưa lạnh giá trị cao như su hào, bắp cải, khoai tây, cà chua.",
            visualImg: "assets/monuments/cairang.jpg",
            visualCaption: "Cơ cấu mùa vụ đa dạng là điểm khác biệt nổi bật giữa nông nghiệp ĐB Sông Hồng và ĐB Sông Cửu Long.",
            visualCredit: "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Tổng cục Thống kê"
        }
    ],
    wood: [
        {
            q: "Vì sao Đông Nam Bộ trở thành vùng chuyên canh cây Cao su lớn nhất Việt Nam (chiếm trên 50% diện tích cả nước)?",
            options: [
                "Có mùa đông lạnh kéo dài giúp cây cao su tích tụ lượng mủ cao hơn vùng khác",
                "Đất bazan – đất xám thoải, khí hậu cận xích đạo nóng ẩm và rất ít gió bão mạnh",
                "Mạng lưới kênh rạch chằng chịt nhất nước giúp tưới ngập gốc cao su vào mùa khô",
                "Địa hình cao trên 1.500 m giúp hạn chế hoàn toàn sâu bệnh hại cây công nghiệp"
            ],
            correct: 1,
            explanation: "Cây cao su ưa nhiệt, ưa ẩm và rất sợ gió bão; Đông Nam Bộ hội tụ đất bazan – đất xám màu mỡ, khí hậu cận xích đạo ít bão mạnh và cơ sở chế biến công nghiệp phát triển.",
            visualImg: "assets/monuments/rubber_latex.jpg",
            visualCaption: "Đông Nam Bộ hội tụ điều kiện thổ nhưỡng, khí hậu ít bão và công nghiệp chế biến để dẫn đầu cả nước về diện tích cao su.",
            visualCredit: "Ảnh: AxelBoldt / Wikimedia Commons (Public Domain) • Nguồn: Hiệp hội Cao su Việt Nam"
        },
        {
            q: "Vì sao bảo vệ rừng đầu nguồn ở Tây Nguyên có ý nghĩa sống còn đối với cả Tây Nguyên lẫn Duyên hải Nam Trung Bộ và Đông Nam Bộ?",
            options: [
                "Rừng Tây Nguyên là nguồn cung cấp than đá và dầu khí chủ lực cho các vùng lân cận",
                "Rừng Tây Nguyên trực tiếp ngăn chặn sóng thần từ Biển Đông tràn sâu vào đất liền",
                "Giữ nước ngầm mùa khô và hạn chế lũ quét cho nhiều lưu vực sông lớn chảy về hạ lưu",
                "Tây Nguyên không có đất nông nghiệp nên kinh tế chỉ dựa duy nhất vào khai thác gỗ rừng"
            ],
            correct: 2,
            explanation: "Tây Nguyên là nóc nhà sinh thủy của nhiều lưu vực sông lớn (Sê San, Srêpôk, Ba, Đồng Nai); mất rừng làm cạn nước ngầm mùa khô và gây lũ quét nghiêm trọng cho hạ lưu.",
            visualImg: "assets/monuments/taynguyen.jpg",
            visualCaption: "Rừng tự nhiên Tây Nguyên đóng vai trò điều tiết nguồn nước ngầm và bảo vệ lưu vực các sông lớn chảy về hạ lưu.",
            visualCredit: "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Viện Địa chất và Khoáng sản"
        },
        {
            q: "Vai trò sinh thái – kinh tế nổi bật nhất của hệ thống rừng ngập mặn Cần Giờ (Đông Nam Bộ) và Cà Mau (ĐB Sông Cửu Long) là gì?",
            options: [
                "Cố định phù sa, chắn sóng chống sạt lở bờ biển và tạo bãi ươm thủy sản tự nhiên",
                "Cung cấp nguồn gỗ cứng nhóm I chủ lực phục vụ xây dựng các khu đô thị cao tầng",
                "Ngăn chặn hoàn toàn các đợt gió mùa Đông Bắc tràn sâu xuống các tỉnh phía Nam",
                "Tạo nguồn đất đỏ bazan màu mỡ để mở rộng diện tích trồng cây công nghiệp dài ngày"
            ],
            correct: 0,
            explanation: "Rừng ngập mặn ven biển là lá chắn sinh học giúp giữ đất, chắn sóng – bão, hấp thụ các-bon và nuôi dưỡng nguồn lợi tôm cá ven bờ.",
            visualImg: "assets/monuments/mangrove_cangio.jpg",
            visualCaption: "Hệ sinh thái rừng ngập mặn Cần Giờ và Cà Mau giữ vai trò lá chắn sinh học và bãi ươm thủy sản ven biển.",
            visualCredit: "Ảnh: Tho nau / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: UNESCO Man and the Biosphere Programme"
        },
        {
            q: "Tại dải đất hẹp miền Trung, vì sao phải đồng thời phát triển rừng phòng hộ đầu nguồn phía Tây và đai rừng phi lao ven biển phía Đông?",
            options: [
                "Vì miền Trung không có đồng bằng nên phải trồng rừng phủ kín toàn bộ lãnh thổ",
                "Vì đai rừng phi lao ven biển dùng để che bóng trồng chè và cà phê xuất khẩu",
                "Vì sườn Tây Trường Sơn quanh năm khô hạn nên không thể trồng rừng phòng hộ",
                "Chống lũ quét sườn dốc phía Tây và chắn bão, ngăn cát bay phía Đông"
            ],
            correct: 3,
            explanation: "Địa hình miền Trung hẹp ngang, sườn Đông Trường Sơn dốc đứng kết hợp dải cồn cát ven biển đòi hỏi kết hợp chặt chẽ rừng phòng hộ đầu nguồn và đai rừng chắn cát – chắn gió.",
            visualImg: "assets/monuments/phongnha.jpg",
            visualCaption: "Rừng phòng hộ Trường Sơn và đai rừng chắn cát ven biển là lá chắn kép bảo vệ dải đất miền Trung trước thiên tai.",
            visualCredit: "Ảnh: Genghiskhanviet / Wikimedia Commons (Public Domain) • Nguồn: Bộ Công Thương"
        }
    ],
    iron: [
        {
            q: "So sánh cơ cấu khoáng sản giữa Trung du & Miền núi Bắc Bộ với Tây Nguyên, nhận định nào sau đây là chính xác nhất?",
            options: [
                "Tây Nguyên là vùng duy nhất ở Việt Nam có bể than đá Antraxit trữ lượng lớn nhất nước",
                "Trung du & Miền núi Bắc Bộ chỉ có dầu khí thềm lục địa, không có khoáng sản kim loại",
                "TD & MN Bắc Bộ đa dạng khoáng sản nhất nước, còn Tây Nguyên nổi trội về quặng Bô-xít",
                "Cả hai vùng đều rất nghèo khoáng sản nên không thể phát triển công nghiệp khai khoáng"
            ],
            correct: 2,
            explanation: "Lịch sử kiến tạo địa chất lâu dài, phức tạp giúp TD & MN Bắc Bộ giàu và đa dạng khoáng sản nhất nước; trong khi lớp vỏ phong hóa đá bazan ở Tây Nguyên tích tụ trữ lượng Bô-xít hàng tỷ tấn.",
            visualImg: "assets/monuments/sapa.jpg",
            visualCaption: "Trung du & Miền núi Bắc Bộ sở hữu cơ cấu khoáng sản phong phú bậc nhất cả nước nhờ cấu trúc địa chất phức tạp.",
            visualCredit: "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (Public Domain) • Nguồn: Tổng cục Địa chất và Khoáng sản Việt Nam"
        },
        {
            q: "Thách thức lớn nhất về giao thông và môi trường khi khai thác, chế biến quặng Bô-xít ở Tây Nguyên là gì?",
            options: [
                "Không giáp biển nên phí vận tải cao và phải kiểm soát chặt hồ bùn đỏ, nguồn nước",
                "Quặng Bô-xít nằm hoàn toàn ngoài khơi thềm lục địa ở độ sâu trên một nghìn mét",
                "Tây Nguyên thiếu hoàn toàn nguồn bức xạ mặt trời để vận hành các nhà máy alumin",
                "Trữ lượng quặng Bô-xít ở Tây Nguyên quá nhỏ không đủ nguyên liệu cho chế biến sâu"
            ],
            correct: 0,
            explanation: "Vì Tây Nguyên không giáp biển và là vùng đầu nguồn sông lớn, phát triển công nghiệp Bô-xít – alumin cần đầu tư kết nối giao thông ra cảng biển và quản lý nghiêm ngặt môi trường bùn đỏ.",
            visualImg: "assets/monuments/taynguyen.jpg",
            visualCaption: "Phát triển công nghiệp Bô-xít ở Tây Nguyên đòi hỏi đồng bộ hạ tầng vận tải ra biển và giải pháp bảo vệ môi trường sinh thái.",
            visualCredit: "Ảnh: Bùi Thụy Đào Nguyên / Wikimedia Commons (CC BY-SA 3.0) • Nguồn: Viện Địa chất và Khoáng sản"
        },
        {
            q: "Ngành khai thác dầu khí ở thềm lục địa Đông Nam Bộ (Bạch Hổ, Rồng, Lan Tây...) tạo động lực trực tiếp nhất cho nhóm ngành nào?",
            options: [
                "Công nghiệp dệt lụa tơ tằm truyền thống và chế tác gốm sứ mỹ nghệ xuất khẩu",
                "Điện khí, hóa dầu – phân đạm và dịch vụ biển",
                "Công nghiệp khai thác than bùn lộ thiên và xây dựng thủy điện bậc thang sông Đà",
                "Công nghiệp sản xuất muối biển tinh khiết và chế biến chè khô xuất khẩu vùng cao"
            ],
            correct: 1,
            explanation: "Nguồn dầu thô và khí tự nhiên thềm lục địa Đông Nam Bộ thúc đẩy mạnh mẽ cụm khí – điện – đạm Phú Mỹ, công nghiệp hóa dầu và dịch vụ cảng dầu khí Vũng Tàu.",
            visualImg: "assets/monuments/rubber_latex.jpg",
            visualCaption: "Cùng với nông nghiệp công nghiệp hóa, dầu khí thềm lục địa là trụ cột đưa Đông Nam Bộ thành đầu tàu công nghiệp cả nước.",
            visualCredit: "Ảnh: AxelBoldt / Wikimedia Commons (Public Domain) • Nguồn: Hiệp hội Cao su Việt Nam"
        },
        {
            q: "Vì sao phát triển khai thác than đá ở Quảng Ninh và đá vôi ven vịnh Bắc Bộ luôn phải gắn chặt với quy hoạch bảo vệ môi trường biển?",
            options: [
                "Vì than đá Quảng Ninh chỉ được phép khai thác bằng phương pháp đốt trực tiếp ngoài khơi",
                "Vì Vịnh Bắc Bộ không có nguồn lợi thủy sản nên chỉ cần tập trung khai thác đá vôi",
                "Vì Quảng Ninh nằm sâu trong lục địa Tây Nguyên nên không có hoạt động du lịch biển",
                "Liền kề Di sản Vịnh Hạ Long và ngư trường ven bờ nên dễ ô nhiễm bụi, nước thải axit"
            ],
            correct: 3,
            explanation: "Quảng Ninh vừa là trung tâm than lớn nhất nước vừa sở hữu Di sản Vịnh Hạ Long; do đó cần chuyển dần sang khai thác hầm lò hiện đại, hoàn nguyên môi trường và cân bằng với du lịch xanh.",
            visualImg: "assets/monuments/halong.jpg",
            visualCaption: "Phát triển kinh tế xanh tại Quảng Ninh đòi hỏi hài hòa giữa khai thác than công nghệ sạch và bảo tồn Vịnh Hạ Long.",
            visualCredit: "Ảnh: NKSTTSSHNVN / Wikimedia Commons (CC BY-SA 4.0) • Nguồn: Bộ Nông nghiệp & PTNT"
        }
    ]
};
