// ============================================================================
// THE GOLDEN JOURNEY — PUBLIC & SECRET QUEST POOLS
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

window.GAME_DATA.publicQuestsPool = [
    {
        "id": "pq_ct_steel_wood",
        "title": "Củng Cố Cầu Cảng Cửu Long",
        "portRegionId": 5,
        "portLabel": "Thương Cảng Cần Thơ – Cửu Long (ĐBSCL)",
        "req": {
            "iron": 1,
            "wood": 1
        },
        "reqText": "1 ⛏️ Sắt + 1 🌲 Gỗ",
        "rewardPoints": 3,
        "rewardCoins": 2,
        "flavor": "Vận chuyển vật liệu gia cố đê bao và cầu cảng vùng sông nước Tây Nam Bộ."
    },
    {
        "id": "pq_sg_rice_spec",
        "title": "Tiếp Tế Đô Thị Đông Nam Bộ",
        "portRegionId": 4,
        "portLabel": "Thương Cảng Cái Mép – Sài Gòn (Đông Nam Bộ)",
        "req": {
            "food": 2,
            "otherSpec": 1
        },
        "reqText": "2 🌾 Lúa + 1 📦 Đặc sản vùng khác",
        "rewardPoints": 3,
        "rewardCoins": 0,
        "flavor": "Cung ứng lương thực và đặc sản liên vùng cho đầu tàu kinh tế phía Nam."
    },
    {
        "id": "pq_hp_rice",
        "title": "Kho Dự Trữ Đồng Bằng Bắc Bộ",
        "portRegionId": 1,
        "portLabel": "Thương Cảng Hải Phòng (ĐB Sông Hồng)",
        "req": {
            "food": 2
        },
        "reqText": "2 🌾 Lúa",
        "rewardPoints": 2,
        "rewardCoins": 2,
        "flavor": "Tập kết lúa gạo tại cửa ngõ giao thương lớn nhất Đồng bằng sông Hồng."
    },
    {
        "id": "pq_cl_iron_food",
        "title": "Hậu Cần Vùng Mỏ Quảng Ninh",
        "portRegionId": 0,
        "portLabel": "Thương Cảng Cái Lân (TD & MN Bắc Bộ)",
        "req": {
            "iron": 1,
            "food": 1
        },
        "reqText": "1 ⛏️ Sắt + 1 🌾 Lúa",
        "rewardPoints": 2,
        "rewardCoins": 2,
        "flavor": "Bổ sung vật tư công nghiệp và lương thực cho tuyến cảng nước sâu Đông Bắc."
    },
    {
        "id": "pq_dn_wood_spec",
        "title": "Giao Thương Hành Lang Miền Trung",
        "portRegionId": 2,
        "portLabel": "Thương Cảng Tiên Sa (Đà Nẵng)",
        "req": {
            "wood": 2,
            "otherSpec": 1
        },
        "reqText": "2 🌲 Gỗ + 1 📦 Đặc sản vùng khác",
        "rewardPoints": 3,
        "rewardCoins": 1,
        "flavor": "Đóng tàu đánh bắt xa bờ và kết nối đặc sản qua cửa ngõ miền Trung."
    },
    {
        "id": "pq_qn_all_res",
        "title": "Tuyến Hàng Liên Vùng Tây Nguyên",
        "portRegionId": 3,
        "portLabel": "Thương Cảng Quy Nhơn (Tây Nguyên – NTB)",
        "req": {
            "food": 1,
            "wood": 1,
            "iron": 1
        },
        "reqText": "1 🌾 Lúa + 1 🌲 Gỗ + 1 ⛏️ Sắt",
        "rewardPoints": 3,
        "rewardCoins": 2,
        "flavor": "Tập kết đủ 3 nguồn tài nguyên chiến lược nối biển Đông lên đại ngàn Tây Nguyên."
    },
    {
        "id": "pq_sg_iron_wood",
        "title": "Mở Rộng Khu Công Nghiệp Cái Mép",
        "portRegionId": 4,
        "portLabel": "Thương Cảng Cái Mép – Sài Gòn (Đông Nam Bộ)",
        "req": {
            "iron": 1,
            "wood": 2
        },
        "reqText": "1 ⛏️ Sắt + 2 🌲 Gỗ",
        "rewardPoints": 3,
        "rewardCoins": 1,
        "flavor": "Cung cấp nguyên liệu xây dựng nhà xưởng và kho bãi xuất khẩu."
    },
    {
        "id": "pq_hp_spec_wood",
        "title": "Hội Chợ Đặc Sản Đất Cảng",
        "portRegionId": 1,
        "portLabel": "Thương Cảng Hải Phòng (ĐB Sông Hồng)",
        "req": {
            "wood": 1,
            "otherSpec": 1
        },
        "reqText": "1 🌲 Gỗ + 1 📦 Đặc sản vùng khác",
        "rewardPoints": 2,
        "rewardCoins": 2,
        "flavor": "Đưa sản vật vùng miền về trưng bày và xuất khẩu qua cảng Hải Phòng."
    },
    {
        "id": "pq_dn_iron",
        "title": "Lắp Đặt Điện Gió Duyên Hải",
        "portRegionId": 2,
        "portLabel": "Thương Cảng Tiên Sa (Đà Nẵng)",
        "req": {
            "iron": 2
        },
        "reqText": "2 ⛏️ Sắt",
        "rewardPoints": 3,
        "rewardCoins": 1,
        "flavor": "Cung cấp thép kết cấu cho các cánh đồng điện gió ven biển miền Trung."
    },
    {
        "id": "pq_ct_food_spec",
        "title": "Chợ Đầu Mối Nông Sản Miền Tây",
        "portRegionId": 5,
        "portLabel": "Thương Cảng Cần Thơ – Cửu Long (ĐBSCL)",
        "req": {
            "food": 1,
            "otherSpec": 1
        },
        "reqText": "1 🌾 Lúa + 1 📦 Đặc sản vùng khác",
        "rewardPoints": 2,
        "rewardCoins": 2,
        "flavor": "Trao đổi đặc sản liên vùng tại trung tâm kinh tế sông nước Cửu Long."
    },
    {
        "id": "pq_cl_wood_2",
        "title": "Đóng Đội Tàu Tuần Tra Vịnh Bắc Bộ",
        "portRegionId": 0,
        "portLabel": "Thương Cảng Cái Lân (TD & MN Bắc Bộ)",
        "req": {
            "wood": 2
        },
        "reqText": "2 🌲 Gỗ",
        "rewardPoints": 2,
        "rewardCoins": 2,
        "flavor": "Bổ sung gỗ quý đóng mới các tàu vận tải biển tại Quảng Ninh."
    },
    {
        "id": "pq_qn_spec_food",
        "title": "Kết Nối Nông Sản Cao Nguyên",
        "portRegionId": 3,
        "portLabel": "Thương Cảng Quy Nhơn (Tây Nguyên – NTB)",
        "req": {
            "food": 2,
            "otherSpec": 1
        },
        "reqText": "2 🌾 Lúa + 1 📦 Đặc sản vùng khác",
        "rewardPoints": 3,
        "rewardCoins": 1,
        "flavor": "Tiếp tế lương thực và trao đổi đặc sản vùng miền tại cảng Quy Nhơn."
    }
];

