// Curated trip data migrated from Japan_Winter_Trip_2026 (2026/12/7–12/23).
// Neutral copy only: all costs are per traveler (TWD). Reference date: 2026/12/5.

const bookingUrl = (slug, inDay, outDay) =>
  `https://www.booking.com/hotel/jp/${slug}.html?checkin=2026-12-${inDay}&checkout=2026-12-${outDay}&selected_currency=TWD`;

const gmapsSearch = (query) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const gmapsDir = (lat, lng) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

const fmtTwd = (amount) => new Intl.NumberFormat('zh-TW').format(Math.round(amount));

export const TRIP_META = {
  title: '2026 日本冬季行程',
  shortTitle: '日本冬旅',
  subtitle: '富士山、東北雪鄉與北海道',
  dateRange: '2026/12/7–12/23',
  duration: '17 天 16 晚',
  routeSummary: '名古屋進・新千歲出',
  tagline: '三段旅程，一路向北：中部自駕（暫排）・東北新幹線・北海道 JR',
  gmapsListUrl: 'https://www.google.com/maps/placelists/list/ZUUgQ5KNEnp5emVGWnfCRw',
  referenceDate: '2026/12/5',
  yenRate: 0.2072,
  yenRateNote: '臺銀 12/4 收盤即期賣出 0.2072',
  segments: [
    {
      id: 'all',
      label: '全部',
      range: '12/7–23',
      summary: '17 天 16 晚，名古屋進、新千歲出。'
    },
    {
      id: 'central',
      label: '中部・關東',
      range: '12/7–11',
      summary: '白川鄉合掌村、高山老街、河口湖連住兩晚看逆富士，東京暫住一晚。'
    },
    {
      id: 'tohoku',
      label: '東北',
      range: '12/12–16',
      summary: '仙台住三晚，藏王＋銀山一日；青森住兩晚，留一天給弘前冬櫻燈。'
    },
    {
      id: 'hokkaido',
      label: '北海道',
      range: '12/17–23',
      summary: '函館聖誕花火、小樽與旭山企鵝散步、美瑛聖誕樹。'
    }
  ]
};

const PHOTO_CREDITS = {
  richmond: ['richmond.webp', 'Richmond Hotel', 'https://richmondhotel.jp/nagoya-shinkansenguchi/access/'],
  haostay: ['haostay.webp', 'HAOSTAY 官網', 'https://haostay.jp/kawaguchiko-station/'],
  yamagisi: ['yamagisi.webp', '山岸旅館', 'https://www.yamagisi.jp/'],
  onefive: ['onefive.webp', 'The OneFive', 'https://onefivehotels.co.jp/hotels/theonefivesendai'],
  cabin: ['cabin.webp', 'Premier Hotel', 'https://cabin.kenhotels.com/hakodate/'],
  bridge: ['bridge.webp', '富士市', 'https://www.city.fuji.shizuoka.jp/1005330000/miryoku/p008182.html'],
  yamanaka: ['yamanaka.webp', '山中湖觀光', 'https://lake-yamanakako.com/'],
  kanemori: ['kanemori.webp', '金森紅磚倉庫', 'https://hakodate-kanemori.com/'],
  goryokaku: ['goryokaku.webp', '五稜郭塔', 'https://www.goryokaku-tower.co.jp/'],
  hakodateview: ['hakodateview.webp', '函館山纜車', 'https://334.co.jp/'],
  odori: ['odori.webp', '札幌觀光', 'https://www.sapporo.travel/spot/facility/odori_park/'],
  clock: ['clock.webp', '札幌觀光', 'https://www.sapporo.travel/spot/facility/clock_tower/'],
  musicbox: ['musicbox.webp', '小樽音樂盒堂', 'https://www.otaru-orgel.co.jp/'],
  shirafalls: ['shirafalls.webp', '美瑛觀光', 'https://www.biei-hokkaido.jp/ja/facility/shirahige-waterfalls/'],
  bluepond: ['bluepond.webp', '美瑛觀光', 'https://www.biei-hokkaido.jp/ja/facility/shirogane-blue-pond/'],
  asahiyama: ['asahiyama.webp', '旭山動物園', 'https://www.city.asahikawa.hokkaido.jp/asahiyamazoo/news-blog/osirase/d082799.html'],
  maruya: ['maruya.webp', 'まるや本店', 'https://www.maruya-honten.com/shop/nagoya-jrmeieki/'],
  tokyoramen: ['tokyoramen.webp', '東京站一番街', 'https://www.tokyoeki-1bangai.co.jp/street/ramen/'],
  oazo: ['oazo.webp', '丸之內官方', 'https://www.marunouchi.com/building/oazo/'],
  kaku: ['kaku.webp', '牛舌料理 閣', 'https://gyutankaku.in/'],
  zunda: ['zunda.webp', 'ずんだ茶寮', 'https://zundasaryo.com/'],
  nokkedon: ['nokkedon.webp', '青森魚菜中心', 'https://nokkedon.jp/'],
  garaku: ['garaku.webp', 'GARAKU', 'https://s-garaku.com/'],
  masazushi: ['masazushi.webp', '小樽政壽司', 'https://www.masazushi.co.jp/'],
  bieifood: ['bieifood.webp', '美瑛選果', 'https://bieisenka.jp/'],
  wat: ['wat.webp', 'Wat Hotel 官網', 'https://www.wathotel.com/'],
  takayama: ['takayama.webp', '飛驒高山觀光', 'https://www.hidatakayama.or.jp/spot/detail_1101.html'],
  hirosaki: ['hirosaki.webp', '青森觀光', 'https://aomori-tourism.com/aomori-hakodate-spot/detail_8176.html'],
  oshino: ['oshino.webp', '山梨觀光', 'https://www.yamanashi-kankou.jp/kankou/spot/p1_4910.html'],
  kawaguchi: ['kawaguchi.webp', '山梨觀光', 'https://www.yamanashi-kankou.jp/kankou/spot/p1_3446.html'],
  oishi: ['oishi.webp', '日本富士山協會', 'https://www.fujisan-kyokai.jp/viewspot50/276'],
  zuihoden: ['zuihoden.webp', '宮城觀光', 'https://www.sendai-matsushima.com/contents/113/'],
  'otaru-aq': ['otaru-aq.webp', '小樽觀光協會', 'https://otaru.gr.jp/tourist/toukieigyou2025-2026'],
  shirakawa: ['shirakawa.webp', '飛驒高山觀光', 'https://www.hidatakayama.or.jp/modelCourse/detail_33.html'],
  ginzan: ['ginzan.webp', '銀山溫泉觀光', 'https://www.ginzanonsen.jp/'],
  'biei-tree': ['biei-tree.webp', '美瑛觀光', 'https://www.biei-hokkaido.jp/ja/facility/christmas-tree/'],
  'otaru-canal': ['otaru-canal.webp', '日本觀光局', 'https://www.japan.travel/en/guide/february/'],
  lawson: ['lawson.webp', '去趣 chicTrip', 'https://www.chictrip.com.tw/?action=poiInfo&poiId=96568e25-9a26-4ebc-ada7-a4a1bc354953'],
  honcho: ['honcho.webp', 'GOOD LUCK TRIP', 'https://www.gltjp.com/en/article/item/21023/'],
  almont: ['almont.webp', 'GOOD LUCK TRIP', 'https://www.gltjp.com/en/directory/item/16269/'],
  jalao: ['jalao.webp', '樂天旅遊', 'https://travel.rakuten.co.jp/HOTEL/1482/gallery.html'],
  mystays: ['mystays.webp', '雄獅旅遊', 'https://vacation.liontravel.com/hotelinfo?HotelNo=JPAOJ035'],
  miyagawa: ['miyagawa.webp', 'NEWT／PIXTA', 'https://newt.net/jpn/mag-39353739315'],
  nebuta: ['nebuta.webp', '青森觀光', 'https://aomori-tourism.com/en/spot/detail_3698.html'],
  letao: ['letao.webp', 'NAVITIME Travel', 'https://travel.navitime.com/ja/area/jp/spot/02301-1503026/'],
  kotte: ['kotte.webp', '樂天 Gurunavi', 'https://r.gnavi.co.jp/csjktb120000/menu1/'],
  taisho: ['taisho.webp', 'ことりっぷ', 'https://co-trip.jp/post/700259'],
  mskanda: ['mskanda.webp', 'Tripadvisor', 'https://www.tripadvisor.com/Hotel_Review-g1066443-d1091731-Reviews-Hotel_Mystays_Kanda-Chiyoda_Tokyo_Tokyo_Prefecture_Kanto.html'],
  court: ['court.webp', 'Tour List', 'https://www.tour-list.com/TL/?hc=AKJ24'],
  fujitoki: ['fujitoki.webp', '山梨官方觀光', 'https://www.yamanashi-kankou.jp/special/ichioshiyado/granvillatoki.html'],
  mercure: ['mercure.webp', 'Accor 官網', 'https://all.accor.com/hotel/B9G5/index.en.shtml'],
  koku: ['koku.webp', 'Booking.com', 'https://www.booking.com/hotel/jp/hakodate-kokusai.html'],
  grand: ['grand.webp', '日本飯店協會', 'https://www.j-hotel.or.jp/hotel/8/']
};

const photoFor = (key) => {
  const entry = PHOTO_CREDITS[key];
  if (!entry) return null;
  return {
    src: `./assets/place-photos/${entry[0]}`,
    credit: entry[1],
    sourceUrl: entry[2]
  };
};

