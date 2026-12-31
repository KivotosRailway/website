import { imageMap } from "@/lib/image-map.generated";
import type { Locale } from "@/lib/i18n";

export const cityPhotos = {
  greenBridge: "68139791cb565.png",
  shrine: "681396f661df5.jpg",
  waterfront: "68139778e018b.png",
  industry: "68139760ab792.png",
} as const;

export const greenBridgePhoto = imageMap[`https://assets.kivotos.cc/image/2025/05/01/${cityPhotos.greenBridge}`];

type Story = { title: string; description: string };
type Guides = {
  railway: Story & {
    openMap: string;
    stories: string;
    articles: string;
  };
  city: Story & { places: Record<keyof typeof cityPhotos, Story> };
  join: Story & {
    group: string;
    instructions: string;
    copy: string;
    copyFailed: string;
    policies: string;
  };
  joinServer: string;
};

export const guides: Record<Locale, Guides> = {
  "zh-Hans": {
    railway: {
      title: "轨道交通线路图",
      description: "KR 服务器主世界线路图。选择线路查看站号、沿途车站和换乘信息，灰色标识表示暂缓开通。",
      openMap: "查看高清线路图",
      stories: "线路一览",
      articles: "往期线路报道",
    },
    city: {
      title: "走出车站，看看沿途风景",
      description: "从绿桥的夜景到北海道的神社，看看玩家们在 Minecraft 里建起的街区、铁路和工业设施。",
      places: {
        greenBridge: { title: "绿桥的夜晚", description: "入夜后俯瞰绿桥，沿岸的灯光勾勒出街道和跨水而过的桥梁。" },
        shrine: { title: "北海道神社", description: "Mutsuki233 在北海道地区建造了这座神社。池塘旁的庭院曾迎来一起过年的玩家。" },
        waterfront: { title: "水岸与高架桥", description: "站在水边，可以同时看到对岸的灯塔、岸边的绿塔和沿河延伸的高架轨道。" },
        industry: { title: "北海道工业区", description: "北海道东侧的半岛上，玩家建起了生产石料的设施。这里也是生存玩家收集建材的地方。" },
      },
    },
    join: {
      title: "一起建设，也欢迎生存玩家",
      description: "在基沃托斯铁道公团的 Minecraft 服务器，你可以和伙伴一起铺轨、建车站、规划街区，也可以从自己的生存小屋开始。",
      group: "QQ 审核群",
      instructions: "在 QQ 的「找群」中搜索群号，申请加入审核群。后续入服步骤请查看群内说明。",
      copy: "复制群号",
      copyFailed: "请手动复制群号",
      policies: "加入前请阅读",
    },
    joinServer: "加入服务器",
  },
  "zh-Hant": {
    railway: {
      title: "軌道交通路線圖",
      description: "KR 伺服器主世界路線圖。選擇路線查看站號、沿途車站和轉乘資訊，灰色標記表示暫緩開通。",
      openMap: "查看高畫質路線圖",
      stories: "路線一覽",
      articles: "過往路線報導",
    },
    city: {
      title: "走出車站，看看沿途風景",
      description: "從綠橋的夜景到北海道的神社，看看玩家們在 Minecraft 裡建起的街區、鐵路和工業設施。",
      places: {
        greenBridge: { title: "綠橋的夜晚", description: "入夜後俯瞰綠橋，沿岸的燈光勾勒出街道和橫跨水面的橋梁。" },
        shrine: { title: "北海道神社", description: "Mutsuki233 在北海道地區建造了這座神社。池塘旁的庭院曾迎來一起過年的玩家。" },
        waterfront: { title: "水岸與高架橋", description: "站在水邊，可以同時看到對岸的燈塔、岸邊的綠塔和沿河延伸的高架軌道。" },
        industry: { title: "北海道工業區", description: "北海道東側的半島上，玩家建起了生產石材的設施。這裡也是生存玩家收集建材的地方。" },
      },
    },
    join: {
      title: "一起建設，也歡迎生存玩家",
      description: "在基沃托斯鐵道公團的 Minecraft 伺服器，你可以和夥伴一起鋪軌、蓋車站、規劃街區，也可以從自己的生存小屋開始。",
      group: "QQ 審核群",
      instructions: "在 QQ 的「找群」中搜尋群號，申請加入審核群。後續加入伺服器的步驟請查看群內說明。",
      copy: "複製群號",
      copyFailed: "請手動複製群號",
      policies: "加入前請閱讀",
    },
    joinServer: "加入伺服器",
  },
  en: {
    railway: {
      title: "Rail network map",
      description: "Explore the KR Overworld network. Select a line for station numbers and transfers. Grey marks stations and sections not yet open.",
      openMap: "Open full-size map",
      stories: "Railway lines",
      articles: "Past railway reports",
    },
    city: {
      title: "Beyond the station",
      description: "From the lights of Green Bridge to a shrine in Hokkaido, explore the neighborhoods, railways and workshops our players have built in Minecraft.",
      places: {
        greenBridge: { title: "Green Bridge at night", description: "From above, lights along the shore trace the streets and bridges across the water." },
        shrine: { title: "Hokkaido Shrine", description: "Mutsuki233 built this shrine in Hokkaido. Players have gathered here to celebrate the New Year beside the courtyard pond." },
        waterfront: { title: "Rails by the water", description: "From the riverbank you can see the lighthouse across the water, a green tower and the elevated tracks along the shore." },
        industry: { title: "Hokkaido Industrial Zone", description: "Players built a stone generator on the peninsula in eastern Hokkaido. Survival players come here for building materials." },
      },
    },
    join: {
      title: "Build with us or play survival",
      description: "On the KivotosRailway Minecraft server, you can lay tracks, build stations and plan neighborhoods with other players, or start small with a survival home of your own.",
      group: "QQ application group",
      instructions: "Search for this group number in QQ and request to join. Follow the instructions in the group to join the server.",
      copy: "Copy group number",
      copyFailed: "Please copy the number manually",
      policies: "Before you join",
    },
    joinServer: "Join the server",
  },
  jp: {
    railway: {
      title: "鉄道路線図",
      description: "KR サーバーのメインワールド路線図です。路線を選ぶと駅番号や乗換案内を確認できます。グレーは未開業の駅・区間です。",
      openMap: "路線図を原寸で見る",
      stories: "路線一覧",
      articles: "過去の路線記事",
    },
    city: {
      title: "駅を出て、沿線の街へ",
      description: "グリーンブリッジの夜景から北海道の神社まで。プレイヤーが Minecraft で築いた街並みや鉄道、工業施設を巡ります。",
      places: {
        greenBridge: { title: "夜のグリーンブリッジ", description: "上空から眺めると、水辺の明かりが街路や橋の輪郭を浮かび上がらせます。" },
        shrine: { title: "北海道の神社", description: "北海道にある、Mutsuki233 さんが建てた神社。池のある境内では、プレイヤーが集まって新年を祝いました。" },
        waterfront: { title: "水辺を走る高架線", description: "川岸に立つと、対岸の灯台や緑の塔、川に沿って延びる高架線を一望できます。" },
        industry: { title: "北海道工業地帯", description: "北海道の東に突き出た半島には石の製造設備があり、サバイバルで建築資材を集めることができます。" },
      },
    },
    join: {
      title: "建築もサバイバルも大歓迎",
      description: "キヴォトス鉄道公団の Minecraft サーバーでは、仲間と線路を敷いたり、駅や街を造ったりできます。サバイバルで自分の小さな家を建てるところから始めても構いません。",
      group: "QQ 参加審査グループ",
      instructions: "QQ のグループ検索でこの番号を入力し、参加を申請してください。サーバーへの参加方法はグループ内の案内をご確認ください。",
      copy: "グループ番号をコピー",
      copyFailed: "番号を手動でコピーしてください",
      policies: "参加前にお読みください",
    },
    joinServer: "サーバーに参加する",
  },
};