window.GAME_DATA.secretQuestsPool = [
    {
        "id": "sq_p2p_2",
        "title": "Nhà Thương Lượng Biển Đông",
        "desc": "Thực hiện thành công 2 giao dịch P2P (mua hoặc bán với thuyền trưởng khác).",
        "type": "p2p_count",
        "target": 2,
        "rewardPoints": 2,
        "icon": "🤝"
    },
    {
        "id": "sq_mine_all_3",
        "title": "Bậc Thầy Khai Khoáng",
        "desc": "Khai thác đủ cả 3 loại tài nguyên: 🌾 Lúa, 🌲 Gỗ và ⛏️ Sắt.",
        "type": "mine_types",
        "target": 3,
        "rewardPoints": 2,
        "icon": "⛏️"
    },
    {
        "id": "sq_survive_storm",
        "title": "Bản Lĩnh Vượt Bão Tố",
        "desc": "Vượt qua 1 pha Giông Bão hoặc Siêu Bão mà không bị mất HP.",
        "type": "survive_storm",
        "target": 1,
        "rewardPoints": 2,
        "icon": "⛈️"
    },
    {
        "id": "sq_sell_2_regions",
        "title": "Thương Gia Xuyên Việt",
        "desc": "Bán Đặc sản tại 2 vùng kinh tế khác nhau trên bản đồ chữ S.",
        "type": "sell_spec_regions",
        "target": 2,
        "rewardPoints": 2,
        "icon": "📦"
    },
    {
        "id": "sq_visit_3_ports",
        "title": "Hải Trình Liên Cảng",
        "desc": "Cập bến giao dịch tại 3 Thương Cảng khác nhau dọc đất nước.",
        "type": "visit_ports",
        "target": 3,
        "rewardPoints": 2,
        "icon": "⚓"
    },
    {
        "id": "sq_quiz_2",
        "title": "Học Giả Địa Lý",
        "desc": "Trả lời chính xác 2 câu hỏi Địa lý (Khai thác / Di tích / Bão).",
        "type": "quiz_correct",
        "target": 2,
        "rewardPoints": 2,
        "icon": "📚"
    },
    {
        "id": "sq_buy_spec_2",
        "title": "Sưu Tầm Đặc Sản Vùng Miền",
        "desc": "Nhập 2 kiện Đặc sản bản địa tại các Thương Cảng.",
        "type": "buy_spec",
        "target": 2,
        "rewardPoints": 2,
        "icon": "🛒"
    },
    {
        "id": "sq_safe_turns_2",
        "title": "Hải Quân Vững Vàng",
        "desc": "Kết thúc 2 lượt đi với trạng thái thân tàu nguyên vẹn (5/5 ❤️ HP).",
        "type": "full_hp_turns",
        "target": 2,
        "rewardPoints": 2,
        "icon": "🛡️"
    }
];