export const HOTEL_GROUPS = [
  {
    id: 'taka',
    area: '高山',
    days: [8],
    dayDates: ['12/8'],
    dateLabel: '12/08',
    stayDates: '12/8 入住・12/9 退房',
    nights: 1,
    defaultOptionId: 'main',
    options: [
      {
        id: 'main',
        placeId: 'th',
        name: '高山 Wat Hotel & Spa',
        totalTwd: 1133,
        perNightTwd: 1133,
        note: '經濟房、不含早餐，退改有條件。飯店有大浴場。',
        bookingUrl: bookingUrl('what-spa-hida-takayama', '08', '09')
      },
      {
        id: 'other',
        placeId: 'th-alt',
        name: '飛驒高山美居 Mercure',
        totalTwd: 2316,
        perNightTwd: 2316,
        note: '高級客房、不含早餐；可免費取消至日本時間 12/6 23:59。高山站約 4 分鐘，頂樓有露天溫泉。',
        bookingUrl: bookingUrl('mercure-hida-takayama', '08', '09')
      }
    ]
  },
  {
    id: 'river',
    area: '河口湖',
    days: [9, 10],
    dayDates: ['12/9', '12/10'],
    dateLabel: '12/09–10',
    stayDates: '12/9 入住・12/11 退房',
    nights: 2,
    defaultOptionId: 'main',
    options: [
      {
        id: 'main',
        placeId: 'fh',
        name: 'HaoStay 河口湖站前',
        totalTwd: 3911.5,
        perNightTwd: 1955.75,
        note: '不含早餐；可免費取消至日本時間 12/5 23:59。若自駕再確認停車。',
        bookingUrl: bookingUrl('haostayhe-kou-hu-yi-qian', '09', '11')
      },
      {
        id: 'other',
        placeId: 'fh-alt',
        name: '山岸旅館 Yamagisi Ryokan',
        totalTwd: 4179,
        perNightTwd: 2089.5,
        note: '日式客房、不含早餐；可免費取消至日本時間 12/5 23:59。含早餐方案另約 NT$5,003／人。',
        bookingUrl: bookingUrl('yamagisi-ryokan', '09', '11')
      },
      {
        id: 'villa',
        placeId: 'fh-villa',
        name: 'Fuji Gran Villa - TOKI -',
        totalTwd: 5402,
        perNightTwd: 2701,
        note: '富士吉田、近富士急樂園。Rooftop Villa Type B，不含早餐，退改有條件。',
        bookingUrl: bookingUrl('fu-shi-guranvuiratoki', '09', '11')
      }
    ]
  },
  {
    id: 'sendai',
    area: '仙台',
    days: [12, 13, 14],
    dayDates: ['12/12', '12/13', '12/14'],
    dateLabel: '12/12–14',
    stayDates: '12/12 入住・12/15 退房',
    nights: 3,
    defaultOptionId: 'main',
    options: [
      {
        id: 'main',
        placeId: 'sh',
        name: 'Almont Hotel Sendai',
        totalTwd: 6127,
        perNightTwd: 2042.33,
        note: '禁菸、不含早餐；可免費取消至日本時間 12/6 23:59。近仙台站西口。',
        bookingUrl: bookingUrl('almont-sendai', '12', '15')
      },
      {
        id: 'other',
        placeId: 'sh-alt',
        name: 'The OneFive Sendai',
        totalTwd: 3915.5,
        perNightTwd: 1305.17,
        note: '禁菸、不含早餐；可免費取消至日本時間 12/10 23:59。近仙台站東口。',
        bookingUrl: bookingUrl('zawanhuaibuxian-tai', '12', '15')
      }
    ]
  },
  {
    id: 'aomori',
    area: '青森',
    days: [15, 16],
    dayDates: ['12/15', '12/16'],
    dateLabel: '12/15–16',
    stayDates: '12/15 入住・12/17 退房',
    nights: 2,
    defaultOptionId: 'main',
    options: [
      {
        id: 'main',
        placeId: 'ah',
        name: 'Hotel JAL City Aomori',
        totalTwd: 3465.5,
        perNightTwd: 1732.75,
        note: 'Booking 未查到連住報價。以下為分開訂的價格：12/15 不含早餐，12/16 含早餐；可能須換房。',
        bookingUrl: bookingUrl('jal-city-aomori', '15', '17'),
        splitNights: [
          { day: 15, date: '12/15', priceTwd: 1528.5, bookingUrl: bookingUrl('jal-city-aomori', '15', '16') },
          { day: 16, date: '12/16', priceTwd: 1937, bookingUrl: bookingUrl('jal-city-aomori', '16', '17') }
        ]
      },
      {
        id: 'other',
        placeId: 'ah-alt',
        name: 'MYSTAYS 青森站前',
        totalTwd: 2032,
        perNightTwd: 1016,
        note: '同房連住方案、禁菸、不含早餐；可免費取消至日本時間 12/13 23:59。',
        bookingUrl: bookingUrl('hyper-hotels-passage', '15', '17')
      }
    ]
  },
  {
    id: 'hakodate',
    area: '函館',
    days: [17, 18],
    dayDates: ['12/17', '12/18'],
    dateLabel: '12/17–18',
    stayDates: '12/17 入住・12/19 退房',
    nights: 2,
    defaultOptionId: 'main',
    options: [
      {
        id: 'main',
        placeId: 'hah',
        name: 'Premier Hotel - CABIN PRESIDENT - Hakodate',
        totalTwd: 4599,
        perNightTwd: 2299.5,
        note: '尊爵房、不含早餐；可免費取消至日本時間 12/13 23:59。',
        bookingUrl: bookingUrl('loisir-hakodate', '17', '19')
      },
      {
        id: 'other',
        placeId: 'hah-alt',
        name: '函館國際酒店 Hakodate Kokusai',
        totalTwd: 4819.5,
        perNightTwd: 2409.75,
        note: '標準 B 客房、不含早餐；可免費取消至日本時間 12/15 23:59。頂樓有港景溫泉。',
        bookingUrl: bookingUrl('hakodate-kokusai', '17', '19')
      }
    ]
  },
  {
    id: 'sapporoLast',
    area: '札幌末晚',
    days: [22],
    dayDates: ['12/22'],
    dateLabel: '12/22',
    stayDates: '12/22 入住・12/23 退房',
    nights: 1,
    defaultOptionId: 'main',
    options: [
      {
        id: 'main',
        placeId: 'sph',
        name: 'MYSTAYS 札幌中島公園別館',
        totalTwd: 1134.5,
        perNightTwd: 1134.5,
        note: '禁菸、不含早餐；可免費取消至日本時間 12/20 23:59。',
        bookingUrl: bookingUrl('kaiko-sapporo-nakajima-koen', '22', '23')
      },
      {
        id: 'other',
        placeId: 'sph-alt',
        name: '札幌格蘭大酒店 Sapporo Grand',
        totalTwd: 2835,
        perNightTwd: 2835,
        note: '到店安排房型、不含早餐；可免費取消至日本時間 12/18 23:59。通地下步行道，JR 札幌站步行約 10 分鐘。',
        bookingUrl: bookingUrl('sapporo-grand', '22', '23')
      }
    ]
  }
];

export const BIEI_VARIANTS = {
  basic: {
    id: 'basic',
    shortLabel: 'A｜原案：聖誕樹後回旭川',
    title: 'A｜聖誕樹拍完就回旭川',
    addJpy: 0,
    addTwd: 0,
    description: '13:20–14:20 搭美瑛站旁的聖誕樹專車，每人 ¥2,000 起。回美瑛站後搭 JR 回旭川，不用等夜間末班。',
    links: [
      { label: '美瑛官方專車', url: 'https://www.biei-hokkaido.jp/en/202627ws' }
    ]
  },
  extended: {
    id: 'extended',
    shortLabel: 'B｜冬景加碼：瀑布＋青池',
    title: 'B｜白天拍樹，傍晚看青池',
    addJpy: 1810,
    addTwd: 375,
    description: '13:20 聖誕樹專車 → 15:34 美瑛往白金溫泉 → 16:32 白鬚瀑布轉往青池 → 18:05 青池末班回美瑛。每人約多 ¥1,800（約 NT$375）；出發前以站牌與當日運行為準。',
    links: [
      { label: '道北巴士 39／42 路', url: 'https://www.dohokubus.com/rosen_bus.html' },
      { label: '青池點燈', url: 'https://www.town.biei.hokkaido.jp/culture/event/illuminate.html' }
    ]
  }
};

export const BUDGET_BASE = {
  yenRate: 0.2072,
  bieiExtendedAddTwd: 375,
  flights: {
    outbound: {
      date: '12/7',
      airline: '華航 CI154',
      route: '台灣 → 名古屋中部國際機場',
      twd: 8775
    },
    inbound: {
      date: '12/23',
      airline: '星宇航空',
      route: '新千歲機場 → 台灣',
      jpy: 63000,
      twd: 13054
    },
    totalTwd: 21829
  },
  fixedHotels: [
    {
      id: 'nagoya',
      placeId: 'nh',
      area: '名古屋',
      days: [7],
      dayDates: ['12/7'],
      dateLabel: '12/07',
      stayDates: '12/7 入住・12/8 退房',
      nights: 1,
      name: 'Richmond 名古屋新幹線口',
      totalTwd: 1349,
      perNightTwd: 1349,
      note: '不含早餐；可免費取消至日本時間 12/5 23:59。',
      bookingUrl: bookingUrl('richmond-nagoya-shinkansenguchi', '07', '08')
    },
    {
      id: 'tokyo',
      placeId: 'tht',
      area: '東京',
      days: [11],
      dayDates: ['12/11'],
      dateLabel: '12/11',
      stayDates: '12/11 入住・12/12 退房',
      nights: 1,
      name: 'MYSTAYS 神田',
      totalTwd: 2334.5,
      perNightTwd: 2334.5,
      note: '禁菸、不含早餐；可免費取消至日本時間 12/9 23:59。',
      bookingUrl: bookingUrl('flexstay-kanda-inn', '11', '12')
    },
    {
      id: 'sapporoBase',
      placeId: 'sph',
      area: '札幌',
      days: [19, 20],
      dayDates: ['12/19', '12/20'],
      dateLabel: '12/19–20',
      stayDates: '12/19 入住・12/21 退房',
      nights: 2,
      name: 'MYSTAYS 札幌中島公園別館',
      totalTwd: 3425.5,
      perNightTwd: 1712.75,
      note: '禁菸、不含早餐；可免費取消至日本時間 12/17 23:59。跨夜寄物需另問。',
      bookingUrl: bookingUrl('kaiko-sapporo-nakajima-koen', '19', '21')
    },
    {
      id: 'asahikawa',
      placeId: 'ash',
      area: '旭川',
      days: [21],
      dayDates: ['12/21'],
      dateLabel: '12/21',
      stayDates: '12/21 入住・12/22 退房',
      nights: 1,
      name: 'Court Hotel 旭川',
      totalTwd: 909.5,
      perNightTwd: 909.5,
      note: '全館禁菸、不含早餐；可免費取消至日本時間 12/19 23:59。',
      bookingUrl: bookingUrl('court-asahikawa', '21', '22')
    }
  ]
};

const makePlace = ({
  id,
  name,
  category,
  region,
  regionId,
  dayDates,
  lat,
  lng,
  summary,
  tips = '',
  photoKey = null,
  query,
  bookingUrl: bUrl = null,
  stayGroupId = null,
  stayOptionId = null,
  isAlternateStay = false,
  isBieiAlt = false
}) => ({
  id,
  name,
  category,
  region,
  regionId,
  dayDates,
  lat,
  lng,
  summary,
  tips,
  photo: photoKey ? photoFor(photoKey) : null,
  bookingUrl: bUrl,
  gmapsUrl: gmapsSearch(query || name),
  dirUrl: gmapsDir(lat, lng),
  stayGroupId,
  stayOptionId,
  isAlternateStay,
  isBieiAlt
});

