export type CoffeeIslandId = 'cold_brew' | 'roastery' | 'sun_dried' | 'green_bean' | 'pour_over' | 'nomad';

export interface CoffeeStop {
  id: string;
  name: string;
  tag: string;
  rating: number;
  price: string;
  address: string;
  highlight: string;
  featureTags: string[];
  signatureCoffee: string;
  signatureDessert?: string;
  sockets: '全座皆有' | '多數座位' | '部分靠牆' | '無插座';
  timeLimit: '保證不限時' | '平日不限時' | '客滿限2小時' | '限時90分鐘' | '客滿限90分鐘' | '客滿限1小時';
  quietLevel: '極致安靜(圖書館級)' | '舒適伴讀輕音樂' | '自然交談放鬆' | '熱鬧聚會';
  ergonomics: '標準人體工學桌椅' | '寬敞木質長桌' | '文青復古沙發(矮几)' | '戶外露天立飲';
  hasCatOrDog?: boolean;
  isMidnight?: boolean;
}

export interface CoffeeRoute {
  id: string;
  title: string;
  island: CoffeeIslandId;
  islandName: string;
  city: string;
  district: string;
  vibe: string;
  totalDistance: string;
  estimatedTime: string;
  targetVibe: 'nomad' | 'specialty' | 'dessert' | 'pet' | 'midnight' | 'vintage';
  stops: CoffeeStop[];
}

export interface CoffeeIslandMeta {
  id: CoffeeIslandId;
  name: string;
  title: string;
  flavorProfile: string;
  regionLabel: string;
  icon: string;
  accentColor: string;
  bgGradient: string;
  mapCoords: { top: string; left: string };
  badgeText: string;
  description: string;
}

export const COFFEE_ISLANDS: Record<CoffeeIslandId, CoffeeIslandMeta> = {
  cold_brew: {
    id: 'cold_brew',
    name: '北邶冷萃島',
    title: '北邶冷萃島 • 北部漫遊',
    flavorProfile: '長時間慢萃・冰滴瀑布・酒香冷萃',
    regionLabel: '北部五大城市 (基隆 / 雙北 / 桃園 / 新竹)',
    icon: '🧊',
    accentColor: '#38bdf8',
    bgGradient: 'linear-gradient(135deg, rgba(14, 165, 233, 0.4), rgba(30, 58, 138, 0.5))',
    mapCoords: { top: '20%', left: '50%' },
    badgeText: '北邶冷萃島 (北部 10 條路線)',
    description: '深藍色冰滴孤島，藏著長時間低溫慢萃的神祕瀑布，沁涼回甘。',
  },
  pour_over: {
    id: 'pour_over',
    name: '中盅手沖島',
    title: '中盅手沖島 • 中部心臟',
    flavorProfile: '花果香淺焙・極致手沖・冠軍拉花',
    regionLabel: '中部四大縣市 (苗栗 / 台中 / 彰化 / 南投)',
    icon: '☕',
    accentColor: '#f59e0b',
    bgGradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.4), rgba(180, 83, 9, 0.5))',
    mapCoords: { top: '44%', left: '50%' },
    badgeText: '中盅手沖島 (中部 10 條路線)',
    description: '聳立著巨大 V60 濾杯山與濾紙雲朵，是全島手沖工藝的靈魂心臟。',
  },
  roastery: {
    id: 'roastery',
    name: '西嘻烘焙島',
    title: '西嘻烘焙島 • 西部焙煎',
    flavorProfile: '爆米花焦香・老洋樓自烘・中深焙老靈魂',
    regionLabel: '西部烘豆重鎮 (雲林 / 嘉義 / 桃竹苗沿海 / 彰南)',
    icon: '🔥',
    accentColor: '#fb923c',
    bgGradient: 'linear-gradient(135deg, rgba(251, 146, 60, 0.4), rgba(194, 65, 12, 0.5))',
    mapCoords: { top: '56%', left: '26%' },
    badgeText: '西嘻烘焙島 (西部 10 條路線)',
    description: '黃昏時總會飄出爆米花般烘焙香氣的煙囪小島，焙度深邃迷人。',
  },
  sun_dried: {
    id: 'sun_dried',
    name: '南楠生晒果島',
    title: '南楠生晒果島 • 南部莊園',
    flavorProfile: '豔陽日曬・蜜處理・南國熱帶果香',
    regionLabel: '南部三大重鎮 (台南 / 高雄 / 屏東與恆春)',
    icon: '☀️',
    accentColor: '#f43f5e',
    bgGradient: 'linear-gradient(135deg, rgba(244, 63, 94, 0.4), rgba(190, 18, 60, 0.5))',
    mapCoords: { top: '75%', left: '44%' },
    badgeText: '南楠生晒果島 (南部 10 條路線)',
    description: '陽光普照、梯田鋪滿鮮紅咖啡櫻桃進行日光浴的熱情島嶼。',
  },
  green_bean: {
    id: 'green_bean',
    name: '東咚生豆島',
    title: '東咚生豆島 • 東部純淨',
    flavorProfile: '晨光朝露・純淨水洗・山海風野性冷萃',
    regionLabel: '東部純淨大地 (宜蘭 / 花蓮 / 台東)',
    icon: '🌱',
    accentColor: '#34d399',
    bgGradient: 'linear-gradient(135deg, rgba(52, 211, 153, 0.4), rgba(4, 120, 87, 0.5))',
    mapCoords: { top: '58%', left: '78%' },
    badgeText: '東咚生豆島 (東部 10 條路線)',
    description: '長滿翠綠未烘焙果實的清新晨光島，伴隨太平洋浪花與山嵐。',
  },
  nomad: {
    id: 'nomad',
    name: '遊牧島',
    title: '遊牧島 • 遠端工作者痛點解決方案',
    flavorProfile: '滿滿插座・保證不限時・店貓巡視・深夜充電',
    regionLabel: '全台數位遊牧痛點解決特區',
    icon: '💻',
    accentColor: '#a855f7',
    bgGradient: 'linear-gradient(135deg, rgba(168, 85, 247, 0.4), rgba(126, 34, 206, 0.5))',
    mapCoords: { top: '88%', left: '75%' },
    badgeText: '遊牧島 (痛點解決方案)',
    description: '漂浮在雲水間的自由科技島，插座無限供應、店貓打呼嚕、WiFi 滿格！',
  },
};

