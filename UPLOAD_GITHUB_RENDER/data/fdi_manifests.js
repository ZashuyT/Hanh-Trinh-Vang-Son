// ============================================================================
// THE GOLDEN JOURNEY — FDI MANIFESTS POOL (2025–2026 STANDARD: 34 PROVINCES)
// ============================================================================
window.GAME_DATA = window.GAME_DATA || {};

window.GAME_DATA.fdiManifestsPool = [
    {
        id: "fdi_m1",
        code: "VN-FDI-01",
        title: "Lô Gạo Thơm ST25 Xuất Khẩu",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Gạo thơm ST25 chất lượng cao đóng bao xuất khẩu" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Thành phố Cần Thơ thuộc vùng kinh tế Đông Nam Bộ" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Vận chuyển qua Thương Cảng Cần Thơ – Cửu Long" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Đồng bằng sông Cửu Long đứng đầu cả nước về sản lượng gạo xuất khẩu" }
        ],
        isValid: false,
        errorFieldIndex: 1,
        explanation: "TP. Cần Thơ thuộc vùng Đồng bằng sông Cửu Long — vựa lúa lớn nhất cả nước, không phải vùng Đông Nam Bộ."
    },
    {
        id: "fdi_m2",
        code: "VN-FDI-02",
        title: "Lô Cà Phê Robusta Cao Nguyên Gia Lai",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Cà phê Robusta nhân tuyển chọn xuất khẩu châu Âu" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Tỉnh Gia Lai thuộc vùng Duyên hải Nam Trung Bộ và Tây Nguyên" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Vận chuyển theo Quốc lộ 19 ra Cảng Quy Nhơn (Gia Lai)" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Trồng trên đất đỏ badan, mùa khô thuận lợi phơi sấy" }
        ],
        isValid: true,
        errorFieldIndex: null,
        explanation: "Vận đơn hoàn toàn chính xác: Tỉnh Gia Lai thuộc vùng Duyên hải Nam Trung Bộ và Tây Nguyên, mạnh về cà phê trên đất đỏ badan và vận chuyển thuận lợi theo Quốc lộ 19 ra Cảng Quy Nhơn."
    },
    {
        id: "fdi_m3",
        code: "VN-FDI-03",
        title: "Lô Hàng Khoáng Sản Miền Núi Phía Bắc",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Mủ Cao su tự nhiên và Dầu khí thềm lục địa" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Lào Cai – Thái Nguyên (vùng Trung du và miền núi phía Bắc)" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Vận chuyển đường sắt ra cụm Cảng Hải Phòng – Cái Lân" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Vùng giàu khoáng sản kim loại và apatit bậc nhất cả nước" }
        ],
        isValid: false,
        errorFieldIndex: 0,
        explanation: "Cao su và dầu khí thềm lục địa là thế mạnh chủ lực của Đông Nam Bộ; vùng Trung du và miền núi phía Bắc nổi bật về quặng apatit (Lào Cai), sắt (Thái Nguyên – Lào Cai) và khoáng sản kim loại."
    },
    {
        id: "fdi_m4",
        code: "VN-FDI-04",
        title: "Lô Rau Màu Vụ Đông Xuất Khẩu",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Rau màu Vụ Đông tươi lạnh đóng container xuất khẩu" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Các tỉnh/TP trọng điểm vùng Đồng bằng sông Hồng" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Tập kết thông quan tại cụm Cảng biển Hải Phòng" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Trồng vụ Đông nhờ khí hậu cận xích đạo nóng quanh năm" }
        ],
        isValid: false,
        errorFieldIndex: 3,
        explanation: "Đồng bằng sông Hồng đưa vụ Đông thành vụ sản xuất chính là nhờ có mùa đông lạnh do gió mùa Đông Bắc, không phải khí hậu cận xích đạo nóng quanh năm."
    },
    {
        id: "fdi_m5",
        code: "VN-FDI-05",
        title: "Lô Chè Shan Tuyết & Nông Sản Sơn La",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Chè Shan tuyết và nông sản cận nhiệt xuất khẩu" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Tỉnh Sơn La thuộc vùng Trung du và miền núi phía Bắc" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Xuất thẳng bằng tàu biển qua Cảng biển Sơn La" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Trung du và miền núi phía Bắc dẫn đầu cả nước về cây Chè" }
        ],
        isValid: false,
        errorFieldIndex: 2,
        explanation: "Trung du và miền núi phía Bắc là vùng kinh tế – xã hội duy nhất ở Việt Nam không giáp biển nên tỉnh Sơn La không có cảng biển; hàng phải vận chuyển đường bộ/đường sắt ra cụm cảng Hải Phòng – Cái Lân (Đồng bằng sông Hồng)."
    },
    {
        id: "fdi_m6",
        code: "VN-FDI-06",
        title: "Lô Than Đá Antraxit Quảng Ninh",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Than đá Antraxit chất lượng cao cho nhiệt điện" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Tỉnh Quảng Ninh (vùng Đồng bằng sông Hồng)" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Bốc xếp xuất khẩu qua Cảng nước sâu Cái Lân" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Bể than Quảng Ninh có trữ lượng than đá lớn nhất cả nước" }
        ],
        isValid: true,
        errorFieldIndex: null,
        explanation: "Vận đơn hoàn toàn chính xác: Quảng Ninh thuộc vùng Đồng bằng sông Hồng, sở hữu bể than đá antraxit trữ lượng lớn nhất cả nước và xuất khẩu thuận lợi qua cảng nước sâu Cái Lân."
    },
    {
        id: "fdi_m7",
        code: "VN-FDI-07",
        title: "Lô Hàng Xuất Khẩu Châu Thổ Cửu Long",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Quặng Bô-xít thô và Than đá Antraxit khai thác" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Các tỉnh/TP trọng điểm vùng Đồng bằng sông Cửu Long" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Tập kết xuất khẩu qua Thương Cảng Cần Thơ – Cửu Long" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Châu thổ rộng lớn nhất cả nước, vựa lúa và thủy sản số 1" }
        ],
        isValid: false,
        errorFieldIndex: 0,
        explanation: "Đồng bằng sông Cửu Long nổi bật về lúa gạo, thủy sản và cây ăn trái; không có thế mạnh khai thác quặng Bô-xít (cao nguyên Lâm Đồng – Gia Lai – Quảng Ngãi) hay than Antraxit (Quảng Ninh)."
    },
    {
        id: "fdi_m8",
        code: "VN-FDI-08",
        title: "Lô Thủy Sản Đông Lạnh ĐBSCL",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Cá tra phi-lê và Tôm sú đông lạnh xuất khẩu" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Các vùng nuôi trọng điểm Đồng bằng sông Cửu Long" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Vận tải theo hai nhánh sông Hồng và sông Thái Bình" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "ĐBSCL đóng góp hơn một nửa tổng sản lượng thủy sản cả nước" }
        ],
        isValid: false,
        errorFieldIndex: 2,
        explanation: "Hai nhánh sông chính tại Đồng bằng sông Cửu Long là sông Tiền và sông Hậu (hệ thống Mê Công), còn sông Hồng và sông Thái Bình thuộc Đồng bằng sông Hồng."
    },
    {
        id: "fdi_m9",
        code: "VN-FDI-09",
        title: "Lô Hải Sản & Container Trung Chuyển",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Hải sản chế biến và container hàng hóa trung chuyển" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Vùng Duyên hải Nam Trung Bộ và Tây Nguyên" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Thông quan tại Cảng Tiên Sa (TP. Đà Nẵng) & Vân Phong (Khánh Hòa)" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Bờ biển khúc khuỷu, nhiều vịnh sâu kín gió làm cảng" }
        ],
        isValid: true,
        errorFieldIndex: null,
        explanation: "Vận đơn hoàn toàn chính xác: Vùng Duyên hải Nam Trung Bộ và Tây Nguyên có bờ biển khúc khuỷu, thềm lục địa hẹp sâu và nhiều vịnh kín gió thuận lợi xây dựng cảng nước sâu."
    },
    {
        id: "fdi_m10",
        code: "VN-FDI-10",
        title: "Lô Quặng Apatit Sản Xuất Phân Lân",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Quặng Apatit tuyển giàu phục vụ sản xuất phân lân" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Khu vực Mỏ Apatit Cam Đường thuộc tỉnh Tây Ninh" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Vận chuyển bằng đường sắt về cụm Cảng Hải Phòng" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Nguyên liệu trụ cột cho ngành hóa chất phân bón Việt Nam" }
        ],
        isValid: false,
        errorFieldIndex: 1,
        explanation: "Mỏ Apatit Cam Đường nằm tại tỉnh Lào Cai thuộc vùng Trung du và miền núi phía Bắc, không phải tỉnh Tây Ninh."
    },
    {
        id: "fdi_m11",
        code: "VN-FDI-11",
        title: "Lô Cao Su & Nông Sản Công Nghiệp",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Mủ cao su sơ chế và nông sản công nghiệp xuất khẩu" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Khu vực Tây Ninh – Đồng Nai (vùng Đông Nam Bộ)" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Xuất khẩu qua cụm cảng biển Sài Gòn – Cái Mép (TP. Hồ Chí Minh)" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Hồ Dầu Tiếng là nhà máy thủy điện lớn nhất Việt Nam" }
        ],
        isValid: false,
        errorFieldIndex: 3,
        explanation: "Hồ Dầu Tiếng là công trình hồ thủy lợi nhân tạo lớn nhất Việt Nam; nhà máy thủy điện lớn nhất cả nước là Thủy điện Sơn La trên sông Đà."
    },
    {
        id: "fdi_m12",
        code: "VN-FDI-12",
        title: "Lô Cao Su & Dầu Thô Đông Nam Bộ",
        fields: [
            { key: "goods", label: "📦 Hàng hóa / Tài nguyên", value: "Mủ cao su tự nhiên và dầu thô thềm lục địa" },
            { key: "origin", label: "📍 Vùng / Tỉnh xuất xứ", value: "Đông Nam Bộ (TP. Hồ Chí Minh, Đồng Nai, Tây Ninh)" },
            { key: "route", label: "🚢 Tuyến / Cảng xuất khẩu", value: "Thông quan tại cụm cảng nước sâu Cái Mép – Thị Vải (TP. HCM)" },
            { key: "note", label: "📋 Ghi chú Địa lý – Kinh tế", value: "Đầu tàu kinh tế đứng đầu về GRDP, thu hút FDI và cây Cao su" }
        ],
        isValid: true,
        errorFieldIndex: null,
        explanation: "Vận đơn hoàn toàn chính xác: Đông Nam Bộ (TP. Hồ Chí Minh, Đồng Nai, Tây Ninh) dẫn đầu cả nước về GRDP, vốn FDI, cây cao su và sở hữu cụm cảng nước sâu Cái Mép – Thị Vải."
    }
];
