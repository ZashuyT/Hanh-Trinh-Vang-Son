// ============================================================================
// THE GOLDEN JOURNEY — CORE 6 ECONOMIC REGIONS (2025–2026 STANDARD: 34 PROVINCES)
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

window.GAME_DATA.regions = [
    {
        "id": 0,
        "code": "TDMNPB",
        "name": "Trung du và miền núi phía Bắc",
        "enName": "Northern Midlands & Mountains",
        "color": "#2d7a36",
        "accent": "#1b5222",
        "terrainDesc": "Địa hình núi cao hùng vĩ (dãy Hoàng Liên Sơn), các cao nguyên đá vôi Karst (Đồng Văn – Tuyên Quang, Cao Bằng) và vùng đồi bát úp trung du.",
        "climateDesc": "Nhiệt đới ẩm gió mùa có mùa đông lạnh nhất cả nước do ảnh hưởng sớm của gió mùa Đông Bắc kết hợp độ cao địa hình.",
        "strengths": "Vùng kinh tế – xã hội duy nhất của Việt Nam không giáp biển (9 tỉnh); giàu khoáng sản kim loại – phi kim loại bậc nhất (apatit Lào Cai, sắt Thái Nguyên – Lào Cai, đất hiếm, chì – kẽm), trữ năng thủy điện lớn nhất cả nước (sông Đà) và vùng chuyên canh cây công nghiệp cận nhiệt (Chè Shan tuyết) lớn nhất nước.",
        "specialty": {
            "id": "spec_0",
            "name": "Chè Shan Tuyết Cổ Thụ & Quế – Hồi Miền Núi",
            "shortName": "Chè Shan & Quế – Hồi",
            "icon": "🍃",
            "baseCost": 2,
            "desc": "Búp chè Shan tuyết cổ thụ trên đỉnh núi mù sương Tây Bắc kết hợp hương quế, hoa hồi đặc sản vùng núi phía Bắc."
        },
        "atlasGuide": {
            "location": [
                "<strong>Vùng kinh tế – xã hội DUY NHẤT Việt Nam không giáp biển</strong> (gồm 9 tỉnh: Cao Bằng, Điện Biên, Lai Châu, Lào Cai, Lạng Sơn, Phú Thọ, Sơn La, Thái Nguyên, Tuyên Quang).",
                "Tiếp giáp Trung Quốc và Lào; xuất hàng ra biển liên vùng qua <strong>cụm cảng Cái Lân – Hải Phòng</strong> (Đồng bằng sông Hồng).",
                "Sở hữu dãy <strong>Hoàng Liên Sơn</strong> (đỉnh Fansipan 3.147,3 m) và lưu vực <strong>sông Đà</strong> giàu tiềm năng năng lượng."
            ],
            "nature": [
                "Dãy <strong>Hoàng Liên Sơn</strong> cao và đồ sộ nhất cả nước, phân hóa đủ <strong>3 đai cao</strong> tự nhiên.",
                "<strong>Mùa đông lạnh nhất cả nước</strong> do đón gió mùa Đông Bắc sớm và độ cao địa hình.",
                "Đất feralit trên đồi núi; thường đối mặt với <strong>rét đậm, sương muối, lũ quét và sạt lở đất</strong>."
            ],
            "resources": [
                "Giàu khoáng sản kim loại &amp; phi kim loại bậc nhất: <strong>Apatit Cam Đường</strong> (Lào Cai), sắt (Thái Nguyên, Lào Cai), thiếc, chì – kẽm, đồng, đất hiếm.",
                "<strong>Trữ năng thủy điện lớn nhất cả nước</strong> tập trung trên hệ thống <strong>sông Đà</strong> (Sơn La, Lai Châu, Hòa Bình).",
                "Vùng trồng <strong>cây Chè</strong> lớn nhất cả nước; diện tích <strong>rừng phòng hộ đầu nguồn</strong> rộng lớn."
            ],
            "economy": [
                "Cung cấp <strong>thủy điện</strong>, <strong>khoáng sản luyện kim – hóa chất</strong> và <strong>lâm sản</strong> cho cả miền Bắc.",
                "Phát triển chuyên canh cây công nghiệp cận nhiệt (chè, quế, hồi), cây dược liệu và chăn nuôi gia súc lớn.",
                "Du lịch sinh thái núi cao và văn hóa dân tộc: <strong>Sa Pa (Lào Cai)</strong>, <strong>Cao nguyên đá Đồng Văn (Tuyên Quang)</strong>, <strong>Thác Bản Giốc (Cao Bằng)</strong>."
            ],
            "quickTags": {
                "nature": "Vùng duy nhất không giáp biển; núi cao 3 đai",
                "mineral": "Apatit Lào Cai, sắt Thái Nguyên, thủy điện sông Đà",
                "agri": "Cây Chè số 1 cả nước, rừng đầu nguồn",
                "economy": "Thủy điện, luyện kim, du lịch núi cao (xuất qua Cái Lân – Hải Phòng)"
            }
        }
    },
    {
        "id": 1,
        "code": "DBSH",
        "name": "Đồng bằng sông Hồng",
        "enName": "Red River Delta",
        "color": "#f5b81c",
        "accent": "#c98a09",
        "terrainDesc": "Đồng bằng châu thổ do phù sa hệ thống sông Hồng và sông Thái Bình bồi đắp có đê ngăn lũ lâu đời, mở rộng ra vùng đồi núi – biển đảo Đông Bắc (Quảng Ninh, Cát Bà).",
        "climateDesc": "Nhiệt đới ẩm gió mùa có mùa đông lạnh, tạo lợi thế đặc biệt phát triển cây ưa lạnh vụ Đông thành vụ sản xuất chính.",
        "strengths": "Gồm 6 tỉnh/TP (Hà Nội, Hải Phòng, Quảng Ninh, Bắc Ninh, Hưng Yên, Ninh Bình); mật độ dân số cao nhất cả nước, trình độ thâm canh lúa nước hàng đầu, sở hữu bể than antraxit Quảng Ninh lớn nhất nước và trung tâm công nghiệp – công nghệ cao – cảng biển phía Bắc.",
        "specialty": {
            "id": "spec_1",
            "name": "Gốm Sứ Bát Tràng & Lụa Tơ Tằm Vạn Phúc",
            "shortName": "Gốm Bát Tràng & Lụa Cổ",
            "icon": "🏺",
            "baseCost": 2,
            "desc": "Tinh hoa làng nghề thủ công mỹ nghệ ngàn năm văn hiến bên bờ sông Hồng kết nối giao thương quốc tế qua cảng Hải Phòng – Cái Lân."
        },
        "atlasGuide": {
            "location": [
                "Gồm 6 tỉnh/TP: <strong>Hà Nội, Hải Phòng, Quảng Ninh, Bắc Ninh, Hưng Yên, Ninh Bình</strong>.",
                "Cửa ngõ hàng hải trọng yếu phía Bắc: cụm <strong>Cảng Hải Phòng (Lạch Huyện)</strong> và <strong>Cảng nước sâu Cái Lân (Quảng Ninh)</strong>.",
                "Sở hữu Di sản Thiên nhiên Thế giới liên tỉnh <strong>Vịnh Hạ Long – Quần đảo Cát Bà</strong>."
            ],
            "nature": [
                "<strong>Hệ thống đê ngăn lũ</strong> lâu đời chia vùng châu thổ thành đất trong đê và ngoài đê.",
                "Khí hậu có <strong>mùa đông lạnh</strong> do gió mùa Đông Bắc tràn về.",
                "Có <strong>rừng trên đảo đá vôi Cát Bà</strong> (Hải Phòng) và khu Ramsar <strong>rừng ngập mặn Xuân Thủy</strong> (Ninh Bình); hay chịu bão, úng ngập."
            ],
            "resources": [
                "Sở hữu <strong>trữ lượng than đá (antraxit) lớn nhất cả nước</strong> tại <strong>Quảng Ninh</strong>, cùng than nâu và khí tự nhiên (Hưng Yên).",
                "Nguồn <strong>đá vôi xi măng</strong> (Hải Phòng, Ninh Bình, Quảng Ninh) và <strong>sét cao lanh</strong> dồi dào.",
                "<strong>Trình độ thâm canh lúa hàng đầu cả nước</strong>; đưa <strong>rau màu Vụ Đông</strong> thành vụ sản xuất chính."
            ],
            "economy": [
                "<strong>Mật độ dân số cao nhất cả nước</strong>, nguồn lao động dồi dào có trình độ chuyên môn kỹ thuật hàng đầu.",
                "Trung tâm <strong>công nghiệp công nghệ cao</strong>, điện tử, năng lượng, tài chính và dịch vụ phía Bắc.",
                "Nổi tiếng <strong>du lịch di sản</strong> (Vịnh Hạ Long, Tràng An, Hà Nội) và <strong>làng nghề cổ</strong> (gốm Bát Tràng, lụa Vạn Phúc)."
            ],
            "quickTags": {
                "nature": "Châu thổ có đê; biển đảo vịnh Bắc Bộ; mùa đông lạnh",
                "mineral": "Than antraxit Quảng Ninh số 1, đá vôi, sét cao lanh",
                "agri": "Năng suất lúa hàng đầu; rau Vụ Đông",
                "economy": "Mật độ dân cao nhất; công nghệ cao, cảng Hải Phòng – Cái Lân"
            }
        }
    },
    {
        "id": 2,
        "code": "BTB",
        "name": "Bắc Trung Bộ",
        "enName": "North Central Region",
        "color": "#5a7f91",
        "accent": "#3b5968",
        "terrainDesc": "Lãnh thổ hẹp ngang, kéo dài dọc bờ biển; mọi tỉnh/TP đều phân bậc rõ từ Tây sang Đông: núi Trường Sơn Bắc → đồi trước núi → đồng bằng hẹp ven biển → cồn cát và biển đảo.",
        "climateDesc": "Mùa hạ chịu tác động rõ rệt của gió Phơn Tây Nam (gió Lào) khô nóng; mùa mưa bão lệch về Thu – Đông kèm lũ lên nhanh.",
        "strengths": "Gồm 5 tỉnh/TP (Thanh Hóa, Nghệ An, Hà Tĩnh, Quảng Trị, TP. Huế) — 100% giáp biển; phát triển cơ cấu nông – lâm – ngư nghiệp liên hoàn, cụm cảng nước sâu (Nghi Sơn, Vũng Áng, Chân Mây) và chuỗi Di sản Thế giới (Phong Nha – Kẻ Bàng, Cố đô Huế).",
        "specialty": {
            "id": "spec_2",
            "name": "Trầm Hương Trường Sơn & Hải Sản Đầm Phá Huế",
            "shortName": "Trầm Hương & Đặc Sản Huế",
            "icon": "🕊️",
            "baseCost": 2,
            "desc": "Sản vật đặc sắc từ đại ngàn Trường Sơn Bắc, hệ đầm phá Tam Giang – Cầu Hai và vùng biển Bắc Trung Bộ."
        },
        "atlasGuide": {
            "location": [
                "Gồm 5 tỉnh/TP <strong>100% giáp biển</strong>: <strong>Thanh Hóa, Nghệ An, Hà Tĩnh, Quảng Trị, TP. Huế</strong>.",
                "<strong>Dãy Bạch Mã – Đèo Hải Vân (~16°B)</strong> ở ranh giới phía Nam là bức chắn phân chia khí hậu Bắc – Nam.",
                "Cầu nối Bắc – Nam và cửa ngõ hành lang kinh tế Đông – Tây ra biển qua các cảng <strong>Nghi Sơn, Vũng Áng, Chân Mây (TP. Huế)</strong>."
            ],
            "nature": [
                "Mọi tỉnh/TP đều có cấu trúc địa hình phân bậc từ Tây sang Đông: <strong>Núi Trường Sơn → Đồi → Đồng bằng hẹp → Biển đảo</strong>.",
                "<strong>Tỉnh Quảng Trị</strong> là nơi có chiều ngang Đông – Tây hẹp nhất Việt Nam (chưa đầy 50 km).",
                "Mùa hạ có <strong>gió Phơn Tây Nam (gió Lào)</strong> khô nóng; <strong>mùa mưa lệch Thu – Đông</strong> (tháng 9–12), chịu nhiều bão và lũ quét."
            ],
            "resources": [
                "Hệ đầm phá nước lợ lớn nhất Đông Nam Á: <strong>Tam Giang – Cầu Hai (TP. Huế)</strong>.",
                "Khoáng sản nổi bật: <strong>sắt Thạch Khê (Hà Tĩnh)</strong>, crômit Cổ Định (Thanh Hóa), đá vôi, titan ven biển.",
                "<strong>Rừng phòng hộ đầu nguồn Trường Sơn Bắc</strong> và <strong>đai rừng phi lao chắn cát</strong> ven biển."
            ],
            "economy": [
                "Hình thành cơ cấu <strong>nông – lâm – ngư nghiệp liên hoàn</strong> từ Tây sang Đông.",
                "Phát triển công nghiệp lọc hóa dầu, luyện kim, vật liệu xây dựng gắn với <strong>cảng nước sâu Chân Mây, Vũng Áng, Nghi Sơn</strong>.",
                "Trung tâm du lịch di sản nổi tiếng: <strong>VQG Phong Nha – Kẻ Bàng (Quảng Trị)</strong> và <strong>Cố đô Huế (TP. Huế)</strong>."
            ],
            "quickTags": {
                "nature": "100% giáp biển; lát cắt Tây–Đông; gió Lào; mưa Thu–Đông",
                "mineral": "Sắt Thạch Khê (Hà Tĩnh), crômit, đá vôi, titan",
                "agri": "Nông–lâm–ngư liên hoàn; đầm phá Tam Giang – Cầu Hai",
                "economy": "Cảng Chân Mây – Vũng Áng – Nghi Sơn; Di sản Huế – Phong Nha"
            }
        }
    },
    {
        "id": 3,
        "code": "DHNTB_TN",
        "name": "Duyên hải Nam Trung Bộ và Tây Nguyên",
        "enName": "South Central Coast & Central Highlands",
        "color": "#994920",
        "accent": "#6b3012",
        "terrainDesc": "Kết hợp hài hòa giữa dãy cao nguyên xếp tầng phủ đất đỏ badan màu mỡ ở phía Tây và đường bờ biển khúc khuỷu, nhiều vũng vịnh nước sâu kín gió ở phía Đông.",
        "climateDesc": "Khí hậu cận xích đạo gió mùa với 2 mùa mưa – khô rõ rệt trên cao nguyên; ven biển nhiều nắng, khu vực cực Nam Trung Bộ khô hạn nhất nước; vùng biển giàu cá nhờ nước trồi.",
        "strengths": "Gồm 6 tỉnh/TP (TP. Đà Nẵng, Quảng Ngãi, Gia Lai, Đắk Lắk, Khánh Hòa, Lâm Đồng) — 100% giáp biển; thủ phủ Cà phê – Hồ tiêu và quặng Bô-xít lớn nhất cả nước, chuỗi cảng nước sâu hàng đầu (Tiên Sa, Dung Quất, Quy Nhơn, Vân Phong, Cam Ranh), nghề muối – năng lượng tái tạo và chủ quyền hai quần đảo Hoàng Sa – Trường Sa.",
        "specialty": {
            "id": "spec_3",
            "name": "Cà Phê Đất Đỏ Bazan & Yến Sào Khánh Hòa",
            "shortName": "Cà Phê Bazan & Yến Sào",
            "icon": "☕",
            "baseCost": 2,
            "desc": "Hạt cà phê Robusta trứ danh từ cao nguyên đất đỏ bazan hòa quyện cùng yến sào đảo yến Khánh Hòa và muối biển Sa Huỳnh – Cà Ná."
        },
        "atlasGuide": {
            "location": [
                "Gồm 6 tỉnh/TP <strong>100% giáp biển</strong>: <strong>TP. Đà Nẵng, Quảng Ngãi, Gia Lai, Đắk Lắk, Khánh Hòa, Lâm Đồng</strong>.",
                "Gắn liền chủ quyền hai quần đảo xa bờ: <strong>quần đảo Hoàng Sa (TP. Đà Nẵng)</strong> và <strong>quần đảo Trường Sa (tỉnh Khánh Hòa)</strong>.",
                "Chuỗi cảng nước sâu hàng đầu: <strong>Tiên Sa (Đà Nẵng), Dung Quất (Quảng Ngãi), Quy Nhơn (Gia Lai), Vân Phong &amp; Cam Ranh (Khánh Hòa)</strong>."
            ],
            "nature": [
                "Phía Tây là các <strong>cao nguyên xếp tầng phủ đất đỏ badan</strong> lớn nhất cả nước, mùa khô sâu sắc cần hồ thủy lợi.",
                "Phía Đông có <strong>bờ biển khúc khuỷu, thềm lục địa hẹp sâu</strong>, nhiều bán đảo và vịnh kín gió.",
                "Khu vực <strong>cực Nam Trung Bộ</strong> (phía nam Khánh Hòa – phía đông Lâm Đồng) có số giờ nắng cao và khô hạn nhất cả nước; ven biển có hiện tượng <strong>nước trồi</strong>."
            ],
            "resources": [
                "Thủ phủ <strong>Cà phê</strong> và <strong>Hồ tiêu</strong> đứng đầu cả nước; phát triển chè, rau hoa ôn đới ở <strong>cao nguyên Lâm Viên</strong>.",
                "<strong>Trữ lượng quặng Bô-xít lớn nhất cả nước</strong> (tập trung ở <strong>Lâm Đồng, Gia Lai, Quảng Ngãi</strong>) và <strong>thủy điện bậc thang lớn thứ hai cả nước</strong> (sông <strong>Sê San, Srêpốk và thượng nguồn sông Đồng Nai</strong>).",
                "Nghề muối nổi tiếng (<strong>Sa Huỳnh – Quảng Ngãi</strong>, <strong>Cà Ná – Khánh Hòa</strong>), ngư trường trọng điểm và trung tâm <strong>điện gió – điện mặt trời</strong> hàng đầu."
            ],
            "economy": [
                "Liên kết trực tiếp <strong>cao nguyên cây công nghiệp – khai khoáng bô-xít</strong> với <strong>hệ thống cảng biển nước sâu</strong> trên cùng một vùng.",
                "Phát triển <strong>kinh tế biển tổng hợp</strong> (hàng hải, đánh bắt xa bờ, năng lượng tái tạo, du lịch biển đảo).",
                "Giàu di sản thế giới: <strong>Thánh địa Mỹ Sơn &amp; Hội An (TP. Đà Nẵng)</strong> và <strong>Không gian văn hóa Cồng chiêng Tây Nguyên</strong>."
            ],
            "quickTags": {
                "nature": "100% giáp biển; cao nguyên badan + vịnh sâu; Hoàng Sa – Trường Sa",
                "mineral": "Bô-xít lớn nhất nước; Thủy điện Sê San–Srêpốk–Đồng Nai; điện gió",
                "agri": "Cà phê, hồ tiêu số 1; muối Sa Huỳnh–Cà Ná; cá nước trồi",
                "economy": "Cảng Quy Nhơn–Tiên Sa–Vân Phong; cây công nghiệp & kinh tế biển"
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
        "terrainDesc": "Địa hình bán bình nguyên thoải chuyển tiếp từ cao nguyên xuống đồng bằng, giàu đất đỏ badan và đất xám trên phù sa cổ, thuận lợi xây dựng hạ tầng công nghiệp – đô thị.",
        "climateDesc": "Cận xích đạo nóng ẩm quanh năm, nền nhiệt cao ổn định, rất ít chịu ảnh hưởng trực tiếp của bão.",
        "strengths": "Gồm 3 tỉnh/TP (TP. Hồ Chí Minh, Đồng Nai, Tây Ninh); đầu tàu kinh tế năng động nhất cả nước (đóng góp tỷ trọng lớn nhất vào GDP, GRDP và thu hút vốn FDI hàng đầu), trung tâm khai thác dầu khí thềm lục địa lớn nhất Việt Nam và vùng chuyên canh cây Cao su đứng đầu cả nước.",
        "specialty": {
            "id": "spec_4",
            "name": "Mủ Cao Su Tự Nhiên & Dầu Thô Thềm Lục Địa",
            "shortName": "Vàng Trắng Cao Su & Dầu Khí",
            "icon": "🛢️",
            "baseCost": 2,
            "desc": "Nguồn nguyên liệu chiến lược từ những cánh rừng cao su bạt ngàn Đồng Nai – Tây Ninh và cụm giàn khoan dầu khí thềm lục địa TP. Hồ Chí Minh."
        },
        "atlasGuide": {
            "location": [
                "Gồm 3 tỉnh/TP: <strong>TP. Hồ Chí Minh, Đồng Nai, Tây Ninh</strong>.",
                "Sở hữu cụm cảng siêu trọng hàng đầu quốc gia: <strong>Cái Mép – Thị Vải</strong> và <strong>Sài Gòn (TP. Hồ Chí Minh)</strong>.",
                "Cầu nối chiến lược giữa <strong>Duyên hải Nam Trung Bộ – Tây Nguyên</strong> với <strong>Đồng bằng sông Cửu Long</strong>."
            ],
            "nature": [
                "<strong>Bán bình nguyên thoải</strong> với đất xám phù sa cổ và đất đỏ badan, rất ít gió bão mạnh.",
                "<strong>Hồ Dầu Tiếng</strong> (khoảng 270 km², thuộc Tây Ninh – TP. Hồ Chí Minh – Đồng Nai): <strong>hồ thủy lợi nhân tạo lớn nhất Việt Nam</strong>.",
                "Có Khu dự trữ sinh quyển thế giới <strong>rừng ngập mặn Cần Giờ (TP. Hồ Chí Minh)</strong>."
            ],
            "resources": [
                "Trung tâm khai thác <strong>dầu mỏ và khí tự nhiên lớn nhất cả nước</strong> ở thềm lục địa phía Nam (bể Cửu Long, Nam Côn Sơn: mỏ <strong>Bạch Hổ, Rồng, Lan Tây</strong>).",
                "Đứng <strong>đầu cả nước về diện tích và sản lượng cây Cao su</strong> (tập trung ở <strong>Đồng Nai, Tây Ninh</strong>).",
                "Mạnh về <strong>hạt điều</strong>, hồ tiêu và cây ăn trái công nghệ cao."
            ],
            "economy": [
                "<strong>Đầu tàu kinh tế năng động nhất Việt Nam</strong>: đóng góp tỷ trọng lớn nhất vào <strong>GDP cả nước (GRDP dẫn đầu)</strong>.",
                "Đi đầu về <strong>công nghiệp chế biến – công nghệ cao</strong>, <strong>thu hút vốn FDI</strong>, dịch vụ tài chính và logistics quốc tế.",
                "Phát triển cụm công nghiệp điện khí – hóa dầu – dịch vụ cảng dầu khí hàng đầu cả nước."
            ],
            "quickTags": {
                "nature": "Bán bình nguyên ít bão; Hồ Dầu Tiếng; rừng ngập mặn Cần Giờ",
                "mineral": "Dầu mỏ & khí đốt thềm lục địa lớn nhất nước (Bạch Hổ)",
                "agri": "Cao su đứng đầu cả nước, điều, cây ăn trái",
                "economy": "Đầu tàu GRDP, công nghiệp, FDI; cảng Cái Mép – Sài Gòn"
            }
        }
    },
    {
        "id": 5,
        "code": "DBSCL",
        "name": "Đồng bằng sông Cửu Long",
        "enName": "Mekong River Delta",
        "color": "#659b38",
        "accent": "#446e22",
        "terrainDesc": "Đồng bằng châu thổ rộng lớn nhất cả nước (trên 40 nghìn km²), địa hình thấp phẳng, mạng lưới sông Tiền – sông Hậu và kênh rạch chằng chịt.",
        "climateDesc": "Cận xích đạo nóng ẩm quanh năm, chế độ nước sông điều hòa kết hợp mùa nước nổi mang phù sa và nguồn lợi thủy sản phong phú.",
        "strengths": "Gồm 5 tỉnh/TP (TP. Cần Thơ, Đồng Tháp, Vĩnh Long, An Giang, Cà Mau); vựa lúa lớn nhất Việt Nam (chiếm hơn một nửa diện tích – sản lượng lúa và tỷ trọng áp đảo lượng gạo xuất khẩu), dẫn đầu cả nước về thủy sản và cây ăn trái nhiệt đới.",
        "specialty": {
            "id": "spec_5",
            "name": "Gạo Thơm ST25 & Trái Cây Miệt Vườn Chín Rồng",
            "shortName": "Ngọc Thực Gạo ST25",
            "icon": "🌾",
            "baseCost": 2,
            "desc": "Giống lúa thơm ST25 trứ danh (TP. Cần Thơ) cùng trái cây miệt vườn và nông sản trù phú từ vùng châu thổ Cửu Long."
        },
        "atlasGuide": {
            "location": [
                "Gồm 5 tỉnh/TP: <strong>TP. Cần Thơ, Đồng Tháp, Vĩnh Long, An Giang, Cà Mau</strong>.",
                "Châu thổ rộng lớn nhất cả nước (<strong>trên 40 nghìn km²</strong>), hệ thống <strong>sông Tiền – sông Hậu</strong> đổ ra Biển Đông và vịnh Thái Lan.",
                "Trung tâm giao thương đường thủy trọng yếu: <strong>Thương Cảng Cần Thơ – Cửu Long (TP. Cần Thơ)</strong>."
            ],
            "nature": [
                "Địa hình thấp phẳng; <strong>đất phèn có diện tích lớn nhất vùng</strong> (Đồng Tháp Mười, Tứ giác Long Xuyên), đất phù sa ngọt dọc sông Tiền – sông Hậu màu mỡ nhất, đất mặn dọc ven biển.",
                "<strong>Mùa nước nổi</strong> điều hòa bởi <strong>Biển Hồ (Campuchia)</strong>, mang phù sa và nguồn lợi thủy sản tự nhiên.",
                "Thách thức lớn nhất: <strong>xâm nhập mặn</strong>, hạn hán mùa khô và tác động của biến đổi khí hậu."
            ],
            "resources": [
                "Chiếm <strong>hơn một nửa diện tích và sản lượng lúa cả nước</strong> cùng <strong>tỷ trọng áp đảo lượng gạo xuất khẩu</strong> (tiêu biểu gạo thơm <strong>ST25 – TP. Cần Thơ</strong>).",
                "Dẫn đầu cả nước, chiếm <strong>hơn một nửa tổng sản lượng thủy sản</strong> (và phần lớn sản lượng thủy sản nuôi trồng như cá tra, tôm); vựa trái cây nhiệt đới lớn nhất nước.",
                "<strong>Rừng tràm U Minh</strong> và hệ sinh thái <strong>rừng ngập mặn Cà Mau</strong> rộng lớn nhất cả nước.",
                "Khoáng sản: <strong>đá vôi An Giang</strong> (khu vực Hà Tiên), <strong>khí đốt Tây Nam</strong> và than bùn."
            ],
            "economy": [
                "<strong>Vùng trọng điểm lương thực – thực phẩm số 1</strong> bảo đảm vững chắc an ninh lương thực quốc gia.",
                "Văn hóa sông nước đặc sắc: <strong>Chợ nổi Cái Răng (TP. Cần Thơ)</strong> với nét độc đáo treo hàng trên <strong>cây bẹo</strong>.",
                "Tiên phong mô hình <strong>&quot;thuận thiên&quot; luân canh Tôm – Lúa</strong> thích ứng xâm nhập mặn.",
                "Liên kết chặt chẽ cung ứng nông – thủy sản với <strong>Đông Nam Bộ</strong> để chế biến và xuất khẩu."
            ],
            "quickTags": {
                "nature": "Châu thổ thấp rộng nhất; đất phèn lớn nhất; xâm nhập mặn",
                "mineral": "Đá vôi An Giang, khí đốt Tây Nam, than bùn",
                "agri": "Vựa lúa & xuất khẩu gạo số 1; dẫn đầu thủy sản, trái cây",
                "economy": "Chợ nổi Cái Răng (cây bẹo); thuận thiên Tôm – Lúa"
            }
        }
    }
];

window.GAME_DATA.regionVesselNames = {
    "0": [
        "Tàu Sông Đà",
        "Tàu Sơn Cước",
        "Tàu Hoàng Liên"
    ],
    "1": [
        "Tàu Bạch Đằng",
        "Tàu Thăng Long",
        "Tàu Vịnh Hạ Long"
    ],
    "2": [
        "Tàu Hương Giang",
        "Tàu Trường Sơn",
        "Tàu Chân Mây"
    ],
    "3": [
        "Tàu Đại Ngàn – Biển Đông",
        "Tàu Hoàng Sa – Trường Sa",
        "Tàu Tiên Sa"
    ],
    "4": [
        "Tàu Sài Gòn – Cái Mép",
        "Tàu Phương Nam",
        "Tàu Cửa Thị Vải"
    ],
    "5": [
        "Tàu Cửu Long",
        "Tàu Phù Sa",
        "Tàu Tây Đô"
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
        "desc": "Thuyền buồm cánh dơi đỏ rực mũi chạm đầu Rồng uy nghiêm của vùng Đồng bằng sông Hồng."
    },
    {
        "id": 1,
        "name": "Hải Đội Sông Đà",
        "vesselTitle": "Tàu Sông Đà",
        "color": "#00e676",
        "sailColor": "#69f0ae",
        "trimColor": "#ffd700",
        "style": "emerald_catamaran",
        "desc": "Thuyền hai thân xanh lục bảo mang bản sắc Trung du và miền núi phía Bắc vươn ra Vịnh Bắc Bộ."
    },
    {
        "id": 2,
        "name": "Hải Đội Trường Sơn",
        "vesselTitle": "Tàu Hương Giang",
        "color": "#00b0ff",
        "sailColor": "#40c4ff",
        "trimColor": "#ffffff",
        "style": "ocean_clipper",
        "desc": "Thuyền đi biển xanh lam rực sáng vượt sóng cả vùng biển Bắc Trung Bộ."
    },
    {
        "id": 3,
        "name": "Hải Đội Biển Đông – Đại Ngàn",
        "vesselTitle": "Tàu Đại Ngàn – Biển Đông",
        "color": "#ffea00",
        "sailColor": "#ffee58",
        "trimColor": "#ff6d00",
        "style": "golden_galley",
        "desc": "Tàu hoàng kim rực rỡ nối liền cao nguyên đất đỏ bazan với Duyên hải Nam Trung Bộ."
    },
    {
        "id": 4,
        "name": "Hải Đội Cửu Long",
        "vesselTitle": "Tàu Cửu Long",
        "color": "#e040fb",
        "sailColor": "#ea80fc",
        "trimColor": "#ffd700",
        "style": "imperial_bark",
        "desc": "Thương thuyền viễn dương sắc tím ánh kim kết nối Đồng bằng sông Cửu Long và Đông Nam Bộ."
    }
];