export const COFFEE_HOPPING_ROUTES: CoffeeRoute[] = [
  {
    "id": "nb_chifeng",
    "title": "台北赤峰街文青老屋跳島漫步",
    "island": "cold_brew",
    "islandName": "北邶冷萃島",
    "city": "台北市",
    "district": "大同區赤峰街",
    "vibe": "老五金街 ➔ 綠意老宅 ➔ 獨立書店 ➔ 昭和大人布丁",
    "totalDistance": "850m",
    "estimatedTime": "2.5 ~ 3 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "nb_cf_1",
        "name": "卜卜商店 (赤峰街綠植老屋)",
        "tag": "站點 1 • 綠植老屋",
        "rating": 4.7,
        "price": "$$",
        "address": "台北市大同區赤峰街49巷2號2樓",
        "highlight": "台南波哥北上打造的綠意老宅，木窗採光與古董器皿茶點。",
        "featureTags": [
          "老宅採光",
          "台南波哥",
          "器皿選物"
        ],
        "signatureCoffee": "焙茶歐蕾 / 檸香冰美式",
        "signatureDessert": "手工焦糖烤布丁",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_cf_2",
        "name": "浮光書店 Books / Cafe",
        "tag": "站點 2 • 靜謐打字工作",
        "rating": 4.8,
        "price": "$$",
        "address": "台北市大同區赤峰街47巷16號2樓",
        "highlight": "打通閣樓採光天窗，滿滿獨立選書與充足插座，不限時安靜工作極品！",
        "featureTags": [
          "充足插座",
          "保證不限時",
          "極致安靜",
          "獨立選書"
        ],
        "signatureCoffee": "耶加雪菲水洗手沖",
        "signatureDessert": "肉桂捲 / 檸檬塔",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "nb_cf_3",
        "name": "登陸圓山 咖啡焙煎所",
        "tag": "站點 3 • 精品極淺焙豆",
        "rating": 4.9,
        "price": "$$",
        "address": "台北市大同區承德路二段",
        "highlight": "現場手選現烘單品豆，花果香酸質乾淨，店長手作巴斯克焦香濃郁。",
        "featureTags": [
          "現烘精品手沖",
          "極品巴斯克",
          "香氣迷人"
        ],
        "signatureCoffee": "藝妓花月夜手沖",
        "signatureDessert": "焦香流心巴斯克",
        "sockets": "部分靠牆",
        "timeLimit": "平日不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "nb_minsheng",
    "title": "台北民生社區綠蔭林道冠軍咖啡",
    "island": "cold_brew",
    "islandName": "北邶冷萃島",
    "city": "台北市",
    "district": "松山區民生社區",
    "vibe": "林蔭樹影 ➔ 北歐極簡 ➔ 冠軍拉花 ➔ 庭院肉桂捲",
    "totalDistance": "1.2km",
    "estimatedTime": "3 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "nb_ms_1",
        "name": "All Day Roasting Company",
        "tag": "站點 1 • 寬敞工業極限",
        "rating": 4.6,
        "price": "$$",
        "address": "台北市松山區延壽街329號",
        "highlight": "天窗玻璃透光極佳，超寬敞座位與充足插座，單品義式與現做輕食極高水準。",
        "featureTags": [
          "天井採光",
          "插座超多",
          "空間寬敞"
        ],
        "signatureCoffee": "SOE 冰燕麥拿鐵",
        "signatureDessert": "經典現烤肉桂捲",
        "sockets": "多數座位",
        "timeLimit": "平日不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_ms_2",
        "name": "富錦樹咖啡 Fujin Tree Cafe",
        "tag": "站點 2 • 戶外樹蔭街景",
        "rating": 4.5,
        "price": "$$$",
        "address": "台北市松山區富錦街353號",
        "highlight": "綠意富錦街上的生活美學指標，落地窗戶外座位宛如置身代官山。",
        "featureTags": [
          "戶外露天",
          "生活選物",
          "日系美學"
        ],
        "signatureCoffee": "西西里檸檬氣泡冷萃",
        "signatureDessert": "十勝生乳酪蛋糕",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_ms_3",
        "name": "微熱山丘 民生公園茶咖所",
        "tag": "站點 3 • 暖心奉茶時光",
        "rating": 4.6,
        "price": "$",
        "address": "台北市松山區民生東路五段36巷4弄1號",
        "highlight": "綠意公園旁幽靜庭院，入座即享暖心奉茶與天然鳳梨酥。",
        "featureTags": [
          "免費奉茶",
          "公園景觀",
          "綠意庭院"
        ],
        "signatureCoffee": "冷熱高山烏龍 / 莊園黑咖啡",
        "signatureDessert": "金黃土鳳梨酥",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "nb_yongkang",
    "title": "台北永康與潮州街老靈魂黑膠巡禮",
    "island": "cold_brew",
    "islandName": "北邶冷萃島",
    "city": "台北市",
    "district": "大安區永康商圈",
    "vibe": "昭和黑膠 ➔ 日系極深焙 ➔ 深夜微醺 ➔ 老木桌閱讀",
    "totalDistance": "950m",
    "estimatedTime": "3.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "nb_yk_1",
        "name": "烤蘋果圓舞曲 (青田老宅)",
        "tag": "站點 1 • 巷弄烤蘋果香",
        "rating": 4.7,
        "price": "$$",
        "address": "台北市大安區青田街巷內",
        "highlight": "隱身青田街綠蔭老宅，剛出爐的脆皮烤肉桂蘋果派香飄整條巷子。",
        "featureTags": [
          "招牌烤蘋果",
          "青田綠蔭",
          "老屋靜謐"
        ],
        "signatureCoffee": "深烘焙黑咖啡 / 烤堅果拿鐵",
        "signatureDessert": "現烤熱熱酥皮肉桂蘋果派",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_yk_2",
        "name": "翌日咖啡店 (昭和復古喫茶)",
        "tag": "站點 2 • 昭和深焙不限時",
        "rating": 4.8,
        "price": "$$",
        "address": "台北市大安區潮州街176號",
        "highlight": "純日系紅絲絨沙發與暖黃壁燈，深焙咖啡濃郁甘苦，安靜工作極品。",
        "featureTags": [
          "昭和喫茶",
          "保證不限時",
          "極致安靜",
          "深夜營業"
        ],
        "signatureCoffee": "極深焙曼特寧 / 冰滴咖啡",
        "signatureDessert": "大人味苦甜焦糖布丁",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": true
      },
      {
        "id": "nb_yk_3",
        "name": "Sugar Man Cafe (深夜靈魂避難)",
        "tag": "站點 3 • 深夜營業至凌晨4點",
        "rating": 4.6,
        "price": "$$",
        "address": "台北市大安區和平東路一段87-1號",
        "highlight": "師大周邊傳奇夜貓聚落，半夜想喝好咖啡、敲筆電、吃日式炒麵的最佳去處。",
        "featureTags": [
          "開到凌晨4點",
          "日式炒麵",
          "夜貓充電",
          "插座充足"
        ],
        "signatureCoffee": "特調冰拿鐵 / 深焙曼巴",
        "signatureDessert": "深夜自製水餃 / 日式炒麵",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": true
      }
    ]
  },
  {
    "id": "nb_daan_nomad",
    "title": "台北大安數位遊牧與高階手沖聚落",
    "island": "cold_brew",
    "islandName": "北邶冷萃島",
    "city": "台北市",
    "district": "大安區",
    "vibe": "滿格光纖 ➔ 人體工學桌椅 ➔ 冠軍烘豆師 ➔ 高產能輸出",
    "totalDistance": "1.4km",
    "estimatedTime": "4 小時",
    "targetVibe": "nomad",
    "stops": [
      {
        "id": "nb_da_1",
        "name": "The Normal (仁愛旗艦店)",
        "tag": "站點 1 • 藍色極簡精品",
        "rating": 4.7,
        "price": "$$",
        "address": "台北市大安區仁愛路四段415號",
        "highlight": "全開放式沖煮中島，Ninety Plus 頂級生豆，採光通透的高質感工作空間。",
        "featureTags": [
          "頂級精品豆",
          "挑高採光",
          "北歐極簡"
        ],
        "signatureCoffee": "衣索比亞罕貝拉手沖",
        "signatureDessert": "酪梨酸種麵包",
        "sockets": "部分靠牆",
        "timeLimit": "平日不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_da_2",
        "name": "Louisa 數位遊牧旗艦生活館",
        "tag": "站點 2 • 插座全覆蓋基地",
        "rating": 4.4,
        "price": "$",
        "address": "台北市大安區信義路四段",
        "highlight": "配備每桌專屬電源、獨立讀書隔間，CP值超高無壓力敲筆電一整天。",
        "featureTags": [
          "插座全滿",
          "平價大杯",
          "專屬書桌"
        ],
        "signatureCoffee": "莊園級拿鐵 / 耶加美式",
        "signatureDessert": "熱壓起司雙牛三明治",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_da_3",
        "name": "Costumice Cafe",
        "tag": "站點 3 • 巷弄綠意庭院酒吧",
        "rating": 4.6,
        "price": "$$$",
        "address": "台北市大安區忠孝東路四段223巷71弄1號",
        "highlight": "白天是舒適庭院咖啡，入夜搖身一變為咖啡調酒與精釀餐酒館。",
        "featureTags": [
          "戶外露台",
          "咖啡調酒",
          "越夜越美麗"
        ],
        "signatureCoffee": "Espresso Martini 咖啡馬丁尼",
        "signatureDessert": "主廚松露薯條",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "文青復古沙發(矮几)",
        "hasCatOrDog": true,
        "isMidnight": true
      }
    ]
  },
  {
    "id": "nb_banqiao_dessert",
    "title": "新北板橋巷弄私房甜點與精品咖啡",
    "island": "cold_brew",
    "islandName": "北邶冷萃島",
    "city": "新北市",
    "district": "板橋區江子翠 / 新埔",
    "vibe": "住宅幽巷 ➔ 千層霸主 ➔ 炙燒戚風 ➔ 親人店貓",
    "totalDistance": "1.1km",
    "estimatedTime": "3 小時",
    "targetVibe": "dessert",
    "stops": [
      {
        "id": "nb_bq_1",
        "name": "Merci Cafe (板橋老宅早午餐始祖)",
        "tag": "站點 1 • 歐風古董花草",
        "rating": 4.7,
        "price": "$$",
        "address": "新北市板橋區新民街7巷17號",
        "highlight": "板橋最經典老宅咖啡，滿滿乾燥花與古董家具，可頌早午餐與特調咖啡。",
        "featureTags": [
          "歐風老物",
          "人氣早午餐",
          "植栽圍繞"
        ],
        "signatureCoffee": "小山園抹茶咖啡拿鐵",
        "signatureDessert": "Merci 特製招牌可頌塔",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_bq_2",
        "name": "點點甜甜 Ten Ten Den Den",
        "tag": "站點 2 • 新北最強戚風蛋糕",
        "rating": 4.8,
        "price": "$$",
        "address": "新北市板橋區光正街45巷2弄2號",
        "highlight": "隱身民宅小巷，以極致濕潤戚風蛋糕與溫熱手沖風靡全台甜點控。",
        "featureTags": [
          "神級戚風",
          "抹茶控必訪",
          "巷弄隱密"
        ],
        "signatureCoffee": "日曬耶加雪菲淺焙",
        "signatureDessert": "京都丸久小山園抹茶戚風",
        "sockets": "無插座",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_bq_3",
        "name": "晴空樹 咖啡日常所",
        "tag": "站點 3 • 貓咪陪伴靜謐角落",
        "rating": 4.7,
        "price": "$$",
        "address": "新北市板橋區文化路一段",
        "highlight": "超溫順店貓在木椅上曬太陽，提供不限時長桌與插座，是板橋在地遊牧私藏。",
        "featureTags": [
          "親人店貓",
          "保證不限時",
          "木質桌椅"
        ],
        "signatureCoffee": "冰滴冷萃曼特寧",
        "signatureDessert": "厚烤海鹽焦糖吐司",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "nb_ximen_heritage",
    "title": "台北西門町與艋舺老城日系珈琲館",
    "island": "cold_brew",
    "islandName": "北邶冷萃島",
    "city": "台北市",
    "district": "萬華區西門町",
    "vibe": "虹吸咖啡 ➔ 昭和時代 ➔ 磨石子老樓 ➔ 復古黑膠",
    "totalDistance": "1.0km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "nb_xm_1",
        "name": "蜂大咖啡 (成立於 1956 年)",
        "tag": "站點 1 • 六十年虹吸老店",
        "rating": 4.5,
        "price": "$",
        "address": "台北市萬華區成都路42號",
        "highlight": "台北現存最悠久老派咖啡館之一，門口大玻璃罐裝滿合桃酥與合桃糕。",
        "featureTags": [
          "一甲子老字號",
          "虹吸老咖啡",
          "老派台味西點"
        ],
        "signatureCoffee": "老派綜合曼巴咖啡 (虹吸)",
        "signatureDessert": "合桃酥 / 雞鮑酥",
        "sockets": "無插座",
        "timeLimit": "客滿限2小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_xm_2",
        "name": "南美咖啡 (成都本店)",
        "tag": "站點 2 • 經典手工濾滴",
        "rating": 4.6,
        "price": "$$",
        "address": "台北市萬華區成都路44號",
        "highlight": "緊鄰蜂大的另一家歷史名店，自選生豆現場熱風現烘，老紳士氣質滿點。",
        "featureTags": [
          "老紳士服務",
          "現烘咖啡豆",
          "懷舊氛圍"
        ],
        "signatureCoffee": "南美特調曼特寧",
        "signatureDessert": "古早味起司蛋糕",
        "sockets": "無插座",
        "timeLimit": "平日不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_xm_3",
        "name": "町·記憶咖啡 (Cho Cafe)",
        "tag": "站點 3 • 世界烘豆冠軍所",
        "rating": 4.8,
        "price": "$$",
        "address": "台北市萬華區昆明街113號",
        "highlight": "世界烘豆大賽冠軍創立，紅磚老屋融合頂尖感官杯測風味，老城中的世界級滋味。",
        "featureTags": [
          "世界冠軍手沖",
          "紅磚老屋",
          "風味杯測輪"
        ],
        "signatureCoffee": "冠軍配方藝妓手沖",
        "signatureDessert": "宇治抹茶生乳酪",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "nb_keelung_rain",
    "title": "基隆雨都港邊防空洞與海景咖啡",
    "island": "cold_brew",
    "islandName": "北邶冷萃島",
    "city": "基隆市",
    "district": "仁愛區 / 中山區",
    "vibe": "港灣海風 ➔ 窄梯防空洞 ➔ 舊海關倉庫 ➔ 雨夜咖啡",
    "totalDistance": "1.5km",
    "estimatedTime": "3.5 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "nb_kl_1",
        "name": "丸角自轉生活咖啡 (雨都老字號)",
        "tag": "站點 1 • 單車文青發祥地",
        "rating": 4.7,
        "price": "$$",
        "address": "基隆市仁愛區孝二路28號",
        "highlight": "基隆最早推廣自家焙煎的代表名店，必吃甜不辣香腸熱壓三明治配深焙咖啡。",
        "featureTags": [
          "基隆代表",
          "在地甜不辣三明治",
          "自家烘焙"
        ],
        "signatureCoffee": "丸角特調冰滴",
        "signatureDessert": "吉古拉熱壓黑豬肉三明治",
        "sockets": "部分靠牆",
        "timeLimit": "平日不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_kl_2",
        "name": "虎仔山 1973 眺海咖啡",
        "tag": "站點 2 • 俯瞰基隆全港",
        "rating": 4.6,
        "price": "$$$",
        "address": "基隆市中山區中山二路65巷",
        "highlight": "位於地標 KEELUNG 字母正下方，白天看郵輪進港，雨夜看橘黃碼頭燈火。",
        "featureTags": [
          "百萬海港夜景",
          "地標正下方",
          "郵輪進出港"
        ],
        "signatureCoffee": "海風鹹奶蓋冰美式",
        "signatureDessert": "黑糖鬆餅佐冰淇淋",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": true
      },
      {
        "id": "nb_kl_3",
        "name": "Eddie's Cafe Et Tiramisu",
        "tag": "站點 3 • 傳奇大人味提拉米蘇",
        "rating": 4.9,
        "price": "$$",
        "address": "基隆市仁愛區華四街25號",
        "highlight": "隱身住宅區斜坡上，老闆親手現做全台封神級提拉米蘇，浸潤濃縮咖啡酒香。",
        "featureTags": [
          "全台最強提拉米蘇",
          "職人手沖",
          "隱密安靜"
        ],
        "signatureCoffee": "肯亞 AA 手沖",
        "signatureDessert": "現做神級義式提拉米蘇",
        "sockets": "部分靠牆",
        "timeLimit": "平日不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "nb_taoyuan_daxi",
    "title": "桃園大溪老茶廠與木藝老宅茶咖",
    "island": "cold_brew",
    "islandName": "北邶冷萃島",
    "city": "桃園市",
    "district": "大溪區",
    "vibe": "藍窗製茶 ➔ 木藝木工香 ➔ 老街天井 ➔ 慢時光手沖",
    "totalDistance": "2.1km",
    "estimatedTime": "3.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "nb_ty_1",
        "name": "大溪老茶廠 (藍窗製茶古蹟)",
        "tag": "站點 1 • 藍灰老窗風雅",
        "rating": 4.6,
        "price": "$$",
        "address": "桃園市大溪區新峰里1水井13-2號",
        "highlight": "日治時期製茶工廠，經典大溪藍木窗與乾燥萎凋架，茶香沉靜迷人。",
        "featureTags": [
          "百年歷史茶廠",
          "文青藍窗",
          "茶咖共賞"
        ],
        "signatureCoffee": "冷萃蜜香紅茶 / 莊園濾掛",
        "signatureDessert": "甘醇蜜香紅茶戚風",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_ty_2",
        "name": "草店尾事務所 (大溪老街隱密)",
        "tag": "站點 2 • 木藝天井老店",
        "rating": 4.8,
        "price": "$$",
        "address": "桃園市大溪區草店尾一巷一號",
        "highlight": "穿過迷宮般的石板小徑才能抵達的老屋，手沖單品與手工焦糖布丁極受好評。",
        "featureTags": [
          "老巷迷宮",
          "焦糖布丁",
          "不限時溫暖"
        ],
        "signatureCoffee": "哥倫比亞厭氧日曬",
        "signatureDessert": "濃郁昭和焦糖布丁",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "nb_hsinchu_moat",
    "title": "新竹護城河與東門市場夜間跳島",
    "island": "cold_brew",
    "islandName": "北邶冷萃島",
    "city": "新竹市",
    "district": "東區護城河 / 東門市場",
    "vibe": "綠樹水圳 ➔ 科技新貴充電 ➔ 舊菜市場老攤 ➔ 閣樓微醺",
    "totalDistance": "900m",
    "estimatedTime": "3 小時",
    "targetVibe": "nomad",
    "stops": [
      {
        "id": "nb_hc_1",
        "name": "GB5 用心好咖啡 (護城河畔)",
        "tag": "站點 1 • 義式拉花殿堂",
        "rating": 4.7,
        "price": "$$",
        "address": "新竹市東區興南街",
        "highlight": "拉花冠軍與義式濃縮名店，座落在安靜的巷弄綠意中，工程師下班解壓勝地。",
        "featureTags": [
          "神級拉花",
          "義式狂熱",
          "極致醇厚"
        ],
        "signatureCoffee": "微甜小白咖啡 (Flat White)",
        "signatureDessert": "義式提拉米蘇杯",
        "sockets": "部分靠牆",
        "timeLimit": "平日不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_hc_2",
        "name": "暗室微光 Cafe in the Dark",
        "tag": "站點 2 • 溫潤暖木遊牧所",
        "rating": 4.8,
        "price": "$$",
        "address": "新竹市東區勝利路97號",
        "highlight": "木質長桌、充足插座與暖調昏黃燈光，新竹遠端工作者最愛的秘密基地。",
        "featureTags": [
          "插座充足",
          "長桌工作友善",
          "深焙手沖"
        ],
        "signatureCoffee": "暗室手沖特調配方",
        "signatureDessert": "熱烤伯爵茶磅蛋糕",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "nb_hc_3",
        "name": "珈琲 肆樓 (東門市場三樓)",
        "tag": "站點 3 • 老市場閣樓夜間咖啡",
        "rating": 4.9,
        "price": "$$",
        "address": "新竹市東區大同路86號東門市場3樓",
        "highlight": "隱身在深夜傳統市場閣樓，鐵捲門後的溫暖秘密咖啡館，開到午夜。",
        "featureTags": [
          "市場密室",
          "深夜營業",
          "老物氛圍"
        ],
        "signatureCoffee": "酒香浸潤冰萃",
        "signatureDessert": "鹽之花焦糖布丁",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": true
      }
    ]
  },
  {
    "id": "nb_sanxia_river",
    "title": "新北三峽老街水岸溪畔老藍染咖啡",
    "island": "cold_brew",
    "islandName": "北邶冷萃島",
    "city": "新北市",
    "district": "三峽區",
    "vibe": "紅磚拱廊 ➔ 藍染風雅 ➔ 水岸聽溪 ➔ 舒活牛角",
    "totalDistance": "800m",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "nb_sx_1",
        "name": "庶民美術館 (老宅二樓水岸)",
        "tag": "站點 1 • 藝術家私房茶咖",
        "rating": 4.8,
        "price": "$$",
        "address": "新北市三峽區民權街110號",
        "highlight": "藝術家吳冠德老宅，二樓大陽台遠眺三峽溪，老木桌與手捏陶杯極致優雅。",
        "featureTags": [
          "水岸景觀",
          "藝術家老宅",
          "手捏陶器"
        ],
        "signatureCoffee": "慢火烘焙深單品",
        "signatureDessert": "手作天然桂花糕",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "nb_sx_2",
        "name": "怡客紅磚咖啡 (老拱廊時光)",
        "tag": "站點 2 • 紅磚巴洛克立面",
        "rating": 4.5,
        "price": "$",
        "address": "新北市三峽區民權街老街內",
        "highlight": "紅磚拱廊下的開闊座席，配搭現烤原味金牛角，享受老街熱絡人情味。",
        "featureTags": [
          "紅磚拱廊",
          "平價充電",
          "金牛角搭配"
        ],
        "signatureCoffee": "經典美式咖啡 / 莊園拿鐵",
        "signatureDessert": "外酥內香原味金牛角",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "cb_qinmei",
    "title": "台中勤美草悟道自烘巨匠美學聚落",
    "island": "pour_over",
    "islandName": "中盅手沖島",
    "city": "台中市",
    "district": "西區勤美草悟道",
    "vibe": "綠園道 ➔ 冠軍自烘 ➔ 極簡清水模 ➔ 玻璃天井採光",
    "totalDistance": "1.2km",
    "estimatedTime": "3.5 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "cb_qm_1",
        "name": "The Factory Mojocoffee",
        "tag": "站點 1 • 台中精品咖啡教父",
        "rating": 4.8,
        "price": "$$",
        "address": "台中市西區精誠六街22號",
        "highlight": "二十年歷史老牌精品教父，純白建築大片草坪，世界評審級嚴選產地生豆。",
        "featureTags": [
          "台灣精品先驅",
          "草坪玻璃屋",
          "專業杯測室"
        ],
        "signatureCoffee": "波旁種厭氧日曬手沖",
        "signatureDessert": "經典重乳酪蛋糕",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "cb_qm_2",
        "name": "Solidbean Coffee Roasters",
        "tag": "站點 2 • 精準硬核烘豆所",
        "rating": 4.7,
        "price": "$$",
        "address": "台中市西區精誠三街28號",
        "highlight": "專注單品手沖與咖啡啤酒跨界，北歐風格乾淨明亮，辦公敲鍵盤極佳氛圍。",
        "featureTags": [
          "硬核烘豆",
          "氮氣咖啡",
          "北歐極簡"
        ],
        "signatureCoffee": "啤酒花氮氣冷萃 (非酒精)",
        "signatureDessert": "法式現烤可麗露",
        "sockets": "多數座位",
        "timeLimit": "平日不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "cb_qm_3",
        "name": "CJSJ 法式甜點概念店 (茶咖聯乘)",
        "tag": "站點 3 • 米其林三星甜點",
        "rating": 4.6,
        "price": "$$$",
        "address": "台中市西區向上路一段79巷72號",
        "highlight": "法國米其林三星主廚親自操刀，宛如藝術品的高階法式甜點搭配極致手沖。",
        "featureTags": [
          "米其林法式甜點",
          "藝術品造型",
          "高質感約會"
        ],
        "signatureCoffee": "肯亞微批次水洗手沖",
        "signatureDessert": "盤飾黑櫻桃巧克力慕斯",
        "sockets": "無插座",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "cb_shenji",
    "title": "台中審計新村老宿舍手作甜點跳島",
    "island": "pour_over",
    "islandName": "中盅手沖島",
    "city": "台中市",
    "district": "西區審計新村",
    "vibe": "木造宿舍 ➔ 老泡芙 ➔ 淺焙手沖 ➔ 週末創意市集",
    "totalDistance": "750m",
    "estimatedTime": "2.5 小時",
    "targetVibe": "dessert",
    "stops": [
      {
        "id": "cb_sj_1",
        "name": "旅禾泡芙之家 (審計旗艦店)",
        "tag": "站點 1 • 摩艾泡芙熱潮",
        "rating": 4.6,
        "price": "$",
        "address": "台中市西區民生路358號",
        "highlight": "現烤脆皮滿滿爆漿卡士達，搭配特調美式咖啡，性價比極高的解饞首選。",
        "featureTags": [
          "爆漿泡芙",
          "拍照熱點",
          "排隊人氣"
        ],
        "signatureCoffee": "冰搖黑咖啡",
        "signatureDessert": "北海道生乳酥脆泡芙",
        "sockets": "無插座",
        "timeLimit": "客滿限1小時",
        "quietLevel": "熱鬧聚會",
        "ergonomics": "戶外露天立飲",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "cb_sj_2",
        "name": "成真咖啡 (審計審創店)",
        "tag": "站點 2 • 舒芙蕾厚鬆餅",
        "rating": 4.7,
        "price": "$$",
        "address": "台中市西區民生路368巷",
        "highlight": "世界冠軍咖啡師打造的創意特調，蓬鬆如雲朵般的現烤雙層舒芙蕾。",
        "featureTags": [
          "冠軍特調",
          "爆漿舒芙蕾",
          "老宿舍二樓"
        ],
        "signatureCoffee": "杜鵑 (洛神+白桃+義式濃縮)",
        "signatureDessert": "熔岩焦糖舒芙蕾厚鬆餅",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "cb_taichung_oldtown",
    "title": "台中中區舊城綠川與昭和老布莊咖啡",
    "island": "pour_over",
    "islandName": "中盅手沖島",
    "city": "台中市",
    "district": "中區舊城區",
    "vibe": "綠川水岸 ➔ 昭和眼科 ➔ 舊鐵道倉庫 ➔ 老木梯書香",
    "totalDistance": "1.3km",
    "estimatedTime": "3 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "cb_ot_1",
        "name": "宮原眼科 (醉月樓沙龍)",
        "tag": "站點 1 • 歷史紅磚奇蹟",
        "rating": 4.7,
        "price": "$$$",
        "address": "台中市中區中山路20號",
        "highlight": "紅磚與挑高天窗圖書館震撼視覺，二樓沙龍提供優雅手沖咖啡與全套經典點心。",
        "featureTags": [
          "古蹟修復",
          "哈利波特圖書館",
          "極致視覺"
        ],
        "signatureCoffee": "日出產地手沖單品",
        "signatureDessert": "巨無霸經典乳酪冰淇淋拼盤",
        "sockets": "無插座",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "cb_ot_2",
        "name": "Fleet Street 艦隊街咖啡",
        "tag": "站點 2 • 點咖啡送早餐早鳥",
        "rating": 4.8,
        "price": "$",
        "address": "台中市中區民族路24號",
        "highlight": "模仿日本名古屋喫茶文化，早上點一杯黑咖啡即免費贈送現烤厚片吐司！",
        "featureTags": [
          "點咖啡送早餐",
          "插座充足",
          "舊城文青"
        ],
        "signatureCoffee": "手沖耶加雪菲 / 美式大杯",
        "signatureDessert": "現烤奶油紅豆厚吐司",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "cb_ot_3",
        "name": "中央書局 (二樓文化沙龍)",
        "tag": "站點 3 • 台灣文化發祥老店",
        "rating": 4.9,
        "price": "$$",
        "address": "台中市中區中正路125號",
        "highlight": "建於 1927 年的台灣文化沙龍，安靜舒適的大片採光窗，歷史作家私房料理。",
        "featureTags": [
          "百年書店",
          "不限時工作",
          "文人套餐"
        ],
        "signatureCoffee": "中央典藏深烘焙",
        "signatureDessert": "古早味海綿老蛋糕",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "cb_changhua_hospital",
    "title": "彰化舊城鐵道與紅磚老醫院跳島",
    "island": "pour_over",
    "islandName": "中盅手沖島",
    "city": "彰化縣",
    "district": "彰化市舊城區",
    "vibe": "扇形車庫 ➔ 舊婦產科醫院 ➔ 八卦山手沖 ➔ 貓咪陪伴",
    "totalDistance": "1.0km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "cb_ch_1",
        "name": "穩定飛行光線 (舊糕餅老樓)",
        "tag": "站點 1 • 四層樓老物迷宮",
        "rating": 4.8,
        "price": "$$",
        "address": "彰化市永樂街44巷2號",
        "highlight": "穿過防火巷發現的四層樓老宅，滿滿古董玩具、黑膠與深焙手沖香氣。",
        "featureTags": [
          "四層樓老物",
          "古董黑膠",
          "老巷探險"
        ],
        "signatureCoffee": "自烘深焙曼巴 / 西西里氣泡",
        "signatureDessert": "大人味威士忌布丁",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "cb_ch_2",
        "name": "瘦子咖啡 (Skinny Cafe)",
        "tag": "站點 2 • 彰化在地外帶傳奇",
        "rating": 4.7,
        "price": "$",
        "address": "彰化市光復路157號",
        "highlight": "自家精選生豆小量現烘，提供平價而高品質的單品手沖，在地人早晨能量來源。",
        "featureTags": [
          "平價冠軍",
          "自家現烘",
          "親切人情味"
        ],
        "signatureCoffee": "水洗耶加雪菲極淺焙",
        "signatureDessert": "現烤手工司康",
        "sockets": "部分靠牆",
        "timeLimit": "平日不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "cb_lukang_courtyard",
    "title": "彰化鹿港古鎮紅磚老街天井咖啡",
    "island": "pour_over",
    "islandName": "中盅手沖島",
    "city": "彰化縣",
    "district": "鹿港鎮",
    "vibe": "古井九曲巷 ➔ 磨石子天井 ➔ 麵茶特調 ➔ 老木窗光影",
    "totalDistance": "1.2km",
    "estimatedTime": "3 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "cb_lk_1",
        "name": "米弎豆 Misato (日式茶咖)",
        "tag": "站點 1 • 九州小判餅與茶香",
        "rating": 4.7,
        "price": "$",
        "address": "彰化縣鹿港鎮文開路32巷24號",
        "highlight": "日本老闆娘將道地鹿兒島烤小判餅帶來鹿港，現烤酥脆外皮爆漿紅豆抹茶。",
        "featureTags": [
          "日式小判餅",
          "現烤酥脆",
          "古鎮日風"
        ],
        "signatureCoffee": "靜岡抹茶咖啡拿鐵",
        "signatureDessert": "現烤小判餅 (紅豆/芋頭)",
        "sockets": "無插座",
        "timeLimit": "客滿限1小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "文青復古沙發(矮几)",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "cb_lk_2",
        "name": "LeeLi's (鹿港工業老洋樓)",
        "tag": "站點 2 • 鹿港在地食材法式甜點",
        "rating": 4.8,
        "price": "$$",
        "address": "彰化縣鹿港鎮興化街40-1號",
        "highlight": "結合鹿港麵茶、牛舌餅創作出令人驚豔的現代咖啡飲品，空間極為挑高舒適。",
        "featureTags": [
          "麵茶創新特調",
          "極大挑高空間",
          "遠端工作友善"
        ],
        "signatureCoffee": "老街麵茶海鹽拿鐵",
        "signatureDessert": "鹿港牛舌餅千層派",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "cb_nantou_puli",
    "title": "南投埔里山城山泉水精品手沖漫遊",
    "island": "pour_over",
    "islandName": "中盅手沖島",
    "city": "南投縣",
    "district": "埔里鎮",
    "vibe": "清澈甘泉 ➔ 茭白筍田 ➔ 陶藝工坊 ➔ 慢火手沖",
    "totalDistance": "1.6km",
    "estimatedTime": "3 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "cb_pl_1",
        "name": "Feeling18 巧克力工房 (木輪咖啡)",
        "tag": "站點 1 • 生巧克力與義式",
        "rating": 4.6,
        "price": "$$",
        "address": "南投縣埔里鎮慈恩街20號",
        "highlight": "全台知名的生巧克力發祥地，搭配微苦義式濃縮與甘泉手沖，滋味絕配。",
        "featureTags": [
          "生巧克力冠軍",
          "現烤木輪蛋糕",
          "人氣爆棚"
        ],
        "signatureCoffee": "埔里甘泉冰滴咖啡",
        "signatureDessert": "85% 醇黑生巧克力拼盤",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "cb_pl_2",
        "name": "有田尋常所 (埔里田園慢生活)",
        "tag": "站點 2 • 稻田天窗放空",
        "rating": 4.9,
        "price": "$$",
        "address": "南投縣埔里鎮南環路",
        "highlight": "環繞在翠綠茭白筍田間的木造玻璃屋，使用埔里甘泉沖煮淺焙單品。",
        "featureTags": [
          "稻田景觀",
          "山泉水沖煮",
          "極致放鬆"
        ],
        "signatureCoffee": "衣索比亞花香慢萃手沖",
        "signatureDessert": "百香果生乳酪塔",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "cb_sun_moon_lake",
    "title": "南投日月潭水社碼頭湖畔觀山咖啡",
    "island": "pour_over",
    "islandName": "中盅手沖島",
    "city": "南投縣",
    "district": "魚池鄉日月潭",
    "vibe": "波光粼粼 ➔ 湖面晨霧 ➔ 台茶18號 ➔ 碼頭木棧道",
    "totalDistance": "1.5km",
    "estimatedTime": "3 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "cb_sml_1",
        "name": "蠻荒咖啡 Desolate Coffee",
        "tag": "站點 1 • 魚池最美全白玻璃屋",
        "rating": 4.7,
        "price": "$$$",
        "address": "南投縣魚池鄉文化巷41號",
        "highlight": "全透明三層樓玻璃建築，採光與遠山視野極為震撼，自家烘焙咖啡極佳。",
        "featureTags": [
          "全白玻璃屋",
          "山景第一排",
          "網美必訪"
        ],
        "signatureCoffee": "日月潭紅玉紅茶拿鐵 / 耶加手沖",
        "signatureDessert": "主廚特製抹茶生乳酪",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "cb_sml_2",
        "name": "先得月 Tea Cafe (湖景露台)",
        "tag": "站點 2 • 懸空眺望湖心",
        "rating": 4.8,
        "price": "$$$",
        "address": "南投縣魚池鄉中興路",
        "highlight": "面朝整片日月潭靜謐湖水，微風拂面，一邊喝手沖一邊看扁舟劃過水面。",
        "featureTags": [
          "湖景零距離",
          "大自然風光",
          "露台座位"
        ],
        "signatureCoffee": "先得月冷淬紅玉美式",
        "signatureDessert": "阿薩姆紅茶提拉米蘇",
        "sockets": "無插座",
        "timeLimit": "客滿限2小時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "cb_miaoli_nanzhuang",
    "title": "苗栗南庄山林幽靜古宅柴燒咖啡",
    "island": "pour_over",
    "islandName": "中盅手沖島",
    "city": "苗栗縣",
    "district": "南庄鄉",
    "vibe": "桂花清香 ➔ 山林溪谷 ➔ 柴燒手作 ➔ 檜木芬多精",
    "totalDistance": "1.8km",
    "estimatedTime": "3.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "cb_nz_1",
        "name": "山度窯烤麵包與柴燒咖啡",
        "tag": "站點 1 • 深山柴火香氣",
        "rating": 4.8,
        "price": "$$",
        "address": "苗栗縣南庄鄉蓬萊村11鄰",
        "highlight": "深山中柴燒現烤全麥堅果麵包，配上一杯炭香手沖黑咖啡，森林氣息滿滿。",
        "featureTags": [
          "柴燒窯烤",
          "森林秘境",
          "全麥堅果"
        ],
        "signatureCoffee": "炭火深烘焙山泉手沖",
        "signatureDessert": "剛出爐肉桂核桃窯烤麵包",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "cb_nz_2",
        "name": "桂花巷水汴頭老茶咖",
        "tag": "站點 2 • 洗衫坑旁老時光",
        "rating": 4.5,
        "price": "$",
        "address": "苗栗縣南庄鄉中正路巷內",
        "highlight": "古老洗衫坑旁的木質座席，特調南庄手工桂花釀拿鐵，清香微甜。",
        "featureTags": [
          "桂花釀特調",
          "水汴頭古蹟",
          "客家老街"
        ],
        "signatureCoffee": "南庄手作桂花蜜拿鐵",
        "signatureDessert": "手工桂花冰鎮湯圓",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "cb_miaoli_sanyi",
    "title": "苗栗三義木雕藝術村茶咖隱密庭園",
    "island": "pour_over",
    "islandName": "中盅手沖島",
    "city": "苗栗縣",
    "district": "三義鄉",
    "vibe": "樟木飄香 ➔ 舊山線鐵道 ➔ 綠苔石階 ➔ 陶藝杯品飲",
    "totalDistance": "1.4km",
    "estimatedTime": "3 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "cb_sy_1",
        "name": "青松自在 (舊山線鐵道景觀)",
        "tag": "站點 1 • 龍騰斷橋旁木屋",
        "rating": 4.6,
        "price": "$$",
        "address": "苗栗縣三義鄉龍騰村60號",
        "highlight": "落地玻璃窗面對滿山綠意，透明地板下方即是潺潺溪流，安靜度過午後。",
        "featureTags": [
          "玻璃地板溪流",
          "鐵道景觀",
          "綠意盎然"
        ],
        "signatureCoffee": "自在冰滴咖啡",
        "signatureDessert": "手工香草冰淇淋鬆餅",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "cb_sy_2",
        "name": "漫步雲端 森林城堡咖啡",
        "tag": "站點 2 • 義大利羅密歐城堡",
        "rating": 4.5,
        "price": "$$$",
        "address": "苗栗縣三義鄉雙潭村崩山下22號",
        "highlight": "紅磚義大利古堡隱藏在雲霧山林中，小溪流淌過庭院，宛如童話夢境。",
        "featureTags": [
          "紅磚城堡",
          "山嵐雲海",
          "溪畔步道"
        ],
        "signatureCoffee": "雲端手沖單品配方",
        "signatureDessert": "熱烤蘋果派佐香草醬",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "cb_taichung_yizhong",
    "title": "台中一中水仙宮日系老屋昭和布丁",
    "island": "pour_over",
    "islandName": "中盅手沖島",
    "city": "台中市",
    "district": "北區一中商圈周邊",
    "vibe": "學生熱鬧 ➔ 轉角老木門 ➔ 濃郁大人味布丁 ➔ 復古黑膠",
    "totalDistance": "900m",
    "estimatedTime": "2.5 小時",
    "targetVibe": "dessert",
    "stops": [
      {
        "id": "cb_yz_1",
        "name": "好豆堂商號 (老宅手作)",
        "tag": "站點 1 • 豆花與深焙拿鐵奇遇",
        "rating": 4.8,
        "price": "$",
        "address": "台中市北區美德街",
        "highlight": "自家非基改濃豆漿熬煮鹽滷豆花，意外與現磨黑咖啡搭配出極致清爽感。",
        "featureTags": [
          "鹽滷豆花",
          "豆乳拿鐵",
          "老宅日常"
        ],
        "signatureCoffee": "手工極濃豆乳冰拿鐵",
        "signatureDessert": "三種配料手作黑糖豆花",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "cb_yz_2",
        "name": "喫茶 月滿 (昭和大人味)",
        "tag": "站點 2 • 靜謐日系喫茶館",
        "rating": 4.9,
        "price": "$$",
        "address": "台中市北區三民路三段巷內",
        "highlight": "完全隔絕一中街喧囂的昭和祕境，深焙虹吸咖啡與帶點苦甜酒香的硬布丁。",
        "featureTags": [
          "昭和喫茶",
          "苦甜焦糖布丁",
          "極度安靜"
        ],
        "signatureCoffee": "虹吸萃取極深焙曼特寧",
        "signatureDessert": "蘭姆酒香焦糖硬布丁",
        "sockets": "多數座位",
        "timeLimit": "平日不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "sb_tainan_west",
    "title": "台南中西區巷弄磨石子天井探險",
    "island": "sun_dried",
    "islandName": "南楠生晒果島",
    "city": "台南市",
    "district": "中西區",
    "vibe": "蜿蜒古巷 ➔ 磨石子老階梯 ➔ 暖陽天井 ➔ 神級布丁",
    "totalDistance": "850m",
    "estimatedTime": "3 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "sb_tn_1",
        "name": "窄門咖啡 (寬度僅 38 公分的傳奇入口)",
        "tag": "站點 1 • 穿越百年時空夾縫",
        "rating": 4.6,
        "price": "$$",
        "address": "台南市中西區南門路67號2樓",
        "highlight": "全台灣最窄的咖啡館入口，側身穿過窄巷上樓，木窗正對全台首學孔廟。",
        "featureTags": [
          "38公分入口",
          "孔廟景觀",
          "老宅木地板"
        ],
        "signatureCoffee": "窄門特調冰滴咖啡",
        "signatureDessert": "伯爵茶重乳酪",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "sb_tn_2",
        "name": "StableNice BLDG. 原印台南",
        "tag": "站點 2 • 舊印刷廠改建現代美學",
        "rating": 4.8,
        "price": "$$",
        "address": "台南市中西區南寧街83巷9號",
        "highlight": "五十年老透天打通天井，結合獨立出版、選物與專業自烘咖啡，質感爆棚。",
        "featureTags": [
          "天井採光",
          "老印刷機",
          "冠軍手沖"
        ],
        "signatureCoffee": "哥斯大黎加蜜處理手沖",
        "signatureDessert": "三溫糖黑糖鹽之花焦糖布丁",
        "sockets": "全座皆有",
        "timeLimit": "平日不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "sb_tn_3",
        "name": "秘氏咖啡 (香港六零年代九龍城寨)",
        "tag": "站點 3 • 懷舊電影場景微醺",
        "rating": 4.7,
        "price": "$$",
        "address": "台南市中西區國華街三段123-160號 (永樂市場二樓)",
        "highlight": "隱藏在永樂市場二樓老閣樓，復古紅綠花磚與王家衛電影色調，手沖水準極高。",
        "featureTags": [
          "永樂市場二樓",
          "王家衛風格",
          "手沖專門店"
        ],
        "signatureCoffee": "巴拿馬花蝴蝶極淺焙",
        "signatureDessert": "古早味烘烤烤布蕾",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "文青復古沙發(矮几)",
        "hasCatOrDog": true,
        "isMidnight": true
      }
    ]
  },
  {
    "id": "sb_shennong_street",
    "title": "台南神農街紅燈籠與深夜微醺跳島",
    "island": "sun_dried",
    "islandName": "南楠生晒果島",
    "city": "台南市",
    "district": "中西區神農街",
    "vibe": "古廟燈籠 ➔ 木板格柵 ➔ 深夜微醺咖啡 ➔ 巷貓巡查",
    "totalDistance": "600m",
    "estimatedTime": "2.5 小時",
    "targetVibe": "midnight",
    "stops": [
      {
        "id": "sb_sn_1",
        "name": "沃隼釀造 / 咖啡實驗室",
        "tag": "站點 1 • 精釀與冷萃融合",
        "rating": 4.7,
        "price": "$$",
        "address": "台南市中西區神農街108號",
        "highlight": "百年木造老街屋內的精釀生啤與低溫冷萃實驗，昏黃老燈光極有韻味。",
        "featureTags": [
          "精釀生啤",
          "老街屋天窗",
          "深夜微醺"
        ],
        "signatureCoffee": "啤酒花浸潤冰萃冷滴",
        "signatureDessert": "手作黑麥脆餅佐起司",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": true
      },
      {
        "id": "sb_sn_2",
        "name": "太古 101 Bar & Cafe",
        "tag": "站點 2 • 復古工業老靈魂",
        "rating": 4.6,
        "price": "$$$",
        "address": "台南市中西區神農街101號",
        "highlight": "整棟保留斑駁老紅磚與復古皮革沙發，開到深夜的咖啡調酒與老爵士樂。",
        "featureTags": [
          "神農街指標",
          "皮沙發老靈魂",
          "開到凌晨2點"
        ],
        "signatureCoffee": "Espresso Tonic 濃縮氣泡通寧",
        "signatureDessert": "焦糖香蕉巧克力磅蛋糕",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "文青復古沙發(矮几)",
        "hasCatOrDog": false,
        "isMidnight": true
      }
    ]
  },
  {
    "id": "sb_kaohsiung_yancheng",
    "title": "高雄鹽埕舊城冷調工業與冰滴跳島",
    "island": "sun_dried",
    "islandName": "南楠生晒果島",
    "city": "高雄市",
    "district": "鹽埕區",
    "vibe": "大勇路 ➔ 舊堀江五金行 ➔ 老倉庫冷調 ➔ 慢萃冰滴",
    "totalDistance": "1.1km",
    "estimatedTime": "3 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "sb_kh_1",
        "name": "元菲咖啡 (鹽埕老烘焙所)",
        "tag": "站點 1 • 鹽埕五金街低調巨匠",
        "rating": 4.8,
        "price": "$$",
        "address": "高雄市鹽埕區大公路巷內",
        "highlight": "沒有浮誇裝潢，純粹靠老闆精準火候烘焙全球頂級莊園豆，在地老饕私藏。",
        "featureTags": [
          "硬核生豆選品",
          "極致火候",
          "老鹽埕低調"
        ],
        "signatureCoffee": "衣索比亞古吉日曬 G1",
        "signatureDessert": "手作香草生乳捲",
        "sockets": "部分靠牆",
        "timeLimit": "平日不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "sb_kh_2",
        "name": "廢墟 Bar / 咖啡實驗室",
        "tag": "站點 2 • 舊戲院紅磚挑高廢墟",
        "rating": 4.7,
        "price": "$$",
        "address": "高雄市鹽埕區瀨南街",
        "highlight": "舊鹽埕廢棄戲院改建，保留天花板崩塌形成的天然日光天井，粗獷美學。",
        "featureTags": [
          "廢墟美學",
          "陽光天井",
          "冷萃專門"
        ],
        "signatureCoffee": "慢速低溫冰滴曼特寧",
        "signatureDessert": "炙燒起司蛋糕",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "sb_hamasen_pier2",
    "title": "高雄哈瑪星駁二海風日落咖啡調酒",
    "island": "sun_dried",
    "islandName": "南楠生晒果島",
    "city": "高雄市",
    "district": "鼓山區哈瑪星 / 駁二特區",
    "vibe": "輕軌水岸 ➔ 舊鐵道倉庫 ➔ 渡輪汽笛 ➔ 港灣夕陽拿鐵",
    "totalDistance": "1.3km",
    "estimatedTime": "3 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "sb_hm_1",
        "name": "書店喫茶 一二三亭 (日治大正古蹟)",
        "tag": "站點 1 • 百年料亭轉身文青所",
        "rating": 4.8,
        "price": "$$",
        "address": "高雄市鼓山區臨海一路5號2樓",
        "highlight": "興建於 1914 年的高級料亭，保留日式木桁架結構與舊書，安靜舒適的時光走廊。",
        "featureTags": [
          "大正百年古蹟",
          "木造屋架",
          "安靜工作友善"
        ],
        "signatureCoffee": "日式極深焙煎冰滴",
        "signatureDessert": "紅豆抹茶厚鬆餅",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "sb_hm_2",
        "name": "NOW & THEN by nybc (駁二倉庫)",
        "tag": "站點 2 • 美式挑高貨櫃咖啡",
        "rating": 4.6,
        "price": "$$$",
        "address": "高雄市鹽埕區大義街2號 (駁二大義倉庫C9-19)",
        "highlight": "紐約貝果名店進駐駁二舊倉庫，挑高兩層樓工業風，看大港橋旋轉最佳休憩點。",
        "featureTags": [
          "大港橋旁",
          "挑高工業風",
          "插座超齊全"
        ],
        "signatureCoffee": "冷萃黑咖啡 / 烤榛果拿鐵",
        "signatureDessert": "紐約經典肉桂糖貝果",
        "sockets": "多數座位",
        "timeLimit": "平日不限時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "sb_pingtung_shengli",
    "title": "屏東勝利星村日式將軍眷舍茶咖漫步",
    "island": "sun_dried",
    "islandName": "南楠生晒果島",
    "city": "屏東縣",
    "district": "屏東市勝利星村",
    "vibe": "榻榻米 ➔ 日式庭院 ➔ 台灣原鄉咖啡 ➔ 貓咪散步",
    "totalDistance": "950m",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "sb_pt_1",
        "name": "繫。本屋 (眷村獨立選書與咖啡)",
        "tag": "站點 1 • 將軍官舍溫潤書香",
        "rating": 4.9,
        "price": "$$",
        "address": "屏東縣屏東市青島街112號",
        "highlight": "全檜木日式黑瓦官舍，陽光穿過日式拉門灑在榻榻米上，在地選書與手沖。",
        "featureTags": [
          "榻榻米座席",
          "全檜木日式",
          "獨立選書"
        ],
        "signatureCoffee": "大武山原鄉有機手沖",
        "signatureDessert": "手作客家擂茶戚風蛋糕",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "sb_pt_2",
        "name": "御木軒 冰室與咖啡",
        "tag": "站點 2 • 昭和手作刨冰與拿鐵",
        "rating": 4.7,
        "price": "$$",
        "address": "屏東縣屏東市勝利路143號",
        "highlight": "眷村小木屋裡的日式老刨冰與昭和布丁，萌貓在院子花圃裡翻滾曬太陽。",
        "featureTags": [
          "昭和日式刨冰",
          "院子萌貓",
          "眷村花園"
        ],
        "signatureCoffee": "日曬蜜處理冰滴",
        "signatureDessert": "富士山抹茶刨冰佐紅豆布丁",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "sb_hengchun_oldtown",
    "title": "屏東恆春古城老磚慢調衝浪咖啡",
    "island": "sun_dried",
    "islandName": "南楠生晒果島",
    "city": "屏東縣",
    "district": "恆春鎮古城內",
    "vibe": "古城牆 ➔ 斑駁紅磚 ➔ 衝浪板 ➔ 港口茶拿鐵",
    "totalDistance": "800m",
    "estimatedTime": "2.5 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "sb_hc_1",
        "name": "波波廚房 Kitchen Swell (八十年公立產房)",
        "tag": "站點 1 • 恆春最美老屋地標",
        "rating": 4.8,
        "price": "$$$",
        "address": "屏東縣恆春鎮光明路55號",
        "highlight": "日治時期公立產房與糧食局倉庫，一樓現烤麵包與冰滴咖啡，二樓義法餐酒。",
        "featureTags": [
          "八十年老建築",
          "現烤麵包",
          "恆春地標"
        ],
        "signatureCoffee": "恆春在地港口茶拿鐵",
        "signatureDessert": "經典現烤海鹽可頌",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "sb_hc_2",
        "name": "樹夏飲事 (鳳凰樹下的玻璃石屋)",
        "tag": "站點 2 • 廢棄麻繩工廠奇蹟",
        "rating": 4.7,
        "price": "$$",
        "address": "屏東縣恆春鎮恆西路12-21號",
        "highlight": "巨大老鳳凰樹下的殘破水泥石牆與整面玻璃屋，陽光灑落的光影無比夢幻。",
        "featureTags": [
          "老鳳凰樹",
          "廢墟玻璃屋",
          "光影仙境"
        ],
        "signatureCoffee": "海鹽檸檬美式氣泡",
        "signatureDessert": "檸檬糖霜磅蛋糕",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "sb_kenting_ocean",
    "title": "屏東墾丁佳樂水眺海礁岩浪花咖啡",
    "island": "sun_dried",
    "islandName": "南楠生晒果島",
    "city": "屏東縣",
    "district": "滿州鄉佳樂水",
    "vibe": "太平洋浪花 ➔ 衝浪客避難 ➔ 漂流木桌椅 ➔ 椰影夕陽",
    "totalDistance": "2.0km",
    "estimatedTime": "3 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "sb_kt_1",
        "name": "Under Star Lab 草地餐桌實驗室",
        "tag": "站點 1 • 絕美海景大草坪",
        "rating": 4.7,
        "price": "$$$",
        "address": "屏東縣滿州鄉興海路33號",
        "highlight": "面朝湛藍太平洋的整片遼闊綠色草坪與巨大牧草捲，拍照與放空極品。",
        "featureTags": [
          "太平洋第一排",
          "大草坪牧草捲",
          "渡假首選"
        ],
        "signatureCoffee": "海風冷萃黑咖啡",
        "signatureDessert": "香橙提拉米蘇",
        "sockets": "無插座",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "sb_kt_2",
        "name": "海龜咖啡 SeaTurtle Cafe",
        "tag": "站點 2 • 萬里桐看海龜探頭",
        "rating": 4.8,
        "price": "$$",
        "address": "屏東縣恆春鎮萬里路18-3號",
        "highlight": "緊鄰萬里桐天然海灣，坐在堤防座位邊喝咖啡邊找浮潛客與野生海龜！",
        "featureTags": [
          "海龜出沒",
          "夕陽絕景",
          "海堤第一排"
        ],
        "signatureCoffee": "西西里檸檬冰咖啡",
        "signatureDessert": "現烤海龜肉桂捲",
        "sockets": "無插座",
        "timeLimit": "平日不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "sb_tainan_east_ncku",
    "title": "台南東區大學路成大榕樹林學人慢活",
    "island": "sun_dried",
    "islandName": "南楠生晒果島",
    "city": "台南市",
    "district": "東區成大商圈",
    "vibe": "百年老榕樹 ➔ 學人氣息 ➔ 不限時大長桌 ➔ 紅豆烤吐司",
    "totalDistance": "900m",
    "estimatedTime": "3 小時",
    "targetVibe": "nomad",
    "stops": [
      {
        "id": "sb_ncku_1",
        "name": "ORO 咖啡 (竹溪老字號)",
        "tag": "站點 1 • 台南老派早午餐指標",
        "rating": 4.7,
        "price": "$$",
        "address": "台南市東區竹溪街",
        "highlight": "清水模建築與落地綠竹，開闊木質空間與老派虹吸咖啡，深受教授學者喜愛。",
        "featureTags": [
          "清水模建築",
          "學人聚落",
          "老牌口碑"
        ],
        "signatureCoffee": "ORO 招牌綜合曼巴",
        "signatureDessert": "現烘法式可頌早午餐",
        "sockets": "多數座位",
        "timeLimit": "平日不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "sb_ncku_2",
        "name": "魚羊鮮豆 (成大青年店)",
        "tag": "站點 2 • 傳奇貝果與現煮拿鐵",
        "rating": 4.8,
        "price": "$",
        "address": "台南市東區東豐路275號",
        "highlight": "台南在地無人不知的傳奇小店，自選烘焙豆現點現壓，招牌生牛肉貝果是神話。",
        "featureTags": [
          "神級貝果",
          "高CP值拿鐵",
          "成大生活記憶"
        ],
        "signatureCoffee": "極厚重乳拿鐵",
        "signatureDessert": "招牌生牛肉起司貝果",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "sb_anping_canal",
    "title": "台南安平運河老洋行紅磚老屋咖啡",
    "island": "sun_dried",
    "islandName": "南楠生晒果島",
    "city": "台南市",
    "district": "安平區",
    "vibe": "運河倒影 ➔ 德記洋行 ➔ 樹屋光斑 ➔ 慢火烘豆",
    "totalDistance": "1.2km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "sb_ap_1",
        "name": "樹屋咖啡 (安平樹屋景區內)",
        "tag": "站點 1 • 穿梭百年榕樹氣根",
        "rating": 4.6,
        "price": "$$",
        "address": "台南市安平區古堡街108號",
        "highlight": "與大榕樹氣根共生的老倉庫中品嚐蜷尾家聯名仙女紅茶霜淇淋與手沖咖啡。",
        "featureTags": [
          "百年樹屋",
          "蜷尾家聯名",
          "大自然共生"
        ],
        "signatureCoffee": "仙女紅茶手沖冰咖啡",
        "signatureDessert": "蜷尾家日月潭紅玉霜淇淋",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "sb_ap_2",
        "name": "深藍咖啡館 (旗艦清水模旗艦店)",
        "tag": "站點 2 • 台灣千層蛋糕界 LV",
        "rating": 4.7,
        "price": "$$$",
        "address": "台南市安平區建平路335號",
        "highlight": "極致清水模極簡美學建築，四十層薄如蟬翼的現做千層蛋糕搭配精品單品。",
        "featureTags": [
          "千層蛋糕LV",
          "清水模地標",
          "頂級下午茶"
        ],
        "signatureCoffee": "哥倫比亞粉紅波旁",
        "signatureDessert": "經典原味甘醇千層蛋糕",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "sb_kaohsiung_zuoying",
    "title": "高雄左營蓮池潭古厝眷村庭園咖啡",
    "island": "sun_dried",
    "islandName": "南楠生晒果島",
    "city": "高雄市",
    "district": "左營區蓮池潭",
    "vibe": "龍虎塔 ➔ 綠荷清香 ➔ 海軍老眷村 ➔ 庭院貓咪",
    "totalDistance": "1.1km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "pet",
    "stops": [
      {
        "id": "sb_zy_1",
        "name": "PAMMA 泮咖啡 (蓮池潭水上屋)",
        "tag": "站點 1 • 蓮花池畔第一排",
        "rating": 4.6,
        "price": "$$",
        "address": "高雄市左營區蓮潭路176號",
        "highlight": "水上白色貨櫃屋正對蓮池潭湖光山色，微風徐徐，夕陽西下時分浪漫絕頂。",
        "featureTags": [
          "水上貨櫃屋",
          "湖景蓮花池",
          "寵物友善"
        ],
        "signatureCoffee": "慢火冰滴黑咖啡",
        "signatureDessert": "焦糖香蕉巧克力鬆餅",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "sb_zy_2",
        "name": "再見捌捌陸 (台灣眷村文化園區咖啡)",
        "tag": "站點 2 • 將軍眷舍老樹微風",
        "rating": 4.8,
        "price": "$$",
        "address": "高雄市左營區明德新村",
        "highlight": "全台灣保存最完整的海軍將軍眷村，老榕樹綠蔭下的紅磚老房喝一杯手沖。",
        "featureTags": [
          "將軍眷村",
          "老榕樹庭院",
          "歷史記憶"
        ],
        "signatureCoffee": "手沖阿里山蜜處理",
        "signatureDessert": "手工眷村香蔥鹹派",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "wb_gukeng_origin",
    "title": "雲林古坑華山咖啡原鄉產地莊園跳島",
    "island": "roastery",
    "islandName": "西嘻烘焙島",
    "city": "雲林縣",
    "district": "古坑鄉華山風景區",
    "vibe": "產地自採 ➔ 陽光生曬 ➔ 柴燒自烘 ➔ 百萬平原夜景",
    "totalDistance": "2.5km",
    "estimatedTime": "3.5 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "wb_gk_1",
        "name": "巴登咖啡 (古坑咖啡創始鼻祖)",
        "tag": "站點 1 • 台灣咖啡第一代教父",
        "rating": 4.6,
        "price": "$$",
        "address": "雲林縣古坑鄉荷苞村高林路70-5號",
        "highlight": "自 1984 年起深耕古坑荷苞山，見證台灣本土咖啡產業興衰，甘醇濃郁老派風味。",
        "featureTags": [
          "台灣咖啡創始",
          "荷苞山產地",
          "老派回甘"
        ],
        "signatureCoffee": "巴登頂級古坑原豆 (虹吸)",
        "signatureDessert": "自製咖啡晶凍生乳捲",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "wb_gk_2",
        "name": "山峰上的家 (華山夜景咖啡)",
        "tag": "站點 2 • 俯瞰嘉南平原星海",
        "rating": 4.7,
        "price": "$$$",
        "address": "雲林縣古坑鄉華山村桃源路",
        "highlight": "坐落在大尖山稜線上，傍晚賞夕陽晚霞，入夜俯瞰六縣市百萬點點燈火。",
        "featureTags": [
          "六縣市夜景",
          "稜線露台",
          "夜貓好去處"
        ],
        "signatureCoffee": "古坑手沖原豆黑咖啡",
        "signatureDessert": "古坑咖啡熱烤鬆餅",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": true
      }
    ]
  },
  {
    "id": "wb_douliu_taiping",
    "title": "雲林斗六太平老街日治洋樓焙煎所",
    "island": "roastery",
    "islandName": "西嘻烘焙島",
    "city": "雲林縣",
    "district": "斗六市太平老街",
    "vibe": "巴洛克立面 ➔ 紅磚木地板 ➔ 現場爆米花香 ➔ 老派自烘",
    "totalDistance": "800m",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "wb_dl_1",
        "name": "凹凸咖啡館 (日式公務宿舍群)",
        "tag": "站點 1 • 百年大樹日式綠意",
        "rating": 4.8,
        "price": "$$",
        "address": "雲林縣斗六市雲中街9巷12號",
        "highlight": "昭和昭和時代警察宿舍群，老芒果樹下的木棧道庭院，手沖淺焙香氣宜人。",
        "featureTags": [
          "日式警察宿舍",
          "大樹庭園",
          "老屋慢活"
        ],
        "signatureCoffee": "凹凸配方手沖咖啡",
        "signatureDessert": "可拿滋 (可頌甜甜圈配冰淇淋)",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "wb_dl_2",
        "name": "老街焙煎珈琲 (太平老街內)",
        "tag": "站點 2 • 銅鍋手炒生豆香氣",
        "rating": 4.7,
        "price": "$",
        "address": "雲林縣斗六市太平路",
        "highlight": "老闆堅持每週小鍋手炒烘豆，店門口飄散爆米花般的直火熟成香氣。",
        "featureTags": [
          "直火手炒豆",
          "老街立面",
          "人情味十足"
        ],
        "signatureCoffee": "中深焙直火曼特寧",
        "signatureDessert": "古法蒸烤雞蛋布丁",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "wb_chiayi_woodhouse",
    "title": "嘉義諸羅木造老醫館與黑膠烘豆跳島",
    "island": "roastery",
    "islandName": "西嘻烘焙島",
    "city": "嘉義市",
    "district": "東區 / 西區舊城",
    "vibe": "檜木之都 ➔ 舊眼科老醫館 ➔ 昭和黑膠 ➔ 極上深焙",
    "totalDistance": "950m",
    "estimatedTime": "3 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "wb_cy_1",
        "name": "木更 MUGEN (現代清水模老屋)",
        "tag": "站點 1 • 戚風蛋糕與設計選物",
        "rating": 4.8,
        "price": "$$",
        "address": "嘉義市東區成仁街189號",
        "highlight": "由設計團隊改造的嘉義老街屋，清水模與木家具極具美感，招牌瑪德蓮與戚風封神。",
        "featureTags": [
          "設計大獎美學",
          "戚風蛋糕封神",
          "老街選物"
        ],
        "signatureCoffee": "木更精選淺焙水洗",
        "signatureDessert": "蜂巢焦糖鮮奶油戚風",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "wb_cy_2",
        "name": "霜空咖啡 (日系侘寂極致美學)",
        "tag": "站點 2 • 穿過長廊的秘密庭院",
        "rating": 4.9,
        "price": "$$$",
        "address": "嘉義市西區國華街132號",
        "highlight": "老診所改建的日式侘寂美學空間，推開木門穿過幽暗長廊，是灑滿日光的開闊天地。",
        "featureTags": [
          "侘寂美學",
          "點心盤拼盤",
          "嘉義頂級美感"
        ],
        "signatureCoffee": "霜空特選單品手沖",
        "signatureDessert": "霜空季節甜點七品盤",
        "sockets": "無插座",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "wb_cy_3",
        "name": "秘氏咖啡 嘉義館 (日治診所古蹟)",
        "tag": "站點 3 • 昭和黑膠唱盤時光",
        "rating": 4.8,
        "price": "$$",
        "address": "嘉義市西區延平街288號",
        "highlight": "走進昭和三十年代的日治木造老診所，黑膠唱機緩緩轉動，手沖單品風味純淨。",
        "featureTags": [
          "日治老診所",
          "黑膠唱機",
          "安靜無打擾"
        ],
        "signatureCoffee": "日曬耶加雪菲極深焙",
        "signatureDessert": "大人味微苦焦糖烤布蕾",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": true
      }
    ]
  },
  {
    "id": "wb_alishan_highland",
    "title": "嘉義阿里山奮起湖高山茶咖林蔭跳島",
    "island": "roastery",
    "islandName": "西嘻烘焙島",
    "city": "嘉義縣",
    "district": "竹崎鄉奮起湖 / 阿里山",
    "vibe": "海拔千米 ➔ 雲海繚繞 ➔ 台灣頂級藝妓 ➔ 檜木便當香",
    "totalDistance": "3.2km",
    "estimatedTime": "4 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "wb_as_1",
        "name": "鄒築園 (世界級阿里山咖啡莊園)",
        "tag": "站點 1 • 台灣咖啡獵人方政倫",
        "rating": 4.9,
        "price": "$$$",
        "address": "嘉義縣阿里山鄉樂野村2鄰71號",
        "highlight": "國際生豆評鑑常勝軍！被譽為「咖啡王子」親手栽培的高海拔頂級藝妓。",
        "featureTags": [
          "世界冠軍莊園",
          "高海拔阿里山",
          "產地直沖"
        ],
        "signatureCoffee": "阿里山樂野索羅門藝妓手沖",
        "signatureDessert": "高山烏龍手工餅乾",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "wb_as_2",
        "name": "奮起湖 清田老檜木茶咖",
        "tag": "站點 2 • 鐵道旁的百年木屋",
        "rating": 4.7,
        "price": "$$",
        "address": "嘉義縣竹崎鄉奮起湖老街",
        "highlight": "座落於森林鐵路蒸汽火車軌道旁，檜木香氣伴隨高山手沖回甘，無比療癒。",
        "featureTags": [
          "森林鐵道第一排",
          "檜木香氣",
          "高山山嵐"
        ],
        "signatureCoffee": "阿里山水洗鐵比卡手沖",
        "signatureDessert": "奮起湖現烤脆皮甜甜圈",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "wb_minxiong_haunted",
    "title": "嘉義民雄老洋樓與文創自烘焙煎跳島",
    "island": "roastery",
    "islandName": "西嘻烘焙島",
    "city": "嘉義縣",
    "district": "民雄鄉",
    "vibe": "鳳梨田 ➔ 劉家老洋樓 ➔ 鵝肉香 ➔ 鄉間安靜長桌",
    "totalDistance": "1.5km",
    "estimatedTime": "3 小時",
    "targetVibe": "nomad",
    "stops": [
      {
        "id": "wb_mx_1",
        "name": "民雄鬼屋咖啡 (劉家古厝旁)",
        "tag": "站點 1 • 全台知名古厝庭園",
        "rating": 4.4,
        "price": "$$",
        "address": "嘉義縣民雄鄉義橋12號",
        "highlight": "緊鄰傳奇劉家古厝庭院，茂密榕樹氣根與陽光，幽默反差的平靜咖啡時光。",
        "featureTags": [
          "全台知名傳奇",
          "綠蔭大庭院",
          "在地趣味"
        ],
        "signatureCoffee": "閻羅王黑咖啡 / 鬼屋拿鐵",
        "signatureDessert": "手作香草冰淇淋厚鬆餅",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "wb_mx_2",
        "name": "慢靈魂 Slow Soul (中正大學周邊)",
        "tag": "站點 2 • 黑膠木質不限時工作所",
        "rating": 4.8,
        "price": "$$",
        "address": "嘉義市東區新榮路巷內",
        "highlight": "黑膠唱片緩緩流淌，滿滿插座與沉穩木質書桌，深受研究生與遠端工程師喜愛。",
        "featureTags": [
          "全座插座",
          "保證不限時",
          "極致黑膠音質"
        ],
        "signatureCoffee": "慢靈魂深焙冰滴",
        "signatureDessert": "焦糖香蕉鹽之花戚風",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "wb_huwei_sugar",
    "title": "雲林虎尾糖廠舊日式宿舍群焙煎香氣",
    "island": "roastery",
    "islandName": "西嘻烘焙島",
    "city": "雲林縣",
    "district": "虎尾鎮",
    "vibe": "五分車鐵道 ➔ 甘蔗香 ➔ 日式木造宿舍 ➔ 直火烘豆",
    "totalDistance": "1.2km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "wb_hw_1",
        "name": "虎尾糖廠日式第三宿舍咖啡",
        "tag": "站點 1 • 蔗糖與咖啡的甜蜜交織",
        "rating": 4.7,
        "price": "$",
        "address": "雲林縣虎尾鎮中山路",
        "highlight": "全台唯一仍在運轉的製糖廠旁，空氣中瀰漫淡淡甜香，木造官舍微風徐徐。",
        "featureTags": [
          "現存製糖廠",
          "日式宿舍",
          "蔗糖特調"
        ],
        "signatureCoffee": "虎尾甘蔗冰美式",
        "signatureDessert": "純糖手作紅豆冰棒",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "wb_hw_2",
        "name": "後院 houyuan (虎尾最美老屋花園)",
        "tag": "站點 2 • 藏身住宅區的綠意紅磚",
        "rating": 4.8,
        "price": "$$",
        "address": "雲林縣虎尾鎮忠孝路2號",
        "highlight": "紅磚牆被綠色植被徹底包圍，天井大樹灑落斑駁日光，安靜讀書與工作天堂。",
        "featureTags": [
          "植栽花園",
          "紅磚天井",
          "安靜不被打擾"
        ],
        "signatureCoffee": "耶加雪菲日曬極淺焙",
        "signatureDessert": "檸檬生乳酪塔",
        "sockets": "多數座位",
        "timeLimit": "平日不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": true
      }
    ]
  },
  {
    "id": "wb_puzi_embroidery",
    "title": "嘉義朴子刺繡老街神木日曬豆烘焙所",
    "island": "roastery",
    "islandName": "西嘻烘焙島",
    "city": "嘉義縣",
    "district": "朴子市",
    "vibe": "刺繡古風 ➔ 配天宮香火 ➔ 舊診所改建 ➔ 神秘手沖",
    "totalDistance": "900m",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "wb_pz_1",
        "name": "清木屋 清木珈琲 (日治昭和公醫館)",
        "tag": "站點 1 • 舊外科醫院手術室品飲",
        "rating": 4.8,
        "price": "$$",
        "address": "嘉義縣朴子市市東路40號",
        "highlight": "建於 1930 年的木造公醫館，坐在老手術台改建的桌旁，細細品嚐手沖與醫館文物。",
        "featureTags": [
          "公醫館古蹟",
          "文物陳列",
          "昭和歷史"
        ],
        "signatureCoffee": "清木特調配方黑咖啡",
        "signatureDessert": "手工原味乳酪蛋糕",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "wb_yuanlin_barn",
    "title": "彰化員林鐵路穀倉文創精品烘焙基地",
    "island": "roastery",
    "islandName": "西嘻烘焙島",
    "city": "彰化縣",
    "district": "員林市",
    "vibe": "立體穀倉 ➔ 鐵道軌道 ➔ 職人拉花 ➔ 寬敞長桌",
    "totalDistance": "1.1km",
    "estimatedTime": "3 小時",
    "targetVibe": "nomad",
    "stops": [
      {
        "id": "wb_yl_1",
        "name": "右舍咖啡 vicinocafe (四層樓綠藤玻璃屋)",
        "tag": "站點 1 • 員林在地傳奇名店",
        "rating": 4.9,
        "price": "$$",
        "address": "彰化縣員林市萬年路三段67號",
        "highlight": "四層樓老宅被整面綠色藤蔓覆蓋，大片玻璃窗正對公園綠意，自烘咖啡與甜點封神。",
        "featureTags": [
          "四層樓綠藤",
          "公園樹海窗景",
          "自家烘豆巨匠"
        ],
        "signatureCoffee": "手沖哥倫比亞藝妓",
        "signatureDessert": "招牌檸檬抹茶生乳酪",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "wb_yl_2",
        "name": "秋瀾號 咖啡專賣所",
        "tag": "站點 2 • 蒸氣龐克硬核烘豆",
        "rating": 4.8,
        "price": "$$",
        "address": "彰化縣員林市大同路",
        "highlight": "店內矗立專業級大型烘豆機，專注於極品單品豆烘焙，咖啡師細緻解說產區風味。",
        "featureTags": [
          "專業烘豆基地",
          "單品豆專門",
          "插座友善"
        ],
        "signatureCoffee": "水洗肯亞 AA Top 手沖",
        "signatureDessert": "手作香草布丁",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "wb_xinying_train",
    "title": "台南新營老糖廠蒸氣火車頭旁焙煎站",
    "island": "roastery",
    "islandName": "西嘻烘焙島",
    "city": "台南市",
    "district": "新營區",
    "vibe": "舊鐵軌 ➔ 糖業老倉庫 ➔ 綠蔭林道 ➔ 慢火水洗豆",
    "totalDistance": "1.2km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "wb_xy_1",
        "name": "辻賀珈琲 (新營舊倉庫改建)",
        "tag": "站點 1 • 糖鐵旁的靜謐木屋",
        "rating": 4.8,
        "price": "$$",
        "address": "台南市新營區中正路巷內",
        "highlight": "木質橫樑與水泥裸牆，不限時且提供豐富插座，是南瀛在地遠端工作首選。",
        "featureTags": [
          "保證不限時",
          "插座充足",
          "木質溫潤"
        ],
        "signatureCoffee": "辻賀配方深焙手沖",
        "signatureDessert": "手烤焦糖乳酪巴斯克",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "wb_gangshan_plateau",
    "title": "高雄岡山空軍眷村與高地自烘所",
    "island": "roastery",
    "islandName": "西嘻烘焙島",
    "city": "高雄市",
    "district": "岡山區",
    "vibe": "醒村眷舍 ➔ 飛行員記憶 ➔ 陽光老洋房 ➔ 特級烘焙香",
    "totalDistance": "1.0km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "wb_gs_1",
        "name": "良日珈琲 (岡山老宅手沖所)",
        "tag": "站點 1 • 眷村旁暖黃燈火",
        "rating": 4.8,
        "price": "$$",
        "address": "高雄市岡山區平和路",
        "highlight": "安靜的小木桌與古董暖燈，老闆親自挑豆手沖，極具人情味的社區避難所。",
        "featureTags": [
          "社區老宅",
          "手選生豆",
          "溫馨人情"
        ],
        "signatureCoffee": "西達摩花魁日曬 G1",
        "signatureDessert": "手作焦香巴斯克蛋糕",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "eb_toucheng_ocean",
    "title": "宜蘭頭城烏石港眺望龜山島海景咖啡",
    "island": "green_bean",
    "islandName": "東咚生豆島",
    "city": "宜蘭縣",
    "district": "頭城鎮烏石港",
    "vibe": "太平洋浪花 ➔ 遠眺龜山島 ➔ 衝浪海堤 ➔ 冰滴冷萃",
    "totalDistance": "1.8km",
    "estimatedTime": "3 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "eb_tc_1",
        "name": "滿山望海 (整面無死角龜山島海景)",
        "tag": "站點 1 • 宜蘭最難訂位海景咖啡",
        "rating": 4.6,
        "price": "$$$",
        "address": "宜蘭縣頭城鎮大坑路197巷2號",
        "highlight": "二樓峇里島風格戶外座位，正對蔚藍太平洋與整隻完整的龜山島，海浪拍岸。",
        "featureTags": [
          "龜山島第一排",
          "海景落地窗",
          "網美必訪"
        ],
        "signatureCoffee": "望海特調冰美式",
        "signatureDessert": "宜蘭金棗重乳酪蛋糕",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "文青復古沙發(矮几)",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "eb_tc_2",
        "name": "黑宅 Black House Cafe",
        "tag": "站點 2 • 稻田中央純黑穀倉",
        "rating": 4.7,
        "price": "$$$",
        "address": "宜蘭縣頭城鎮三和路616巷235弄47號",
        "highlight": "佇立在綠色水稻田中央的純黑極簡穀倉，戶外盪鞦韆與專業產地精品手沖。",
        "featureTags": [
          "純黑穀倉建築",
          "田園盪鞦韆",
          "精品自家烘焙"
        ],
        "signatureCoffee": "黑宅嚴選藝妓淺焙手沖",
        "signatureDessert": "手作肉桂捲佐香草醬",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "eb_jiaoxi_paddy",
    "title": "宜蘭礁溪溫泉鄉水稻田天窗放空跳島",
    "island": "green_bean",
    "islandName": "東咚生豆島",
    "city": "宜蘭縣",
    "district": "礁溪鄉",
    "vibe": "溫泉美人湯 ➔ 稻田天窗 ➔ 綠意倒影 ➔ 手作米戚風",
    "totalDistance": "1.5km",
    "estimatedTime": "3 小時",
    "targetVibe": "dessert",
    "stops": [
      {
        "id": "eb_jx_1",
        "name": "蒔花 Daily Blossom Cafe",
        "tag": "站點 1 • 摩洛哥殖民風格異國莊園",
        "rating": 4.7,
        "price": "$$$",
        "address": "宜蘭縣礁溪鄉三吉路23號",
        "highlight": "稻田旁的純白摩洛哥拱門建築，陽光傾瀉進天井庭院，早午餐與特調咖啡極具水準。",
        "featureTags": [
          "摩洛哥拱門",
          "稻田天窗",
          "精緻早午餐"
        ],
        "signatureCoffee": "蒔花特調玫瑰拿鐵",
        "signatureDessert": "鐵觀音茶香巴斯克乳酪",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      },
      {
        "id": "eb_jx_2",
        "name": "逗走複合創意空間 (大草坪森林咖啡)",
        "tag": "站點 2 • 戶外野餐大草坪帳篷",
        "rating": 4.8,
        "price": "$$",
        "address": "宜蘭縣礁溪鄉白石腳路157號",
        "highlight": "千坪綠地大草坪，提供野餐墊與帳篷露營桌椅，現磨咖啡搭配柴燒手工披薩。",
        "featureTags": [
          "千坪大草坪",
          "帳篷露營風",
          "寵物友善跑跳"
        ],
        "signatureCoffee": "義大利重焙拿鐵",
        "signatureDessert": "手工香草冰淇淋提拉米蘇",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "eb_luodong_forestry",
    "title": "宜蘭羅東林場舊林業木屑清香烘豆所",
    "island": "green_bean",
    "islandName": "東咚生豆島",
    "city": "宜蘭縣",
    "district": "羅東鎮",
    "vibe": "貯木池水鳥 ➔ 檜木芬多精 ➔ 老火車頭 ➔ 深度手沖",
    "totalDistance": "1.2km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "eb_ld_1",
        "name": "美美子みみこ homemade cake (羅東文化工場)",
        "tag": "站點 1 • 玻璃天窗手作甜點",
        "rating": 4.8,
        "price": "$$",
        "address": "宜蘭縣羅東鎮純精路一段",
        "highlight": "隱身在當代建築地標內的通透玻璃屋，宜蘭在地人氣第一名的焦糖乳酪布丁。",
        "featureTags": [
          "極致採光玻璃屋",
          "手作甜點排隊",
          "羅東地標"
        ],
        "signatureCoffee": "美美子手沖單品咖啡",
        "signatureDessert": "濃郁焦糖烤乳酪布丁",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限90分鐘",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "eb_ld_2",
        "name": "日嚐 咖啡日常所 (林場旁日式老宅)",
        "tag": "站點 2 • 檜木香氣沉浸",
        "rating": 4.7,
        "price": "$",
        "address": "宜蘭縣羅東鎮中正北路巷內",
        "highlight": "正對林場貯木池的日式老木屋，看著水鳥在浮木上停駐，啜飲一杯香醇手沖。",
        "featureTags": [
          "貯木池景觀",
          "日式平房",
          "安靜慢活"
        ],
        "signatureCoffee": "耶加雪菲水洗極淺焙",
        "signatureDessert": "肉桂蘋果磅蛋糕",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "eb_hualien_gutter",
    "title": "花蓮市區溝仔尾日治老宅手沖與黑膠",
    "island": "green_bean",
    "islandName": "東咚生豆島",
    "city": "花蓮縣",
    "district": "花蓮市溝仔尾街區",
    "vibe": "慢活步調 ➔ 舊排洪道老街 ➔ 昭和老木梯 ➔ 店貓打呼",
    "totalDistance": "1.0km",
    "estimatedTime": "3 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "eb_hl_1",
        "name": "珈琲花 Ca'fe Hana (植栽老木屋)",
        "tag": "站點 1 • 貓咪守門的綠意仙境",
        "rating": 4.9,
        "price": "$$",
        "address": "花蓮市忠孝街79號",
        "highlight": "滿滿蕨類植栽與乾燥花簇擁的日治木造兩層樓，店貓在門口懶洋洋曬太陽。",
        "featureTags": [
          "花蓮指標老宅",
          "兩隻親人店貓",
          "極度療癒"
        ],
        "signatureCoffee": "手沖花香冰美式",
        "signatureDessert": "焦糖香蕉巧克力磅蛋糕",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "文青復古沙發(矮几)",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "eb_hl_2",
        "name": "Gioconda 咖啡安靜所",
        "tag": "站點 2 • 禁止喧嘩的圖書館級空間",
        "rating": 4.8,
        "price": "$$",
        "address": "花蓮市大同街巷內",
        "highlight": "花蓮最嚴格也最讓人放心的安靜聖殿，入內必須輕聲細語，極致專注於書本與單品。",
        "featureTags": [
          "圖書館級靜謐",
          "單品手沖極高水準",
          "遠端工作聖地"
        ],
        "signatureCoffee": "哥倫比亞粉紅波旁手沖",
        "signatureDessert": "無菜單隱藏手工磅蛋糕",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "eb_hualien_qixingtan",
    "title": "花蓮七星潭海浪聲與黑石灘野性冷萃",
    "island": "green_bean",
    "islandName": "東咚生豆島",
    "city": "花蓮縣",
    "district": "新城鄉七星潭",
    "vibe": "黑色礫石 ➔ 太平洋滾石聲 ➔ 海風拂面 ➔ 浪花冷萃",
    "totalDistance": "1.4km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "eb_qxt_1",
        "name": "原野牧場 (七星潭懸崖海景木屋)",
        "tag": "站點 1 • 羊奶咖啡與浪濤交響",
        "rating": 4.7,
        "price": "$$$",
        "address": "花蓮縣新城鄉大漢村大漢街9-10號",
        "highlight": "建立在七星潭海角懸崖邊的全木造景觀餐廳，大片落地窗正對整條圓弧海岸線。",
        "featureTags": [
          "海崖第一排",
          "招牌現擠羊奶咖啡",
          "全海景露台"
        ],
        "signatureCoffee": "原野牧場純濃羊奶拿鐵",
        "signatureDessert": "手工羊奶起司蛋糕",
        "sockets": "部分靠牆",
        "timeLimit": "客滿限2小時",
        "quietLevel": "自然交談放鬆",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "eb_ji_an_zen",
    "title": "花蓮吉安慶修院日式禪風枯山水跳島",
    "island": "green_bean",
    "islandName": "東咚生豆島",
    "city": "花蓮縣",
    "district": "吉安鄉",
    "vibe": "古寺鐘聲 ➔ 枯山水庭園 ➔ 檜木香氣 ➔ 慢火水洗豆",
    "totalDistance": "1.1km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "vintage",
    "stops": [
      {
        "id": "eb_ja_1",
        "name": "慶修院 手作茶咖茶寮",
        "tag": "站點 1 • 日本四國八十八所靈場風情",
        "rating": 4.6,
        "price": "$",
        "address": "花蓮縣吉安鄉中興路345號",
        "highlight": "全台灣保存最完整的日式真言宗寺院古蹟旁，聽風鈴清脆聲響品嚐黑咖啡。",
        "featureTags": [
          "日式真言宗古蹟",
          "風鈴清脆",
          "禪意庭園"
        ],
        "signatureCoffee": "花蓮在地水洗黑咖啡",
        "signatureDessert": "日式現烤醬油烤糰子",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "eb_ruisui_honey",
    "title": "花蓮瑞穗舞鶴台地蜜香咖啡原產地",
    "island": "green_bean",
    "islandName": "東咚生豆島",
    "city": "花蓮縣",
    "district": "瑞穗鄉舞鶴台地",
    "vibe": "北回歸線標 ➔ 紅土台地 ➔ 小綠葉蟬 ➔ 蜜香手沖",
    "totalDistance": "2.2km",
    "estimatedTime": "3.5 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "eb_rs_1",
        "name": "舞鶴茶園 鐘家咖啡莊園",
        "tag": "站點 1 • 台灣蜜香紅茶與原產咖啡",
        "rating": 4.8,
        "price": "$$",
        "address": "花蓮縣瑞穗鄉舞鶴村中正南路二段",
        "highlight": "小綠葉蟬叮咬帶來的天然果蜜香氣，兼具高山蜜香紅茶與手摘咖啡雙重饗宴。",
        "featureTags": [
          "小綠葉蟬果蜜",
          "產地第一手",
          "獲獎無數莊園"
        ],
        "signatureCoffee": "舞鶴手摘日曬蜜香咖啡",
        "signatureDessert": "蜜香紅茶手工牛軋糖",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "eb_taitung_tiehua",
    "title": "台東鐵花村慢市集原民香料手沖咖啡",
    "island": "green_bean",
    "islandName": "東咚生豆島",
    "city": "台東縣",
    "district": "台東市鐵花新聚落",
    "vibe": "熱氣球彩繪燈 ➔ 舊鐵路步道 ➔ 馬告刺蔥特調 ➔ 吉他民謠",
    "totalDistance": "1.0km",
    "estimatedTime": "3 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "eb_tt_1",
        "name": "肯杜爾高山咖啡 (鐵花村旁)",
        "tag": "站點 1 • 太麻里原鄉高山莊園",
        "rating": 4.8,
        "price": "$$",
        "address": "台東市鐵花路",
        "highlight": "太麻里金針山高海拔自種自焙，乾淨明亮的花果香氣，在地原民純粹熱情。",
        "featureTags": [
          "太麻里原鄉豆",
          "鐵花村旁",
          "回甘極甜"
        ],
        "signatureCoffee": "太麻里金針山日曬手沖",
        "signatureDessert": "台東紅藜手作餅乾",
        "sockets": "多數座位",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": false
      },
      {
        "id": "eb_tt_2",
        "name": "Community Cafe 墾墨咖啡",
        "tag": "站點 2 • 台東最氣派大型清水模老廠",
        "rating": 4.9,
        "price": "$$",
        "address": "台東市更生北路596巷110號",
        "highlight": "舊穀倉改建的超挑高兩層樓清水模建築，滿滿插座與不限時大桌，台東遊牧天花板。",
        "featureTags": [
          "台東遊牧天花板",
          "超挑高穀倉",
          "插座超齊全"
        ],
        "signatureCoffee": "墾墨配方冰美式 / 冰滴",
        "signatureDessert": "英式胡蘿蔔核桃蛋糕",
        "sockets": "全座皆有",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "eb_taitung_chenggong",
    "title": "台東成功漁港水產冷萃與山海眺望",
    "island": "green_bean",
    "islandName": "東咚生豆島",
    "city": "台東縣",
    "district": "成功鎮",
    "vibe": "旗魚拍賣 ➔ 漁港燈塔 ➔ 太平洋深藍 ➔ 粗獷冷萃",
    "totalDistance": "1.6km",
    "estimatedTime": "2.5 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "eb_cg_1",
        "name": "眺港咖啡 (成功老醫館二樓)",
        "tag": "站點 1 • 菅宮勝太郎故居俯瞰漁港",
        "rating": 4.9,
        "price": "$$",
        "address": "台東縣成功鎮中山東路57號",
        "highlight": "日治時期支廳長故居兼高港眼科老屋，二樓木窗正面對成功漁港大船出入。",
        "featureTags": [
          "百年歷史老屋",
          "漁港海景第一排",
          "日式木造"
        ],
        "signatureCoffee": "眺港特調柑橘冰滴咖啡",
        "signatureDessert": "成功柴魚起司鹹派",
        "sockets": "部分靠牆",
        "timeLimit": "保證不限時",
        "quietLevel": "極致安靜(圖書館級)",
        "ergonomics": "寬敞木質長桌",
        "hasCatOrDog": true,
        "isMidnight": false
      }
    ]
  },
  {
    "id": "eb_taitung_taimali",
    "title": "台東太麻里金針山日出雲海莊園咖啡",
    "island": "green_bean",
    "islandName": "東咚生豆島",
    "city": "台東縣",
    "district": "太麻里鄉",
    "vibe": "台灣第一道曙光 ➔ 海拔千米雲霧 ➔ 水洗高山豆 ➔ 太平洋天際線",
    "totalDistance": "2.8km",
    "estimatedTime": "3.5 小時",
    "targetVibe": "specialty",
    "stops": [
      {
        "id": "eb_tml_1",
        "name": "青山農場 (金針山百年茶咖莊園)",
        "tag": "站點 1 • 海拔八百公尺雲海第一排",
        "rating": 4.7,
        "price": "$$",
        "address": "台東縣太麻里鄉大王村佳崙196號",
        "highlight": "坐在雲霧飄渺的山頭木平台，遠眺太平洋海平面，品嚐太麻里高山日曬生豆的極致回甘。",
        "featureTags": [
          "太平洋日出雲海",
          "高山莊園直沖",
          "繡球花與金針"
        ],
        "signatureCoffee": "太麻里高山手採水洗黑咖啡",
        "signatureDessert": "金針花脆口手工奶酪",
        "sockets": "無插座",
        "timeLimit": "保證不限時",
        "quietLevel": "舒適伴讀輕音樂",
        "ergonomics": "標準人體工學桌椅",
        "hasCatOrDog": false,
        "isMidnight": false
      }
    ]
  }
];

// ==========================================
// 遊牧島：痛點避難所工具箱與盲盒
// ==========================================
export interface NomadSurvivalPreset {
  id: string;
  name: string;
  icon: string;
  desc: string;
  color: string;
}

export const NOMAD_PRESETS: NomadSurvivalPreset[] = [
  { id: 'sockets', name: '插座電量充沛', icon: '🔌', desc: '全座或多數配備插座，拯救電量焦慮', color: '#f59e0b' },
  { id: 'notime', name: '保證不限時', icon: '⏳', desc: '敲筆電或沉浸閱讀，無90分鐘逐客令', color: '#10b981' },
  { id: 'quiet', name: '圖書館級靜謐', icon: '🤫', desc: '無喧嘩交談、輕柔背景音樂，專注力MAX', color: '#6366f1' },
  { id: 'ergo', name: '標準工作桌椅', icon: '🪑', desc: '正常桌高椅背，拒絕彎腰駝背矮凳沙發', color: '#ec4899' },
  { id: 'cats', name: '店貓店狗巡視', icon: '🐱', desc: '軟萌肉球陪讀，敲鍵盤隨時吸貓充電', color: '#f97316' },
  { id: 'midnight', name: '深夜未眠避難', icon: '🌙', desc: '營業至晚間23:00或凌晨，越夜越清醒', color: '#a855f7' },
];

export const CAFFEINE_ROULETTE = [
  { name: '西西里檸檬氣泡冷萃', tag: '消暑酸甜', desc: '新鮮黃檸檬汁微酸與氣泡衝擊，瞬間醒腦！', icon: '🍋' },
  { name: '花月夜 淺焙手沖', tag: '花果芬芳', desc: '茉莉花香與水蜜桃乾淨酸甜，高雅細緻。', icon: '🌸' },
  { name: '厚燕麥奶馥列白 (Flat White)', tag: '濃醇絲滑', desc: '極厚奶泡與深烘焙雙份濃縮，醇厚無負擔。', icon: '🥛' },
  { name: '冰滴曼特寧 (長時間慢萃)', tag: '黑巧克力香', desc: '經8小時冰滴低溫慢萃，酒香與黑巧克力尾韻。', icon: '🧊' },
  { name: 'Espresso Martini 咖啡馬丁尼', tag: '微醺放鬆', desc: '伏特加與新鮮義式濃縮搖盪出絲滑泡沫。', icon: '🍸' },
  { name: '台茶18號紅玉冷萃美式', tag: '在地茶咖', desc: '日月潭薄荷肉桂香茶湯結合淺焙黑咖啡。', icon: '🍃' },
  { name: '京都丸久小山園抹茶拿鐵', tag: '濃抹甘苦', desc: '純正宇治抹茶現刷，翠綠微苦融入鮮乳。', icon: '🍵' },
  { name: '酒香浸潤 厭氧日曬', tag: '蘭姆酒香', desc: '特殊厭氧發酵帶出如威士忌熟成水果酒香。', icon: '🍇' },
];

export const DESSERT_FORTUNES = [
  { name: '炙燒流心焦香巴斯克', desc: '高溫炙烤微焦表皮，內餡半熟如起司岩漿流動！', icon: '🧀' },
  { name: '大人味蘭姆焦糖硬布丁', desc: '古法蒸烤扎實硬布丁，佐苦甜焦糖液與微量蘭姆酒。', icon: '🍮' },
  { name: '黑糖海鹽肉桂捲 (熱騰騰現烤)', desc: '酥脆外皮與多層次濃烈肉桂香氣，頂層奶油乳酪霜。', icon: '🥐' },
  { name: '京都宇治抹茶千層蛋糕', desc: '四十層薄如蟬翼餅皮夾裹濃郁小山園抹茶鮮奶油。', icon: '🍰' },
  { name: '法式現烤脆皮可麗露', desc: '焦糖蜂蠟外殼薄脆咔滋，蜂巢內餡軟嫩彈牙。', icon: '🧁' },
  { name: '酸甜黃檸檬凝乳塔', desc: '現削青檸檬皮屑點綴，酸香滑順凝乳搭配酥脆塔皮。', icon: '🍋' },
];

export const NOMAD_AVOID_TRAPS = [
  { title: '陷阱 1：矮几深沙發', tip: '許多文青店只有膝蓋高的矮茶几，打字半小時就腰酸背痛！出發前請確認具備「標準人體工學桌椅」。' },
  { title: '陷阱 2：假日突襲限時', tip: '有些店家「平日不限時，假日嚴格90分鐘」，週末前往請務必留意假日特別條款。' },
  { title: '陷阱 3：插座地圖假象', tip: '部分咖啡館僅靠牆角落有1孔插座，容易被佔滿。建議自備多孔充電頭或行動電源備援。' },
  { title: '陷阱 4：背景音樂大亂鬥', tip: '部分店家放重低音電音或嘻哈，不適合視訊開會。請鎖定「圖書館級靜謐」標籤。' },
];