// 86 curated places (16 stays + 34 sights + 36 food/cafe)
export const PLACES = [
  // === STAYS (16) ===
  makePlace({
    id: 'nh', name: 'Richmond 名古屋新幹線口', category: 'stay', region: '名古屋', regionId: 'nag',
    dayDates: ['12/7'], lat: 35.174395, lng: 136.879025,
    summary: '在名古屋站西側，隔天一早取車順路。',
    tips: '不含早餐；可免費取消至日本時間 12/5 23:59。',
    photoKey: 'richmond', query: 'Richmond Hotel Nagoya Shinkansen-guchi',
    bookingUrl: bookingUrl('richmond-nagoya-shinkansenguchi', '07', '08')
  }),
  makePlace({
    id: 'th', name: '高山 Wat Hotel & Spa', category: 'stay', region: '高山', regionId: 'taka',
    dayDates: ['12/8'], lat: 36.13723, lng: 137.252921,
    summary: '高山車站附近的住宿，有大浴場，逛完老街可以回去泡湯。',
    tips: '經濟房、不含早餐，退改有條件。',
    photoKey: 'wat', query: 'Wat Hotel & Spa Hida Takayama',
    bookingUrl: bookingUrl('what-spa-hida-takayama', '08', '09'),
    stayGroupId: 'taka', stayOptionId: 'main', isAlternateStay: false
  }),
  makePlace({
    id: 'th-alt', name: '飛驒高山美居 Mercure', category: 'stay', region: '高山', regionId: 'taka',
    dayDates: ['12/8'], lat: 36.139291, lng: 137.252065,
    summary: 'JR 高山站步行約 4 分鐘，頂樓有露天溫泉。',
    tips: '高級客房、不含早餐；可免費取消至日本時間 12/6 23:59。',
    photoKey: 'mercure', query: 'Mercure Hida Takayama',
    bookingUrl: bookingUrl('mercure-hida-takayama', '08', '09'),
    stayGroupId: 'taka', stayOptionId: 'other', isAlternateStay: true
  }),
  makePlace({
    id: 'fh', name: 'HaoStay 河口湖站前', category: 'stay', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/9', '12/10'], lat: 35.498313, lng: 138.76475,
    summary: '河口湖連住兩晚的候選，站前住宿方便轉車。',
    tips: '不含早餐；若自駕再確認停車。',
    photoKey: 'haostay', query: 'HAOSTAY Kawaguchiko Station',
    bookingUrl: bookingUrl('haostayhe-kou-hu-yi-qian', '09', '11'),
    stayGroupId: 'river', stayOptionId: 'main', isAlternateStay: false
  }),
  makePlace({
    id: 'fh-alt', name: '山岸旅館 Yamagisi Ryokan', category: 'stay', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/9', '12/10'], lat: 35.503256, lng: 138.769009,
    summary: '河口湖湖邊的日式旅館，有大浴場；客房景觀以房型為準。',
    tips: '日式客房、不含早餐；含早餐方案另約 NT$5,003／人。',
    photoKey: 'yamagisi', query: 'Yamagisi Ryokan',
    bookingUrl: bookingUrl('yamagisi-ryokan', '09', '11'),
    stayGroupId: 'river', stayOptionId: 'other', isAlternateStay: true
  }),
  makePlace({
    id: 'fh-villa', name: 'Fuji Gran Villa - TOKI -', category: 'stay', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/9', '12/10'], lat: 35.488448, lng: 138.779245,
    summary: '在富士吉田、靠近富士急樂園。整棟住宿有露台房型；無車可查飯店接駁。',
    tips: 'Rooftop Villa Type B，不含早餐，退改有條件。',
    photoKey: 'fujitoki', query: 'Fuji Gran Villa - TOKI - Fujiyoshida',
    bookingUrl: bookingUrl('fu-shi-guranvuiratoki', '09', '11'),
    stayGroupId: 'river', stayOptionId: 'villa', isAlternateStay: true
  }),
  makePlace({
    id: 'tht', name: 'MYSTAYS 神田', category: 'stay', region: '東京', regionId: 'tok',
    dayDates: ['12/11'], lat: 35.691445, lng: 139.775111,
    summary: '東京暫住一晚，離 JR 神田站南口步行約 8 分鐘，隔天去東京站搭新幹線只要一站。',
    tips: '禁菸、不含早餐；可免費取消至日本時間 12/9 23:59。',
    photoKey: 'mskanda', query: 'HOTEL MYSTAYS Kanda Tokyo',
    bookingUrl: bookingUrl('flexstay-kanda-inn', '11', '12')
  }),
  makePlace({
    id: 'sh', name: 'Almont Hotel Sendai', category: 'stay', region: '仙台', regionId: 'sen',
    dayDates: ['12/12', '12/13', '12/14'], lat: 38.259036, lng: 140.876593,
    summary: '靠仙台站西側，三晚連住，藏王銀山一日遊可把行李留在飯店。',
    tips: '禁菸、不含早餐；可免費取消至日本時間 12/6 23:59。',
    photoKey: 'almont', query: 'Almont Hotel Sendai',
    bookingUrl: bookingUrl('almont-sendai', '12', '15'),
    stayGroupId: 'sendai', stayOptionId: 'main', isAlternateStay: false
  }),
  makePlace({
    id: 'sh-alt', name: 'The OneFive Sendai', category: 'stay', region: '仙台', regionId: 'sen',
    dayDates: ['12/12', '12/13', '12/14'], lat: 38.257617, lng: 140.88642,
    summary: '仙台站東側的備選，離觀光巴士集合側較近。',
    tips: '禁菸、不含早餐；可免費取消至日本時間 12/10 23:59。',
    photoKey: 'onefive', query: 'The OneFive Sendai',
    bookingUrl: bookingUrl('zawanhuaibuxian-tai', '12', '15'),
    stayGroupId: 'sendai', stayOptionId: 'other', isAlternateStay: true
  }),
  makePlace({
    id: 'ah', name: 'Hotel JAL City Aomori', category: 'stay', region: '青森', regionId: 'ao',
    dayDates: ['12/15', '12/16'], lat: 40.827575, lng: 140.740512,
    summary: '青森港與站前之間，適合放好行李後步行逛睡魔之家。',
    tips: 'Booking 未查到連住報價，拆夜預訂可能須換房。',
    photoKey: 'jalao', query: 'Hotel JAL City Aomori',
    bookingUrl: bookingUrl('jal-city-aomori', '15', '17'),
    stayGroupId: 'aomori', stayOptionId: 'main', isAlternateStay: false
  }),
  makePlace({
    id: 'ah-alt', name: 'MYSTAYS 青森站前', category: 'stay', region: '青森', regionId: 'ao',
    dayDates: ['12/15', '12/16'], lat: 40.826933, lng: 140.737437,
    summary: '靠青森站的連住備選，隔天搭 JR 去弘前方便。',
    tips: '同房連住方案、禁菸、不含早餐；可免費取消至日本時間 12/13 23:59。',
    photoKey: 'mystays', query: 'HOTEL MYSTAYS Aomori Station',
    bookingUrl: bookingUrl('hyper-hotels-passage', '15', '17'),
    stayGroupId: 'aomori', stayOptionId: 'other', isAlternateStay: true
  }),
  makePlace({
    id: 'hah', name: 'Premier Hotel - CABIN PRESIDENT - Hakodate', category: 'stay', region: '函館', regionId: 'hak',
    dayDates: ['12/17', '12/18'], lat: 41.772834, lng: 140.726662,
    summary: '在函館站和朝市旁，早上吃海鮮、隔天搭車都順路。',
    tips: '尊爵房、不含早餐；可免費取消至日本時間 12/13 23:59。',
    photoKey: 'cabin', query: 'Premier Hotel CABIN PRESIDENT Hakodate',
    bookingUrl: bookingUrl('loisir-hakodate', '17', '19'),
    stayGroupId: 'hakodate', stayOptionId: 'main', isAlternateStay: false
  }),
  makePlace({
    id: 'hah-alt', name: '函館國際酒店 Hakodate Kokusai', category: 'stay', region: '函館', regionId: 'hak',
    dayDates: ['12/17', '12/18'], lat: 41.76965, lng: 140.72234,
    summary: '靠函館港，頂樓有天然溫泉大浴場；JR 函館站步行約 8 分鐘。',
    tips: '標準 B 客房、不含早餐；可免費取消至日本時間 12/15 23:59。',
    photoKey: 'koku', query: 'Hakodate Kokusai Hotel',
    bookingUrl: bookingUrl('hakodate-kokusai', '17', '19'),
    stayGroupId: 'hakodate', stayOptionId: 'other', isAlternateStay: true
  }),
  makePlace({
    id: 'sph', name: 'MYSTAYS 札幌中島公園別館', category: 'stay', region: '札幌', regionId: 'sap',
    dayDates: ['12/19', '12/20', '12/22'], lat: 43.045987, lng: 141.357346,
    summary: '中島公園站步行約 7 分鐘；去旭川前可問飯店能否跨一晚寄放行李。',
    tips: '禁菸、不含早餐；跨夜寄物需事先確認。',
    photoKey: null, query: 'Hotel Mystays Sapporo Nakajima Park Annex',
    bookingUrl: bookingUrl('kaiko-sapporo-nakajima-koen', '19', '21'),
    stayGroupId: 'sapporoLast', stayOptionId: 'main', isAlternateStay: false
  }),
  makePlace({
    id: 'sph-alt', name: '札幌格蘭大酒店 Sapporo Grand', category: 'stay', region: '札幌', regionId: 'sap',
    dayDates: ['12/22'], lat: 43.06246, lng: 141.34999,
    summary: '末晚升級選項。可走地下步行道到 JR 札幌站，步行約 10 分鐘。',
    tips: '到店安排房型、不含早餐；可免費取消至日本時間 12/18 23:59。',
    photoKey: 'grand', query: 'Sapporo Grand Hotel',
    bookingUrl: bookingUrl('sapporo-grand', '22', '23'),
    stayGroupId: 'sapporoLast', stayOptionId: 'other', isAlternateStay: true
  }),
  makePlace({
    id: 'ash', name: 'Court Hotel 旭川', category: 'stay', region: '旭川', regionId: 'asa',
    dayDates: ['12/21'], lat: 43.764669, lng: 142.360601,
    summary: '走到旭川站約 2 分鐘。先寄行李，再輕裝去美瑛或動物園。',
    tips: '全館禁菸、不含早餐；可免費取消至日本時間 12/19 23:59。',
    photoKey: 'court', query: 'Court Hotel Asahikawa',
    bookingUrl: bookingUrl('court-asahikawa', '21', '22')
  }),

  // === SIGHTS (34) ===
  makePlace({
    id: 'nc', name: '名古屋城', category: 'sight', region: '名古屋', regionId: 'nag',
    dayDates: ['12/7'], lat: 35.185, lng: 136.899,
    summary: '名古屋第一天的備選，抵達後有日光再去。',
    photoKey: null, query: 'Nagoya Castle'
  }),
  makePlace({
    id: 'sg', name: '白川鄉合掌村', category: 'sight', region: '白川鄉', regionId: 'shi',
    dayDates: ['12/8'], lat: 36.259, lng: 136.903,
    summary: '標誌性的合掌造聚落，先逛荻町，路況允許再上展望台。',
    photoKey: 'shirakawa', query: 'Shirakawa-go Ogimachi'
  }),
  makePlace({
    id: 'to', name: '高山老街', category: 'sight', region: '高山', regionId: 'taka',
    dayDates: ['12/8'], lat: 36.141, lng: 137.259,
    summary: '三町老街的木造町屋、酒藏和飛驒牛小吃，適合下車後慢逛。',
    photoKey: 'takayama', query: 'Sanmachi Suji Takayama'
  }),
  makePlace({
    id: 'tm', name: '宮川朝市', category: 'sight', region: '高山', regionId: 'taka',
    dayDates: ['12/9'], lat: 36.146, lng: 137.26,
    summary: '宮川河畔的早市，適合出發前買點心。',
    photoKey: 'miyagawa', query: 'Miyagawa Morning Market Takayama'
  }),
  makePlace({
    id: 'fdb', name: '富士山夢之大橋', category: 'sight', region: '富士市', regionId: 'fuji',
    dayDates: ['12/9'], lat: 35.155, lng: 138.675,
    summary: '天氣好時能在階梯方向拍到富士山。依現場指示拍攝，不在車道停留。',
    photoKey: 'bridge', query: 'Fujisan Yumeno Ohashi'
  }),
  makePlace({
    id: 'yn', name: '山中湖', category: 'sight', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/9'], lat: 35.421, lng: 138.889,
    summary: '可從平野湖畔取景看富士山。湖邊風大，傍晚預留回程時間。',
    photoKey: 'yamanaka', query: 'Yamanakako Hirano Beach'
  }),
  makePlace({
    id: 'os', name: '忍野八海', category: 'sight', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/9', '12/10'], lat: 35.46, lng: 138.833,
    summary: '富士山湧泉形成的池群；山中湖之後若天色仍早再去。',
    photoKey: 'oshino', query: 'Oshino Hakkai'
  }),
  makePlace({
    id: 'up', name: '產屋ヶ崎', category: 'sight', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/10', '12/11'], lat: 35.516, lng: 138.765,
    summary: '清晨風小、水面平靜時，才有機會拍到逆富士。',
    photoKey: 'kawaguchi', query: 'Ubuyagasaki Lake Kawaguchiko'
  }),
  makePlace({
    id: 'oi', name: '大石公園', category: 'sight', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/10'], lat: 35.523, lng: 138.745,
    summary: '河口湖北岸步道，可以同框拍湖面和富士山。',
    photoKey: 'oishi', query: 'Oishi Park'
  }),
  makePlace({
    id: 'ff', name: '富士吉田本町通', category: 'sight', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/10'], lat: 35.494, lng: 138.801,
    summary: '富士山在商店街盡頭的經典構圖，請在人行道上拍。',
    photoKey: 'honcho', query: 'Honcho Street Fujiyoshida'
  }),
  makePlace({
    id: 'law', name: 'LAWSON 河口湖站前', category: 'sight', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/10'], lat: 35.498, lng: 138.766,
    summary: '河口湖站附近的便利商店取景點。遵守現場管制，不阻礙交通。',
    photoKey: 'lawson', query: 'Lawson Kawaguchiko Station'
  }),
  makePlace({
    id: 'mar', name: '丸之內仲通／行幸通', category: 'sight', region: '東京', regionId: 'tok',
    dayDates: ['12/11'], lat: 35.681, lng: 139.763,
    summary: '東京站西側的冬夜散步路線。銀杏看現場，晚上可看街區燈飾。',
    photoKey: null, query: 'Marunouchi Naka Dori Tokyo'
  }),
  makePlace({
    id: 'sd', name: '定禪寺通', category: 'sight', region: '仙台', regionId: 'sen',
    dayDates: ['12/12'], lat: 38.266, lng: 140.869,
    summary: '冬季傍晚走定禪寺通看「光之盛典」燈海，飯後再過去也方便。',
    photoKey: null, query: 'Jozenji-dori Sendai'
  }),
  makePlace({
    id: 'zh', name: '瑞鳳殿', category: 'sight', region: '仙台', regionId: 'sen',
    dayDates: ['12/13'], lat: 38.252, lng: 140.865,
    summary: '伊達政宗的靈廟，華麗色彩和林間石階是看點。',
    photoKey: 'zuihoden', query: 'Zuihoden Sendai'
  }),
  makePlace({
    id: 'ac', name: '仙台城跡', category: 'sight', region: '仙台', regionId: 'sen',
    dayDates: ['12/13'], lat: 38.252, lng: 140.856,
    summary: '城跡高台可俯看仙台，天氣好再安排戶外。',
    photoKey: null, query: 'Sendai Castle Ruins'
  }),
  makePlace({
    id: 'ib', name: '一番町商店街', category: 'sight', region: '仙台', regionId: 'sen',
    dayDates: ['12/13'], lat: 38.26, lng: 140.87,
    summary: '仙台市區的商店街，適合補逛和吃點心。',
    photoKey: null, query: 'Ichibancho Sendai'
  }),
  makePlace({
    id: 'gi', name: '銀山溫泉街', category: 'sight', region: '銀山溫泉', regionId: 'gin',
    dayDates: ['12/14'], lat: 38.57, lng: 140.53,
    summary: '沿溪而建的木造旅館街，這天是參加日遊，不在此留宿。',
    tips: '停留約 90 分鐘；冬季車輛管制 12/19 才開始。',
    photoKey: 'ginzan', query: 'Ginzan Onsen'
  }),
  makePlace({
    id: 'ztop', name: '藏王纜車地藏山頂站', category: 'sight', region: '藏王', regionId: 'zao',
    dayDates: ['12/14'], lat: 38.156, lng: 140.422,
    summary: '纜車上山，天候決定是否行駛；12 月中不保證遇到成熟樹冰。',
    photoKey: null, query: 'Zao Ropeway Jizo Sancho Station'
  }),
  makePlace({
    id: 'wa', name: '睡魔之家／A-FACTORY', category: 'sight', region: '青森', regionId: 'ao',
    dayDates: ['12/15'], lat: 40.829, lng: 140.737,
    summary: '睡魔之家展示大型燈籠花車，旁邊就是青森港與 A-FACTORY。',
    photoKey: 'nebuta', query: 'Nebuta Museum WA RASSE'
  }),
  makePlace({
    id: 'hp', name: '弘前城／公園外濠', category: 'sight', region: '弘前', regionId: 'hir',
    dayDates: ['12/16'], lat: 40.605, lng: 140.465,
    summary: '白天看城下町，日落後看外濠樹枝上的積雪被燈光照亮。',
    tips: '冬櫻是燈照枝上積雪，不是真花；沒積雪就逛城下町、咖啡店。',
    photoKey: 'hirosaki', query: 'Hirosaki Park Otemon Gate'
  }),
  makePlace({
    id: 'hk', name: '金森紅磚倉庫', category: 'sight', region: '函館', regionId: 'hak',
    dayDates: ['12/17'], lat: 41.767, lng: 140.719,
    summary: '港邊的紅磚倉庫，這晚安排看 18:00 聖誕花火。',
    photoKey: 'kanemori', query: 'Kanemori Red Brick Warehouse'
  }),
  makePlace({
    id: 'mo', name: '函館元町', category: 'sight', region: '函館', regionId: 'hak',
    dayDates: ['12/18'], lat: 41.763, lng: 140.708,
    summary: '坡道、教堂和港景集中的老街區，結冰時別趕路。',
    photoKey: null, query: 'Motomachi Hakodate'
  }),
  makePlace({
    id: 'go', name: '五稜郭', category: 'sight', region: '函館', regionId: 'hak',
    dayDates: ['12/18'], lat: 41.795, lng: 140.757,
    summary: '從五稜郭塔俯瞰星形城郭，積雪時輪廓格外清楚。',
    photoKey: 'goryokaku', query: 'Goryokaku Park'
  }),
  makePlace({
    id: 'hm', name: '函館山（天氣許可）', category: 'sight', region: '函館', regionId: 'hak',
    dayDates: ['12/18'], lat: 41.76, lng: 140.705,
    summary: '天氣和風勢許可再搭纜車上山看函館港夜景。',
    photoKey: 'hakodateview', query: 'Mount Hakodate Ropeway'
  }),
  makePlace({
    id: 'odori', name: '大通公園／狸小路', category: 'sight', region: '札幌', regionId: 'sap',
    dayDates: ['12/19'], lat: 43.06, lng: 141.354,
    summary: '大通公園看燈飾，狸小路可逛街和找晚餐。',
    photoKey: 'odori', query: 'Odori Park Sapporo'
  }),
  makePlace({
    id: 'sc', name: '札幌市時計台', category: 'sight', region: '札幌', regionId: 'sap',
    dayDates: ['12/19'], lat: 43.0626, lng: 141.3536,
    summary: '札幌市中心的木造時計台；北海道加碼版備選。',
    photoKey: 'clock', query: 'Sapporo Clock Tower', isBieiAlt: true
  }),
  makePlace({
    id: 'stv', name: '札幌電視塔／大通燈飾', category: 'sight', region: '札幌', regionId: 'sap',
    dayDates: ['12/19'], lat: 43.0611, lng: 141.3566,
    summary: '大通公園東端的地標；北海道加碼版備選。',
    photoKey: 'odori', query: 'Sapporo TV Tower', isBieiAlt: true
  }),
  makePlace({
    id: 'aq', name: '小樽水族館', category: 'sight', region: '小樽', regionId: 'ota',
    dayDates: ['12/20'], lat: 43.237, lng: 141.011,
    summary: '小樽的必要行程。冬季企鵝散步 11:30 優先，12:40／13:30／14:40 可備用。',
    tips: '企鵝場次仍可能因天候或動物狀況調整。',
    photoKey: 'otaru-aq', query: 'Otaru Aquarium'
  }),
  makePlace({
    id: 'oc', name: '小樽運河／堺町', category: 'sight', region: '小樽', regionId: 'ota',
    dayDates: ['12/20'], lat: 43.2, lng: 141.006,
    summary: '散步看運河和倉庫街，再逛堺町甜點。',
    photoKey: 'otaru-canal', query: 'Otaru Canal'
  }),
  makePlace({
    id: 'mb', name: '小樽音樂盒堂本館', category: 'sight', region: '小樽', regionId: 'ota',
    dayDates: ['12/20'], lat: 43.1905, lng: 141.0078,
    summary: '北海道加碼版：堺町順路逛音樂盒堂，適合留作室內景點。',
    photoKey: 'musicbox', query: 'Otaru Music Box Museum Main Building', isBieiAlt: true
  }),
  makePlace({
    id: 'bt', name: '美瑛聖誕樹', category: 'sight', region: '美瑛', regionId: 'bie',
    dayDates: ['12/21'], lat: 43.566, lng: 142.465,
    summary: '雪原裡的單棵樹，安排白天取景；從公路拍攝，不進農田。',
    tips: '搭 13:20–14:20 美瑛站出發聖誕樹專車。',
    photoKey: 'biei-tree', query: 'Christmas Tree Biei'
  }),
  makePlace({
    id: 'wf', name: '白金溫泉／白鬚瀑布', category: 'sight', region: '美瑛', regionId: 'bie',
    dayDates: ['12/21'], lat: 43.4747, lng: 142.639,
    summary: '北海道加碼版：在白金溫泉旁看瀑布，天冷步道易滑。',
    tips: '15:34 美瑛站前 → 16:00 白金溫泉。',
    photoKey: 'shirafalls', query: 'Shirahige Waterfall Biei', isBieiAlt: true
  }),
  makePlace({
    id: 'bp', name: '白金青池入口／點燈', category: 'sight', region: '美瑛', regionId: 'bie',
    dayDates: ['12/21'], lat: 43.4934, lng: 142.6139,
    summary: '北海道加碼版：傍晚看青池點燈，先記好回美瑛的 18:05 末班車。',
    tips: '16:32 白金溫泉 → 16:35 青池入口；18:05 末班回美瑛。',
    photoKey: 'bluepond', query: 'Shirogane Blue Pond Bus Stop', isBieiAlt: true
  }),
  makePlace({
    id: 'az', name: '旭山動物園', category: 'sight', region: '旭川', regionId: 'asa',
    dayDates: ['12/22'], lat: 43.768, lng: 142.48,
    summary: '旭山是這趟必去。企鵝散步取決於積雪和園方公告，等候時記得防寒。',
    tips: '旭川站前 6 號乘車處搭巴士；若開跑先抓 11:00，14:30 備用。',
    photoKey: 'asahiyama', query: 'Asahiyama Zoo'
  }),

  // === FOOD & CAFE (36) ===
  makePlace({
    id: 'meal-7-0', name: 'まるや本店 JR 名古屋站店', category: 'food', region: '名古屋', regionId: 'nag',
    dayDates: ['12/7'], lat: 35.1709, lng: 136.8811,
    summary: '鰻魚三吃。', photoKey: 'maruya', query: 'まるや本店 JR名古屋駅店'
  }),
  makePlace({
    id: 'meal-8-0', name: '手打ちそば 乃むら', category: 'food', region: '白川鄉', regionId: 'shi',
    dayDates: ['12/8'], lat: 36.257, lng: 136.906,
    summary: '白川鄉蕎麥麵。', photoKey: null, query: '白川郷 手打ちそば 乃むら'
  }),
  makePlace({
    id: 'meal-8-1', name: '飛驒 こって牛', category: 'food', region: '高山', regionId: 'taka',
    dayDates: ['12/8'], lat: 36.1417, lng: 137.2596,
    summary: '飛驒牛握壽司。', photoKey: 'kotte', query: '飛騨 こって牛 高山'
  }),
  makePlace({
    id: 'meal-8-2', name: '丸明 飛驒高山店', category: 'food', region: '高山', regionId: 'taka',
    dayDates: ['12/8'], lat: 36.1414, lng: 137.2557,
    summary: '晚餐飛驒牛。', photoKey: null, query: '丸明 飛騨高山店'
  }),
  makePlace({
    id: 'meal-9-0', name: '宮川朝市早點', category: 'food', region: '高山', regionId: 'taka',
    dayDates: ['12/9'], lat: 36.1459, lng: 137.2597,
    summary: '宮川朝市早點小吃。', photoKey: 'miyagawa', query: '飛騨高山 宮川朝市'
  }),
  makePlace({
    id: 'meal-9-1', name: '石松餃子 新東名店', category: 'food', region: '濱松', regionId: 'hama',
    dayDates: ['12/9'], lat: 34.848, lng: 137.728,
    summary: 'NEOPASA 濱松上行午餐。', photoKey: null, query: '石松餃子 新東名店 NEOPASA浜松 上り'
  }),
  makePlace({
    id: 'meal-9-2', name: 'ほうとう不動 河口湖北本店', category: 'food', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/9'], lat: 35.527, lng: 138.756,
    summary: '餺飥不動晚餐；晚到改站前餐廳。', photoKey: null, query: 'ほうとう不動 河口湖北本店'
  }),
  makePlace({
    id: 'meal-10-0', name: '吉田烏龍麵 くらよし', category: 'food', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/10'], lat: 35.501, lng: 138.753,
    summary: '河口湖午餐。', photoKey: null, query: '吉田のうどん くらよし 富士河口湖'
  }),
  makePlace({
    id: 'meal-10-1', name: 'Hana Terrace', category: 'food', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/10'], lat: 35.5232, lng: 138.7446,
    summary: '大石公園旁點心與咖啡。', photoKey: null, query: '富士大石ハナテラス'
  }),
  makePlace({
    id: 'meal-10-2', name: '山麓園', category: 'food', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/10'], lat: 35.492, lng: 138.764,
    summary: '河口湖晚餐選一（爐端燒）。', photoKey: null, query: '山麓園 富士河口湖'
  }),
  makePlace({
    id: 'meal-10-3', name: '小作 河口湖店', category: 'food', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/10'], lat: 35.496, lng: 138.758,
    summary: '河口湖晚餐選一（甲州餺飥）。', photoKey: null, query: '甲州ほうとう小作 河口湖店'
  }),
  makePlace({
    id: 'sb', name: '星巴克 河口湖店', category: 'food', region: '富士五湖', regionId: 'lakes',
    dayDates: ['12/10'], lat: 35.483, lng: 138.768,
    summary: '河口湖周邊的咖啡停靠點，有時間再排，不用為了打卡特別折返。',
    photoKey: null, query: 'Starbucks Fuji Kawaguchiko'
  }),
  makePlace({
    id: 'meal-11-0', name: '東京拉麵街', category: 'food', region: '東京', regionId: 'tok',
    dayDates: ['12/11'], lat: 35.6803, lng: 139.7679,
    summary: '東京站一番街午餐。', photoKey: 'tokyoramen', query: '東京ラーメンストリート 東京駅'
  }),
  makePlace({
    id: 'meal-11-1', name: '丸之內 OAZO', category: 'food', region: '東京', regionId: 'tok',
    dayDates: ['12/11'], lat: 35.6835, lng: 139.7666,
    summary: '晚餐候選；下雨也方便。', photoKey: 'oazo', query: '丸の内オアゾ 東京駅'
  }),
  makePlace({
    id: 'meal-12-0', name: '牛舌料理 閣 本店', category: 'food', region: '仙台', regionId: 'sen',
    dayDates: ['12/12'], lat: 38.261, lng: 140.872,
    summary: '仙台招牌牛舌、番茄沙拉。', photoKey: 'kaku', query: '牛たん料理 閣 ブランドーム本店 仙台'
  }),
  makePlace({
    id: 'meal-13-0', name: '仙令鮨 仙台站店', category: 'food', region: '仙台', regionId: 'sen',
    dayDates: ['12/13'], lat: 38.2602, lng: 140.882,
    summary: '仙台站 3 樓立食／壽司。', photoKey: null, query: '仙令鮨 仙台駅3階店'
  }),
  makePlace({
    id: 'meal-13-1', name: 'ずんだ茶寮 仙台站', category: 'food', region: '仙台', regionId: 'sen',
    dayDates: ['12/13'], lat: 38.2606, lng: 140.8827,
    summary: '毛豆奶昔與毛豆甜點。', photoKey: 'zunda', query: 'ずんだ茶寮 仙台駅 ずんだ小径'
  }),
  makePlace({
    id: 'meal-14-0', name: '銀山溫泉街午餐', category: 'food', region: '銀山溫泉', regionId: 'gin',
    dayDates: ['12/14'], lat: 38.5704, lng: 140.5308,
    summary: '團體午餐依出團安排。', photoKey: 'ginzan', query: '銀山温泉 尾花沢'
  }),
  makePlace({
    id: 'meal-14-1', name: '利久 仙台站店', category: 'food', region: '仙台', regionId: 'sen',
    dayDates: ['12/14'], lat: 38.2602, lng: 140.8832,
    summary: '回仙台晚餐（炭烤牛舌）。', photoKey: null, query: '牛たん炭焼 利久 仙台駅店'
  }),
  makePlace({
    id: 'meal-15-0', name: 'A-FACTORY', category: 'food', region: '青森', regionId: 'ao',
    dayDates: ['12/15'], lat: 40.8304, lng: 140.7355,
    summary: '蘋果派／蘋果酒與青森伴手禮。', photoKey: null, query: 'A-FACTORY 青森'
  }),
  makePlace({
    id: 'meal-15-1', name: '食事處 おさない', category: 'food', region: '青森', regionId: 'ao',
    dayDates: ['12/15'], lat: 40.8267, lng: 140.7358,
    summary: '青森站前人氣海鮮定食晚餐。', photoKey: null, query: 'お食事処 おさない 青森'
  }),
  makePlace({
    id: 'meal-16-0', name: '青森魚菜中心', category: 'food', region: '青森', regionId: 'ao',
    dayDates: ['12/16'], lat: 40.8247, lng: 140.7378,
    summary: '自配海鮮丼（のっけ丼）；週二公休，排 12/16 週三。',
    photoKey: 'nokkedon', query: '青森魚菜センター'
  }),
  makePlace({
    id: 'meal-16-1', name: '大正浪漫喫茶室', category: 'food', region: '弘前', regionId: 'hir',
    dayDates: ['12/16'], lat: 40.6071, lng: 140.4585,
    summary: '藤田記念庭園內多款弘前蘋果派。', photoKey: 'taisho', query: '藤田記念庭園 大正浪漫喫茶室 弘前'
  }),
  makePlace({
    id: 'meal-17-0', name: 'Lucky Pierrot 灣區本店', category: 'food', region: '函館', regionId: 'hak',
    dayDates: ['12/17'], lat: 41.7667, lng: 140.7178,
    summary: '函館限定中華炸雞堡。', photoKey: null, query: 'ラッキーピエロ ベイエリア本店 函館'
  }),
  makePlace({
    id: 'meal-17-1', name: '金森紅磚倉庫市集熱湯', category: 'food', region: '函館', regionId: 'hak',
    dayDates: ['12/17'], lat: 41.767, lng: 140.7188,
    summary: '聖誕市集熱湯與港邊小吃。', photoKey: 'kanemori', query: '金森赤レンガ倉庫 函館'
  }),
  makePlace({
    id: 'meal-18-0', name: 'きくよ食堂 朝市本店', category: 'food', region: '函館', regionId: 'hak',
    dayDates: ['12/18'], lat: 41.7726, lng: 140.7246,
    summary: '函館朝市三色海鮮丼。', photoKey: null, query: 'きくよ食堂 朝市本店 函館'
  }),
  makePlace({
    id: 'meal-18-1', name: '函太郎 宇賀浦本店', category: 'food', region: '函館', regionId: 'hak',
    dayDates: ['12/18'], lat: 41.765, lng: 140.744,
    summary: '函館人氣迴轉壽司。', photoKey: null, query: 'グルメ回転寿司 函太郎 宇賀浦本店'
  }),
  makePlace({
    id: 'meal-19-0', name: 'GARAKU 札幌本店', category: 'food', region: '札幌', regionId: 'sap',
    dayDates: ['12/19'], lat: 43.0573, lng: 141.3557,
    summary: '札幌人氣湯咖哩。', photoKey: 'garaku', query: 'スープカレー GARAKU 札幌 本店'
  }),
  makePlace({
    id: 'meal-20-0', name: '小樽三角市場', category: 'food', region: '小樽', regionId: 'ota',
    dayDates: ['12/20'], lat: 43.1974, lng: 140.9929,
    summary: '小樽站旁海鮮早餐。', photoKey: null, query: '小樽三角市場'
  }),
  makePlace({
    id: 'meal-20-1', name: '小樽政壽司 本店', category: 'food', region: '小樽', regionId: 'ota',
    dayDates: ['12/20'], lat: 43.1951, lng: 141.0013,
    summary: '小樽壽司屋通午餐。', photoKey: 'masazushi', query: '小樽政寿司 本店'
  }),
  makePlace({
    id: 'meal-20-2', name: 'LeTAO 本店', category: 'food', region: '小樽', regionId: 'ota',
    dayDates: ['12/20'], lat: 43.1904, lng: 141.0078,
    summary: '堺町雙層起司蛋糕。', photoKey: 'letao', query: '小樽洋菓子舗ルタオ 本店'
  }),
  makePlace({
    id: 'meal-21-0', name: '美瑛選果 小麥工房', category: 'food', region: '美瑛', regionId: 'bie',
    dayDates: ['12/21'], lat: 43.5866, lng: 142.463,
    summary: '美瑛在地麵包與農產甜點。', photoKey: 'bieifood', query: '美瑛選果 美瑛小麦工房'
  }),
  makePlace({
    id: 'meal-21-1', name: '梅光軒 旭川本店', category: 'food', region: '旭川', regionId: 'asa',
    dayDates: ['12/21'], lat: 43.7657, lng: 142.3599,
    summary: '旭川經典醬油拉麵。', photoKey: null, query: '梅光軒 旭川本店'
  }),
  makePlace({
    id: 'meal-22-0', name: '旭山動物園簡餐', category: 'food', region: '旭川', regionId: 'asa',
    dayDates: ['12/22'], lat: 43.768, lng: 142.48,
    summary: '園內食堂簡餐。', photoKey: 'asahiyama', query: '旭山動物園 食堂'
  }),
  makePlace({
    id: 'meal-22-1', name: '根室花丸 札幌 Stellar Place 店', category: 'food', region: '札幌', regionId: 'sap',
    dayDates: ['12/22'], lat: 43.0688, lng: 141.351,
    summary: '札幌站直結迴轉壽司晚餐。', photoKey: null, query: '回転寿司 根室花まる JRタワーステラプレイス店'
  }),
  makePlace({
    id: 'meal-23-0', name: '北海道拉麵道場', category: 'food', region: '新千歲機場', regionId: 'cts',
    dayDates: ['12/23'], lat: 42.775, lng: 141.692,
    summary: '新千歲機場拉麵或買便當。', photoKey: null, query: '新千歳空港 北海道ラーメン道場'
  })
];

