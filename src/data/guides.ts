import { imageMap } from "@/lib/image-map.generated";
import type { Locale } from "@/lib/i18n";

export const lineCodes = ["KS", "HM", "UW"] as const;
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
    lines: Record<typeof lineCodes[number], Story>;
  };
  city: Story & { places: Record<keyof typeof cityPhotos, Story> };
  join: Story & {
    group: string;
    instructions: string;
    copy: string;
    copyFailed: string;
    policies: string;
  };
  serverTour: string;
};

export const guides: Record<Locale, Guides> = {
  "zh-Hans": {
    railway: {
      title: "轨道交通线路图",
      description: "沿着线路图，从绿桥出发，经过星光镇，一路找到南岛中央。这张图记录了 2025 年 4 月 28 日的线网，之后的变化可在铁道月报中查看。",
      openMap: "查看高清线路图",
      stories: "线路故事",
      lines: {
        KS: { title: "东南主线", description: "从绿桥到南岛中央，看看通往逍遥港的支线如何一步步变成轻便铁路。" },
        HM: { title: "海兰德本线", description: "最初的列车只在 KR 总部和青森之间往返。沿着旧站台，回看这条线向南延伸的过程。" },
        UW: { title: "地道西线", description: "为了往返两座小屋，玩家修出了服务器的第一条铁路。后来，它并入了雪菲缓行线。" },
      },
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
    serverTour: "参观服务器",
  },
  "zh-Hant": {
    railway: {
      title: "軌道交通路線圖",
      description: "沿著路線圖，從綠橋出發，經過星光鎮，一路找到南島中央。這張圖記錄了 2025 年 4 月 28 日的路網，後續變化可在鐵道月報中查看。",
      openMap: "查看高畫質路線圖",
      stories: "路線故事",
      lines: {
        KS: { title: "東南主線", description: "從綠橋到南島中央，看看通往逍遙港的支線如何一步步變成輕便鐵路。" },
        HM: { title: "海蘭德本線", description: "最初的列車只在 KR 總部和青森之間往返。沿著舊月台，回顧這條路線向南延伸的過程。" },
        UW: { title: "地道西線", description: "為了往返兩間小屋，玩家建成了伺服器的第一條鐵路。後來，它併入了雪菲緩行線。" },
      },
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
    serverTour: "參觀伺服器",
  },
  en: {
    railway: {
      title: "Rail network map",
      description: "Trace the route from Green Bridge through Starlight Town to South Island Central. This map shows the network on April 28, 2025. Our monthly rail reports cover later changes.",
      openMap: "Open full-size map",
      stories: "Stories from the lines",
      lines: {
        KS: { title: "Southeastern Mainline", description: "Follow the line from Green Bridge to South Island Central and see how the branch to Xiaoyao Port became a light railway." },
        HM: { title: "Highlander Main Line", description: "Trains once ran only between KR Headquarters and Aomori. Visit the original platforms and follow the line south." },
        UW: { title: "Western Underpass Line", description: "A player wanted a faster way to travel between two homes. Follow the server’s first railway from its earliest tracks to the merger in 2024." },
      },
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
    serverTour: "Take a server tour",
  },
  jp: {
    railway: {
      title: "鉄道路線図",
      description: "グリーンブリッジから星光町を経て南島中央まで、路線図をたどってみましょう。2025年4月28日時点の路線図です。その後の変更は鉄道月報でご覧いただけます。",
      openMap: "路線図を原寸で見る",
      stories: "路線の歩み",
      lines: {
        KS: { title: "東南本線", description: "グリーンブリッジと南島中央を結ぶ本線。逍遥港へ向かう支線が軽便鉄道になるまでを紹介します。" },
        HM: { title: "ハイランダー本線", description: "開業時の運行区間は KR 本部から青森まで。かつてのホームを巡りながら、南へ延びていった路線の歩みをたどります。" },
        UW: { title: "地道西線", description: "二つの家を行き来するために敷いた線路が、サーバー初の鉄道に。開業から2024年の路線統合までを振り返ります。" },
      },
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
    serverTour: "サーバーを見学する",
  },
};
