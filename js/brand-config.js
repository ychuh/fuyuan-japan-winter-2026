export const BRAND_CONFIG = {
  agencyName: '富元旅行社',
  brandName: '富元旅遊',
  brandEn: 'FUYUAN TRAVEL',
  since: '1998',
  tagline: '深耕二十八載・為您策劃有溫度的專屬旅程',
  tripCode: 'FY-2026-JPW17',
  templateBadge: '富元專屬客製行程',
  logoSrc: './icons/fuyuan-logo.svg',
  iconSrc: './icons/icon.svg',
  theme: {
    primary: '#163A59',       // 富元深海藍
    accentSky: '#49A6DE',     // 經典天藍（承襲 1998 Logo）
    gold: '#C5A059',          // 香檳金（Since 1998 印記）
    paper: '#FAF8F4',         // 暖象牙紙色
    ink: '#1A2430'
  },
  consultant: {
    title: '富元專屬旅遊規劃師',
    name: '富元行程策劃團隊',
    phone: '待填入聯絡電話',
    lineId: '待填入官方 LINE',
    email: 'service@fuyuantravel.example',
    hours: '週一至週五 09:00–18:00｜旅途中緊急支援',
    note: '本行程手冊由富元旅行社專屬客製，支援手機離線瀏覽與 Google Maps 清單即時同步。'
  },
  gmapsCatalog: {
    heading: '富元日本縣市攻略地圖庫',
    subheading: '依日本縣市整理「經典必去」與「富元私房」據點，開放唯讀攻略清單讓旅客自由收藏；需要依天數與偏好量身規劃，再升級專屬客製清單。',
    customCta: {
      badge: '專屬客製服務',
      title: '想把下一趟旅程變成專屬即時清單？',
      desc: '公開縣市攻略為唯讀版本，方便您逐步蒐集富元 28 年嚴選據點；如需依航班、自駕／鐵道動線與個人偏好打造專屬行程與即時更新清單，歡迎聯繫富元旅遊規劃師。'
    },
    lists: [
      {
        id: 'current-trip',
        prefecture: '本趟專屬客製',
        title: '20261207_Japan_Winter_Trip｜名古屋・富士山・北海道',
        tags: ['專屬客製', 'My Maps 即時同步'],
        access: '本趟專屬地圖',
        summary: '依本次 12/7–12/23 動線建立於 Google 我的地圖（分區圖層），整合 17 天主行程、住宿與最新 IG 私房備選據點。',
        url: 'https://www.google.com/maps/d/viewer?mid=1wgTf_b6xifPFz2_o8vpu5dRLdVTpwsU',
        isCurrent: true
      },
      {
        id: 'aichi-gifu',
        prefecture: '愛知・岐阜縣',
        title: '名古屋・高山・白川鄉精華攻略',
        tags: ['經典必去', '富元私房'],
        access: '唯讀公開攻略',
        summary: '涵蓋名古屋城、鰻魚三吃名店、合掌村觀景台、飛驒高山老街與冬季順遊秘境。',
        url: ''
      },
      {
        id: 'shizuoka-yamanashi',
        prefecture: '靜岡・山梨縣',
        title: '富士山・富士宮・河口湖全攻略',
        tags: ['經典必去', '富元私房'],
        access: '唯讀公開攻略',
        summary: '收錄夢之大橋、富士宮淺間大社、白絲瀑布、朝霧高原、精進湖、西湖根場與逆富士名點。',
        url: ''
      },
      {
        id: 'tohoku',
        prefecture: '東北地區',
        title: '宮城仙台・山形銀山・青森弘前攻略',
        tags: ['經典必去', '富元私房'],
        access: '唯讀公開攻略',
        summary: '精選藏王狐狸村、銀山溫泉、鹽釜海鮮市場、炭火牛舌老店與青森港灣散步路線。',
        url: ''
      },
      {
        id: 'hokkaido',
        prefecture: '北海道',
        title: '函館・洞爺湖・札幌・美瑛・小樽攻略',
        tags: ['經典必去', '富元私房'],
        access: '唯讀公開攻略',
        summary: '集結函館百萬夜景、洞爺湖溫泉、美瑛白金青池冬日點燈、小樽運河與札幌湯咖哩。',
        url: ''
      },
      {
        id: 'all-japan',
        prefecture: '全日本精選',
        title: '富元 28 年全日本特色口袋名單',
        tags: ['跨區精華', '定期更新'],
        access: '唯讀公開攻略',
        summary: '持續更新日本各縣市季節限定絕景與在地美食，一次追蹤即可逐步累積完整旅遊地圖。',
        url: ''
      }
    ]
  },
  footerLegal: '富元旅行社股份有限公司・Since 1998・專屬行程樣板'
};