// 17 days (2026/12/7 – 12/23)
export const DAYS = [
  {
    day: 7, date: '12/7', weekday: '一', segment: 'central', segmentLabel: '中部・關東',
    title: '名古屋',
    summary: '抵達名古屋。還有日光就逛名古屋城。',
    mealSummary: 'まるや本店 JR 名古屋站店：鰻魚三吃。',
    opsNote: '抵達後｜先到名古屋站寄箱，依抵達時間決定是否去名古屋城。',
    warning: '',
    officialLink: null,
    stayGroupId: null, fixedHotelId: 'nagoya',
    transit: {
      defaultText: '台灣（暫以桃園示意）飛中部機場，轉名鐵至名古屋；市區搭地鐵。',
      snowFallbackText: '台灣（暫以桃園示意）飛中部機場，轉名鐵至名古屋；市區搭地鐵。',
      minTwd: 275, maxTwd: 425, visitMinTwd: 0, visitMaxTwd: 125
    },
    foodCost: { minTwd: 1000, maxTwd: 1400 },
    placeIds: ['nh', 'nc', 'meal-7-0']
  },
  {
    day: 8, date: '12/8', weekday: '二', segment: 'central', segmentLabel: '中部・關東',
    title: '白川鄉・高山',
    summary: '白川鄉合掌村、展望台 → 高山老街，晚上泡湯。',
    mealSummary: '白川鄉蕎麥麵、飛驒牛握壽司；晚餐丸明古街店。',
    opsNote: '出發前｜租車須確認已裝雪胎。未確認就走大眾交通備案。',
    warning: '雪胎方案未確認',
    officialLink: { label: '雪胎租車費用', url: '#rental' },
    stayGroupId: 'taka', fixedHotelId: null,
    transit: {
      defaultText: '09:00 名古屋取雪胎車（暫排）→ 白川鄉 → 高山；門市與庫存待確認。',
      snowFallbackText: '大眾交通備案：名鐵巴士中心搭高速巴士往白川鄉，再轉濃飛巴士至高山巴士中心。',
      minTwd: 2350, maxTwd: 2800, visitMinTwd: 0, visitMaxTwd: 200
    },
    foodCost: { minTwd: 1100, maxTwd: 1600 },
    placeIds: ['sg', 'meal-8-0', 'to', 'meal-8-1', 'meal-8-2', 'th', 'th-alt']
  },
  {
    day: 9, date: '12/9', weekday: '三', segment: 'central', segmentLabel: '中部・關東',
    title: '富士市・河口湖',
    summary: '宮川朝市 → 富士夢之大橋 → 山中湖 → 河口湖。大和大銀杏和忍野八海依葉況／時間加。',
    mealSummary: '宮川朝市、濱松餃子；餺飥不動北本店，晚到改站前餐廳。',
    opsNote: '長途移動｜優先夢之大橋與河口湖；天黑前不硬塞忍野八海。',
    warning: '租車須確認已裝雪胎，才走高山到河口湖的公路路線。',
    officialLink: { label: '雪胎規定', url: 'https://www.nipponrentacar.co.jp/en/nrglobal/info/20230802.html' },
    stayGroupId: 'river', fixedHotelId: null,
    transit: {
      defaultText: '自駕：高山 → 東海北陸道／新東名 → 富士 → 山中湖 → 河口湖；記得留補油時間。',
      snowFallbackText: '大眾交通備案：JR 高山搭特急飛驒回名古屋，轉東海道新幹線至三島站，再搭三島・河口湖 Liner 巴士（刪沿途自駕停靠）。',
      villaExtraText: 'TOKI 位於富士吉田，無車時請確認接駁或搭計程車。',
      minTwd: 3800, maxTwd: 4750, visitMinTwd: 0, visitMaxTwd: 150
    },
    foodCost: { minTwd: 650, maxTwd: 1000 },
    placeIds: ['tm', 'meal-9-0', 'meal-9-1', 'fdb', 'yn', 'os', 'meal-9-2', 'fh', 'fh-alt', 'fh-villa']
  },
  {
    day: 10, date: '12/10', weekday: '四', segment: 'central', segmentLabel: '中部・關東',
    title: '河口湖・富士吉田',
    summary: '產屋ヶ崎看逆富士 → 大石公園 → 富士吉田本町通 → LAWSON、星巴克。沒去忍野再補。',
    mealSummary: 'くらよし吉田烏龍麵、Hana Terrace；晚餐山麓園或小作。',
    opsNote: '清晨｜先看湖面與能見度，再決定是否追逆富士。行李留原飯店。',
    warning: '',
    officialLink: null,
    stayGroupId: 'river', fixedHotelId: null,
    transit: {
      defaultText: '自駕環河口湖、富士吉田；行李留在同一家旅館。',
      snowFallbackText: '大眾交通備案：河口湖周遊巴士往產屋ヶ崎與大石公園；富士急行線電車往返下吉田站。',
      villaExtraText: 'TOKI 位於富士吉田，無車時請確認接駁或搭計程車。',
      minTwd: 950, maxTwd: 1300, visitMinTwd: 0, visitMaxTwd: 175
    },
    foodCost: { minTwd: 750, maxTwd: 1100 },
    placeIds: ['up', 'oi', 'meal-10-1', 'meal-10-0', 'ff', 'law', 'sb', 'os', 'meal-10-2', 'meal-10-3', 'fh', 'fh-alt', 'fh-villa']
  },
  {
    day: 11, date: '12/11', weekday: '五', segment: 'central', segmentLabel: '中部・關東',
    title: '河口湖 → 東京（暫定）',
    summary: '河口湖清晨看富士山，還車後往東京。飯店寄箱；下午銀杏只看還有葉況的點，晚上確定能逛東京站、丸之內與行幸通燈飾。',
    mealSummary: '東京站午餐／丸之內晚餐。',
    opsNote: '換城市｜還車後搭直達巴士；東京飯店寄箱再開始逛。',
    warning: '',
    officialLink: { label: '東京站直達巴士', url: 'https://bus.fujikyu.co.jp/highway/fujisan/tokyo/' },
    stayGroupId: null, fixedHotelId: 'tokyo',
    transit: {
      defaultText: '09:00 暫排河口湖還車；河口湖站搭高速巴士直達東京站日本橋口。行李多就從日本橋口搭短程計程車到 MYSTAYS 神田；也可搭 JR 一站到神田，再走到飯店。',
      snowFallbackText: '河口湖站搭富士急高速巴士直達東京站日本橋口，再轉計程車或 JR 一站至神田。',
      villaExtraText: 'TOKI 位於富士吉田，無車時請確認接駁或搭計程車。',
      minTwd: 625, maxTwd: 975, visitMinTwd: 0, visitMaxTwd: 100
    },
    foodCost: { minTwd: 650, maxTwd: 1100 },
    placeIds: ['up', 'meal-11-0', 'mar', 'meal-11-1', 'tht']
  },
  {
    day: 12, date: '12/12', weekday: '六', segment: 'tohoku', segmentLabel: '東北',
    title: '東京 → 仙台',
    summary: '上午搭新幹線，下午到飯店放箱；晚餐吃牛舌，傍晚去定禪寺通「光之盛典」。',
    mealSummary: '牛舌料理 閣、番茄沙拉。',
    opsNote: '換城市｜東京站搭新幹線，抵達仙台先寄箱。',
    warning: '',
    officialLink: { label: '仙台光之盛典', url: 'https://sendaihikape.jp/overview/' },
    stayGroupId: 'sendai', fixedHotelId: null,
    transit: {
      defaultText: '走到 JR 神田站，搭 JR 一站到東京站，再轉東北新幹線直達仙台。定禪寺通從飯店步行或搭地鐵。',
      snowFallbackText: '走到 JR 神田站，搭 JR 一站到東京站，再轉東北新幹線直達仙台。定禪寺通從飯店步行或搭地鐵。',
      minTwd: 2125, maxTwd: 2450, visitMinTwd: 0, visitMaxTwd: 50
    },
    foodCost: { minTwd: 750, maxTwd: 1150 },
    placeIds: ['sh', 'sh-alt', 'meal-12-0', 'sd']
  },
  {
    day: 13, date: '12/13', weekday: '日', segment: 'tohoku', segmentLabel: '東北',
    title: '仙台市區',
    summary: '瑞鳳殿 → 仙台城跡 → 一番町商店街。天氣差改站前商場、毛豆甜點。',
    mealSummary: '仙台站壽司、ずんだ茶寮。',
    opsNote: '市區日｜行李留仙台飯店，可按天氣改室內。',
    warning: '戶外行程依天氣，行李留同一家飯店。',
    officialLink: { label: 'Loople 仙台巡遊巴士', url: 'https://loople-sendai.jp/' },
    stayGroupId: 'sendai', fixedHotelId: null,
    transit: {
      defaultText: '仙台站西口 16 號乘車處搭 Loople 巡遊巴士，瑞鳳殿前、仙台城跡下車。行李留飯店。',
      snowFallbackText: '仙台站西口 16 號乘車處搭 Loople 巡遊巴士，瑞鳳殿前、仙台城跡下車。行李留飯店。',
      minTwd: 175, maxTwd: 325, visitMinTwd: 100, visitMaxTwd: 200
    },
    foodCost: { minTwd: 650, maxTwd: 1100 },
    placeIds: ['zh', 'ac', 'ib', 'meal-13-0', 'meal-13-1', 'sh', 'sh-alt']
  },
  {
    day: 14, date: '12/14', weekday: '一', segment: 'tohoku', segmentLabel: '東北',
    title: '銀山溫泉＋藏王一日',
    summary: '上午逛銀山溫泉街（約 90 分鐘），午餐後搭藏王纜車，晚回仙台；若纜車停駛，依團體備案。',
    mealSummary: '山形當地午餐；晚餐回仙台。',
    opsNote: '集合暫排｜07:40 仙台站東口觀光巴士乘車處；行李留飯店，團位和成團待確認。',
    warning: '12 月中成熟樹冰不保證；12/14 團位及成團待核。',
    officialLink: {
      label: '雄獅一日團｜選 12/14',
      url: 'https://tour.liontravel.co.jp/zh-tw/8aaeb30e-f896-4d23-b8e1-de65605ecc0b?groupid=26JSD02AE-JP'
    },
    stayGroupId: 'sendai', fixedHotelId: null,
    transit: {
      defaultText: '雄獅巴士：07:40 仙台站東口觀光巴士乘車處集合，約 18:00 回站。每人團費約 ¥19,900 起（約 NT$4,125）；席位及成團待核。',
      snowFallbackText: '雄獅巴士：07:40 仙台站東口觀光巴士乘車處集合，約 18:00 回站。每人團費約 ¥19,900 起（約 NT$4,125）；席位及成團待核。',
      minTwd: 4125, maxTwd: 4500, visitMinTwd: 0, visitMaxTwd: 0
    },
    foodCost: { minTwd: 500, maxTwd: 850 },
    placeIds: ['gi', 'meal-14-0', 'ztop', 'meal-14-1', 'sh', 'sh-alt']
  },
  {
    day: 15, date: '12/15', weekday: '二', segment: 'tohoku', segmentLabel: '東北',
    title: '仙台 → 青森',
    summary: '到青森先寄箱，逛睡魔之家、A-FACTORY、港邊，晚上吃海鮮。',
    mealSummary: 'A-FACTORY 蘋果派／蘋果酒，食事處 おさない。',
    opsNote: '換城市｜仙台到新青森後轉 JR，不在新青森站下車逛街。',
    warning: '青森魚菜中心週二休，排隔天。',
    officialLink: { label: '睡魔之家', url: 'https://www.nebuta.jp/warasse/shisetsu/business-day.html' },
    stayGroupId: 'aomori', fixedHotelId: null,
    transit: {
      defaultText: '仙台 → 新青森（新幹線）→ 青森站（JR）；市區步行。',
      snowFallbackText: '仙台 → 新青森（新幹線）→ 青森站（JR）；市區步行。',
      minTwd: 2250, maxTwd: 2600, visitMinTwd: 125, visitMaxTwd: 250
    },
    foodCost: { minTwd: 650, maxTwd: 1000 },
    placeIds: ['ah', 'ah-alt', 'wa', 'meal-15-0', 'meal-15-1']
  },
  {
    day: 16, date: '12/16', weekday: '三', segment: 'tohoku', segmentLabel: '東北',
    title: '青森・弘前日遊',
    summary: '青森魚菜中心吃海鮮丼 → JR 弘前 → 弘前城／公園 → 日落後看外濠冬櫻燈，再回青森。',
    mealSummary: '青森魚菜中心、弘前蘋果派。',
    opsNote: '弘前日遊｜大行李留青森，回程先確認巴士或步行銜接。',
    warning: '冬櫻是燈照枝上積雪，不是真花；沒積雪就逛城下町、咖啡店。',
    officialLink: { label: '弘前冬櫻燈飾', url: 'https://aomori-tourism.com/event/detail_8176.html' },
    stayGroupId: 'aomori', fixedHotelId: null,
    transit: {
      defaultText: '青森 ↔ 弘前搭 JR 奧羽本線；弘前站轉弘南巴士至市役所前公園入口。Café 與公園間步行。',
      snowFallbackText: '青森 ↔ 弘前搭 JR 奧羽本線；弘前站轉弘南巴士至市役所前公園入口。Café 與公園間步行。',
      minTwd: 240, maxTwd: 425, visitMinTwd: 0, visitMaxTwd: 175
    },
    foodCost: { minTwd: 700, maxTwd: 1150 },
    placeIds: ['meal-16-0', 'hp', 'meal-16-1', 'ah', 'ah-alt']
  },
  {
    day: 17, date: '12/17', weekday: '四', segment: 'hokkaido', segmentLabel: '北海道',
    title: '青森 → 函館',
    summary: '金森紅磚倉庫 18:00 聖誕花火。',
    mealSummary: 'Lucky Pierrot 炸雞堡、港邊市集熱湯。',
    opsNote: '跨海移動｜新函館北斗要轉車；到函館站再去飯店寄箱。',
    warning: '',
    officialLink: { label: '函館聖誕花火', url: 'https://www.hakobura.jp/events/371' },
    stayGroupId: 'hakodate', fixedHotelId: null,
    transit: {
      defaultText: '青森 → 新青森 → 新函館北斗（新幹線）→ 函館（JR）。',
      snowFallbackText: '青森 → 新青森 → 新函館北斗（新幹線）→ 函館（JR）。',
      minTwd: 1825, maxTwd: 2150, visitMinTwd: 0, visitMaxTwd: 0
    },
    foodCost: { minTwd: 500, maxTwd: 850 },
    placeIds: ['hah', 'hah-alt', 'meal-17-0', 'hk', 'meal-17-1']
  },
  {
    day: 18, date: '12/18', weekday: '五', segment: 'hokkaido', segmentLabel: '北海道',
    title: '函館',
    summary: '函館朝市 → 元町／五稜郭。視天氣選函館山，晚上回函館站前飯店休息。',
    mealSummary: '朝市きくよ食堂海鮮丼、函太郎壽司。',
    opsNote: '看天氣｜起霧或大風時不硬上函館山，可改元町或紅磚倉庫。',
    warning: '',
    officialLink: null,
    stayGroupId: 'hakodate', fixedHotelId: null,
    transit: {
      defaultText: '市電＋步行；函館山視天氣搭纜車。',
      snowFallbackText: '市電＋步行；函館山視天氣搭纜車。',
      minTwd: 140, maxTwd: 250, visitMinTwd: 150, visitMaxTwd: 600
    },
    foodCost: { minTwd: 850, maxTwd: 1350 },
    placeIds: ['meal-18-0', 'mo', 'go', 'meal-18-1', 'hm', 'hah', 'hah-alt']
  },
  {
    day: 19, date: '12/19', weekday: '六', segment: 'hokkaido', segmentLabel: '北海道',
    title: '函館 → 札幌',
    summary: '逛大通公園和狸小路。',
    mealSummary: 'GARAKU 湯咖哩。',
    opsNote: '換城市｜優先安排特急北斗；到札幌先放行李。',
    warning: '',
    officialLink: null,
    stayGroupId: null, fixedHotelId: 'sapporoBase',
    bieiExtended: {
      title: '函館 → 札幌・大通夜景',
      summary: '函館搭 JR 到札幌，放行李後看時計台外觀、電視塔、大通燈飾，晚餐逛狸小路。'
    },
    transit: {
      defaultText: '函館 → 札幌搭 JR 特急北斗；轉地下鐵南北線到中島公園站，再步行約 7 分鐘至飯店。',
      snowFallbackText: '函館 → 札幌搭 JR 特急北斗；轉地下鐵南北線到中島公園站，再步行約 7 分鐘至飯店。',
      minTwd: 1825, maxTwd: 2125, visitMinTwd: 0, visitMaxTwd: 0
    },
    foodCost: { minTwd: 550, maxTwd: 900 },
    placeIds: ['sph', 'sc', 'stv', 'odori', 'meal-19-0']
  },
  {
    day: 20, date: '12/20', weekday: '日', segment: 'hokkaido', segmentLabel: '北海道',
    title: '小樽企鵝',
    summary: '小樽水族館 11:30，12:40／13:30／14:40 可備用，再逛堺町與運河。',
    mealSummary: '三角市場／政壽司、LeTAO 起司蛋糕。',
    opsNote: '看企鵝｜11:30 優先、12:40 備用；行李留札幌。',
    warning: '小樽已公布冬季場次，仍受天候與動物狀況影響。',
    officialLink: { label: '小樽官方場次', url: 'https://otaru-aq.jp/choineta/news/news-36909' },
    stayGroupId: null, fixedHotelId: 'sapporoBase',
    bieiExtended: {
      title: '小樽企鵝・音樂盒堂',
      summary: '先到水族館等 11:30 企鵝；12:40 等場次備用。下午走運河、堺町與音樂盒堂；天氣差可改小樽藝術村。'
    },
    transit: {
      defaultText: '中島公園搭地鐵至札幌站，札幌 ↔ 小樽搭 JR；小樽站轉巴士去水族館。大箱留札幌。',
      snowFallbackText: '中島公園搭地鐵至札幌站，札幌 ↔ 小樽搭 JR；小樽站轉巴士去水族館。大箱留札幌。',
      minTwd: 325, maxTwd: 450, visitMinTwd: 275, visitMaxTwd: 425
    },
    foodCost: { minTwd: 750, maxTwd: 1200 },
    placeIds: ['meal-20-0', 'aq', 'oc', 'meal-20-1', 'meal-20-2', 'mb', 'sph']
  },
  {
    day: 21, date: '12/21', weekday: '一', segment: 'hokkaido', segmentLabel: '北海道',
    title: '美瑛聖誕樹',
    summary: '在白天拍美瑛聖誕樹，下午回旭川逛站前。',
    mealSummary: '美瑛在地麵包、旭川醬油拉麵。',
    opsNote: '行李｜先寄旭川站前飯店；若札幌同意跨夜寄物，只帶一晚小包。',
    warning: '官方青池夜間巴士僅週五、六；若旭山 21 日已開跑且天氣較好，可與 22 日互換。',
    officialLink: { label: '美瑛專車', url: 'https://www.biei-hokkaido.jp/en/202627ws' },
    stayGroupId: null, fixedHotelId: 'asahikawa',
    bieiExtended: {
      title: '聖誕樹＋白鬚瀑布＋青池點燈',
      summary: '先寄行李，再去聖誕樹、白鬚瀑布和白金青池。青池 16:30 點燈，晚上仍住旭川。',
      warning: '確認 18:05 青池回程末班再出發；雪勢大或錯過接駁，就保留聖誕樹、刪瀑布或青池。'
    },
    transit: {
      defaultText: '中島公園搭地鐵至札幌站，JR → 旭川寄箱 → 美瑛站。聖誕樹專車 13:20–14:20。',
      snowFallbackText: '中島公園搭地鐵至札幌站，JR → 旭川寄箱 → 美瑛站。聖誕樹專車 13:20–14:20。',
      extendedText: '中島公園 → 札幌站 → 旭川寄箱 → JR 美瑛；13:20–14:20 聖誕樹專車。15:34 美瑛站前 → 16:00 白金溫泉；16:32 → 16:35 青池入口；18:05 末班 → 18:30 美瑛站前。JR 18:40（轉乘較緊）或 19:54 回旭川。',
      minTwd: 1150, maxTwd: 1400, visitMinTwd: 425, visitMaxTwd: 525
    },
    foodCost: { minTwd: 450, maxTwd: 750 },
    placeIds: ['ash', 'bt', 'meal-21-0', 'wf', 'bp', 'meal-21-1']
  },
  {
    day: 22, date: '12/22', weekday: '二', segment: 'hokkaido', segmentLabel: '北海道',
    title: '旭山動物園',
    summary: '旭山企鵝若已開跑，看 11:00、14:30 備用。',
    mealSummary: '動物園簡餐；晚餐根室花丸。',
    opsNote: '看企鵝｜旭川站前 6 號乘車處。若開跑先抓 11:00，14:30 備用。',
    warning: '旭山今年開始日尚未官宣，不用其他園區的企鵝替代。',
    officialLink: {
      label: '旭山公告',
      url: 'https://www.city.asahikawa.hokkaido.jp/asahiyamazoo/news-blog/osirase/d082799.html'
    },
    stayGroupId: 'sapporoLast', fixedHotelId: null,
    transit: {
      defaultText: '旭川站 ↔ 旭山動物園搭巴士；旭川 → 札幌搭特急，再轉地鐵回中島公園。',
      snowFallbackText: '旭川站 ↔ 旭山動物園搭巴士；旭川 → 札幌搭特急，再轉地鐵回中島公園。',
      grandExtraText: '旭川站 ↔ 動物園搭巴士；JR 特急到札幌站，走地下步行道約 10 分鐘到格蘭。',
      minTwd: 1100, maxTwd: 1350, visitMinTwd: 200, visitMaxTwd: 275
    },
    foodCost: { minTwd: 600, maxTwd: 950 },
    placeIds: ['az', 'meal-22-0', 'meal-22-1', 'sph', 'sph-alt']
  },
  {
    day: 23, date: '12/23', weekday: '三', segment: 'hokkaido', segmentLabel: '北海道',
    title: '新千歲返台',
    summary: '新千歲機場報到、返台。',
    mealSummary: '機場拉麵或便當。',
    opsNote: '回程｜以實際班機時間倒推，預留雪天交通緩衝。',
    warning: '',
    officialLink: null,
    stayGroupId: null, fixedHotelId: null,
    transit: {
      defaultText: '中島公園搭地鐵至札幌站，再搭 JR 快速 Airport 至新千歲，搭飛機返台。依起飛時間留緩衝。',
      snowFallbackText: '中島公園搭地鐵至札幌站，再搭 JR 快速 Airport 至新千歲，搭飛機返台。依起飛時間留緩衝。',
      grandExtraText: '從札幌格蘭走地下步行道約 10 分鐘到 JR 札幌站，再搭快速 Airport 到新千歲。',
      minTwd: 250, maxTwd: 325, visitMinTwd: 0, visitMaxTwd: 0
    },
    foodCost: { minTwd: 225, maxTwd: 450 },
    placeIds: ['meal-23-0']
  }
];

export const GUIDE_DATA = {
  flights: {
    items: [
      { date: '12/7', label: '去程', detail: '華航 CI154，台灣 → 名古屋中部國際機場（NT$8,775／人）' },
      { date: '12/23', label: '回程', detail: '星宇航空，新千歲機場 → 台灣（約 ¥63,000，約 NT$13,054／人）' }
    ],
    note: '航班時間、航廈與報到以實際機票為準。'
  },
  luggage: {
    summary: '市區與日遊盡量留原飯店。12/21 先問札幌飯店可否跨夜寄大箱；若不行，帶到旭川站前飯店寄存，不拖去美瑛。12/22 退房後先留箱再去動物園。',
    sapporoSameHotel: '札幌回程住同一家；先問能否跨一晚寄大行李。不行就帶到旭川飯店寄放，不拖去美瑛。',
    sapporoGrandHotel: '末晚改住札幌格蘭。除非已確認中島公園別館可隔夜寄放並取件，12/21 建議把大行李帶到旭川飯店寄放，不拖去美瑛。'
  },
  rental: {
    title: '12/8–11｜名古屋取車、河口湖還車（72 小時）',
    status: '自駕為首選，租車尚未預訂。',
    summary: '暫抓 12/8 09:00 名古屋取車 → 12/11 09:00 河口湖還車，72 小時。必須確認取車時已裝冬胎（スタッドレス）和異地還車。遇積雪、結冰或管制，不把一般胎當雪胎替代方案。',
    providers: [
      {
        name: 'Nippon Rent-A-Car（優先詢問）',
        detail: '官網同門市、同時段一般車顯示每人 ¥23,485，未含雪胎；選雪胎後標準車不能異地還車，較高一級要問門市，沒有可直接預訂的雪胎報價。',
        links: [
          { label: '名古屋新幹線口（050-1712-2556）', url: 'https://store.nipponrentacar.co.jp/b/nrs/info/470359/' },
          { label: '富士山河口湖新門市', url: 'https://store.nipponrentacar.co.jp/b/nrs/info/513207/' }
        ]
      },
      {
        name: 'Toyota Rent a Car C1（預算參考）',
        detail: '按現行牌價與先前查到的異地費，72 小時約每人 ¥30,910，含雪胎與安心 W，不含油資、過路費、停車；此前查過的門市未找到符合的車。',
        links: [
          { label: 'Toyota 牌價', url: 'https://rent.toyota.co.jp/eng/pricelist.aspx?tab=B' }
        ]
      }
    ],
    fallback: '若雪胎車未確認，改搭名鐵／濃飛巴士上白川鄉與高山，12/9 走 JR 特急飛驒＋新幹線＋巴士至河口湖，刪除沿途自駕停靠點。'
  },
  highlights: [
    {
      dayDate: '12/10',
      label: '12/10・河口湖',
      title: '清晨的逆富士',
      summary: '風小時去產屋ヶ崎，留一個早晨等倒影。',
      illustration: './assets/illustrations/fuji.svg'
    },
    {
      dayDate: '12/15',
      label: '12/15–16・青森',
      title: '睡魔花車與蘋果派',
      summary: '住宿、睡魔之家和港邊商店都靠近青森站。',
      illustration: './assets/illustrations/harbor.svg'
    },
    {
      dayDate: '12/20',
      label: '12/20、12/22・北海道',
      title: '兩種企鵝散步',
      summary: '小樽已公布冬季場次；旭山仍等官宣，不互相替代。',
      illustration: './assets/illustrations/penguins.svg'
    },
    {
      dayDate: '12/21',
      label: '12/21・美瑛',
      title: '白色雪原的一棵樹',
      summary: '選 13:20 聖誕樹專車，留白天的光線拍照。',
      illustration: './assets/illustrations/biei.svg'
    }
  ],
  checklist: [
    {
      id: 'chk-snow-tire',
      category: '出發前優先確認',
      priority: 'high',
      dayDate: '12/8',
      title: '確認名古屋取車、河口湖還車雪胎方案',
      detail: '72 小時雪胎車仍未確認。沒雪胎就改搭巴士上白川鄉／高山，12/9 改走鐵路與巴士到河口湖。',
      link: { label: 'Nippon 名古屋新幹線口', url: 'https://store.nipponrentacar.co.jp/b/nrs/info/470359/' }
    },
    {
      id: 'chk-zao-ginzan',
      category: '出發前優先確認',
      priority: 'high',
      dayDate: '12/14',
      title: '確認 12/14 藏王＋銀山一日遊團位與成團',
      detail: '雄獅月曆列出 12/14，出發前確認席位、集合地與藏王纜車運行狀況；銀山冬季車輛管制 12/19 才開始。',
      link: { label: '藏王纜車運行資訊', url: 'https://zaomountainresort.com/ropeway-lift-information/' }
    },
    {
      id: 'chk-asahiyama',
      category: '出發前優先確認',
      priority: 'high',
      dayDate: '12/22',
      title: '追蹤旭山動物園冬季企鵝散步開跑公告',
      detail: '旭山只有園方確認開跑才有 11:00／14:30 場次；小樽場次（11:30／12:40／13:30／14:40）與旭山互不替代。',
      link: { label: '旭山動物園公告', url: 'https://www.city.asahikawa.hokkaido.jp/asahiyamazoo/news-blog/osirase/d082799.html' }
    },
    {
      id: 'chk-aomori-stay',
      category: '住宿與行李',
      priority: 'medium',
      dayDate: '12/15',
      title: '確認青森兩晚是否同房（或改選 MYSTAYS）',
      detail: 'JAL City 青森為 12/15、12/16 拆夜查價，可能需換房；想連住同房可切換 MYSTAYS 青森站前。'
    },
    {
      id: 'chk-sapporo-bag',
      category: '住宿與行李',
      priority: 'medium',
      dayDate: '12/21',
      title: '詢問札幌飯店是否可跨夜寄放大行李',
      detail: '若無法跨夜寄放（或末晚改住札幌格蘭），12/21 帶大箱到旭川 Court Hotel 寄放，不拖去美瑛。'
    },
    {
      id: 'chk-tokyo-night',
      category: '行程彈性',
      priority: 'low',
      dayDate: '12/11',
      title: '12/11 東京銀杏葉況與丸之內燈飾',
      detail: '河口湖直達巴士停東京站日本橋口。銀杏無須硬追，丸之內燈飾當晚照樣可看。',
      link: { label: '丸之內燈飾資訊', url: 'https://www.gotokyo.org/jp/spot/ev002/index.html' }
    },
    {
      id: 'chk-biei-bus',
      category: '行程彈性',
      priority: 'medium',
      dayDate: '12/21',
      title: '美瑛 B 版確認 18:05 青池末班巴士',
      detail: '若選 B 版（瀑布＋青池點燈），出發前以站牌與當日運行為準，雪勢大或錯過接駁不硬追。',
      link: { label: '道北巴士時刻表', url: 'https://www.dohokubus.com/rosen_bus.html' }
    },
    {
      id: 'chk-winter-gear',
      category: '行前準備',
      priority: 'low',
      title: '防滑鞋／簡易冰爪、保暖層與日本上網',
      detail: '函館元町坡道、白鬚瀑布步道與旭山動物園等候區易結冰且氣溫低，務必準備防滑鞋底與暖暖包。'
    }
  ],
  disclaimer: '規劃基準：2026/12/5。私人行程規劃，非旅行社商品。房價、班次與雪況以各官方與訂房結帳頁最新公告為準；費用皆以每人估算，不含購物。'
};

export function computeBudget(state = {}) {
  const lodgingPick = state.lodgingPick || {};
  const bieiVariant = state.bieiVariant === 'extended' ? 'extended' : 'basic';
  const isExtended = bieiVariant === 'extended';

  const pickOption = (groupId) => {
    const group = HOTEL_GROUPS.find((g) => g.id === groupId);
    const wanted = lodgingPick[groupId] || group.defaultOptionId;
    const option = group.options.find((o) => o.id === wanted) || group.options[0];
    return {
      groupId: group.id,
      area: group.area,
      days: group.days,
      dayDates: group.dayDates,
      dateLabel: group.dateLabel,
      stayDates: group.stayDates,
      nights: group.nights,
      ...option
    };
  };

  const fixed = Object.fromEntries(BUDGET_BASE.fixedHotels.map((h) => [h.id, h]));

  const hotels = [
    fixed.nagoya,
    pickOption('taka'),
    pickOption('river'),
    fixed.tokyo,
    pickOption('sendai'),
    pickOption('aomori'),
    pickOption('hakodate'),
    fixed.sapporoBase,
    fixed.asahikawa,
    pickOption('sapporoLast')
  ];

  const roomForDay = (day) => {
    const plan = hotels.find((h) => h.days.includes(day));
    if (!plan) return { plan: null, priceTwd: 0 };
    if (plan.splitNights) {
      const part = plan.splitNights.find((p) => p.day === day);
      return { plan, priceTwd: part ? part.priceTwd : 0 };
    }
    const nights = plan.days.length;
    const share = Math.floor((plan.totalTwd * 100) / nights) / 100;
    const isLast = day === plan.days[nights - 1];
    return { plan, priceTwd: isLast ? plan.totalTwd - share * (nights - 1) : share };
  };

  const dayCosts = {};
  let lodgingTwd = 0;
  let foodMinTwd = 0;
  let foodMaxTwd = 0;
  let transitMinTwd = 0;
  let transitMaxTwd = 0;
  let visitMinTwd = 0;
  let visitMaxTwd = 0;

  for (const d of DAYS) {
    const { plan, priceTwd } = roomForDay(d.day);
    const bieiAdd = d.day === 21 && isExtended ? BUDGET_BASE.bieiExtendedAddTwd : 0;
    const tMin = d.transit.minTwd + bieiAdd;
    const tMax = d.transit.maxTwd + bieiAdd;
    const vMin = d.transit.visitMinTwd;
    const vMax = d.transit.visitMaxTwd;
    const fMin = d.foodCost.minTwd;
    const fMax = d.foodCost.maxTwd;

    const minTwd = fMin + tMin + vMin + priceTwd;
    const maxTwd = fMax + tMax + vMax + priceTwd;

    lodgingTwd += priceTwd;
    foodMinTwd += fMin;
    foodMaxTwd += fMax;
    transitMinTwd += tMin;
    transitMaxTwd += tMax;
    visitMinTwd += vMin;
    visitMaxTwd += vMax;

    dayCosts[d.date] = {
      day: d.day,
      date: d.date,
      hotel: plan,
      hotelTwd: priceTwd,
      foodMinTwd: fMin,
      foodMaxTwd: fMax,
      transitMinTwd: tMin,
      transitMaxTwd: tMax,
      visitMinTwd: vMin,
      visitMaxTwd: vMax,
      minTwd,
      maxTwd,
      formattedRange: `NT$${fmtTwd(minTwd)}–${fmtTwd(maxTwd)}`
    };
  }

  const groundMinTwd = foodMinTwd + transitMinTwd + visitMinTwd + lodgingTwd;
  const groundMaxTwd = foodMaxTwd + transitMaxTwd + visitMaxTwd + lodgingTwd;
  const airfareExact =
    BUDGET_BASE.flights.outbound.twd + BUDGET_BASE.flights.inbound.jpy * BUDGET_BASE.yenRate;
  const totalMinTwd = Math.round(groundMinTwd + airfareExact);
  const totalMaxTwd = Math.round(groundMaxTwd + airfareExact);

  return {
    hotels,
    dayCosts,
    lodgingTwd: Math.round(lodgingTwd),
    foodMinTwd: Math.round(foodMinTwd),
    foodMaxTwd: Math.round(foodMaxTwd),
    transitMinTwd: Math.round(transitMinTwd),
    transitMaxTwd: Math.round(transitMaxTwd),
    visitMinTwd: Math.round(visitMinTwd),
    visitMaxTwd: Math.round(visitMaxTwd),
    groundMinTwd: Math.round(groundMinTwd),
    groundMaxTwd: Math.round(groundMaxTwd),
    airfareTwd: Math.round(airfareExact),
    totalMinTwd,
    totalMaxTwd,
    formattedGround: `NT$${fmtTwd(groundMinTwd)}–${fmtTwd(groundMaxTwd)}`,
    formattedTotal: `NT$${fmtTwd(totalMinTwd)}–${fmtTwd(totalMaxTwd)}`,
    sapporoBagNote:
      lodgingPick.sapporoLast === 'other'
        ? GUIDE_DATA.luggage.sapporoGrandHotel
        : GUIDE_DATA.luggage.sapporoSameHotel
  };
}
