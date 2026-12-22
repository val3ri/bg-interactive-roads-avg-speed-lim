// roads-config.js - Configuration file for cache generator

// Optional fields:
//   status: "pending"      - awaiting a metrological check, shown as not active and left out of the statistics
//   statusReason           - key from popup.statusReasons in locales/
//   pendingDirection       - only this direction is awaiting a check, the other one is active
//   added_on               - date the section was added to the map; all sections from the latest
//                            update are shown in red. Without it active_since is used
// For sections added on 2026-12-22, active_since is the date BG Toll published the section map,
// because the official list does not give a start date.
const ROAD_TRACKS = {
    highways: [
        {
            id: "am-trakia-krushovica-vakarel",
            name: "АМ Тракия (Крушовица - Вакарел)",
            startPoint: {
                name: "Крушовица",
                coordinates: [42.573843, 23.657359]
            },
            endPoint: {
                name: "Вакарел",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "vakarel.jpg",
                coordinates: [42.5504229, 23.7028117]
            },
            speedLimit: 140,
            distance: 4.828,
            "active_since": "2026-9-18",
            "added_on": "2026-12-22"
        },
        {
            id: "am-trakia-vakarel-ihtiman",
            name: "АМ Тракия (Вакарел - Ихтиман)",
            startPoint: {
                name: "Вакарел",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "vakarel.jpg",
                coordinates: [42.5504229, 23.7028117]
            },
            endPoint: {
                name: "Ихтиман",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "ihtiman.jpg",
                coordinates: [42.42702, 23.854146]
            },
            speedLimit: 140,
            distance: 19.16,
            "active_since": "2025-9-6"
        },
        {
            id: "am-trakia-shturkovo-calapica",
            name: "АМ Тракия (Щърково - Цалапица)",
            startPoint: {
                name: "Щърково",
                "description": "Камерите са на мост, към който няма отбивка",
                "image": "shtarkovo.jpg",
                coordinates: [42.2950521, 24.2321083]
            },
            endPoint: {
                name: "Цалапица",
                "description": "Камерите са на мост, към който няма отбивка",
                "image": "calapica.jpg",
                coordinates: [42.2049742, 24.5083902]
            },
            speedLimit: 140,
            distance: 25.4,
            "active_since": "2025-11-7"
        },
        {
            id: "am-trakia-calapica-radinovo",
            name: "АМ Тракия (Цалапица - Радиново)",
            startPoint: {
                name: "Цалапица",
                "description": "Камерите са на мост, към който няма отбивка",
                "image": "calapica.jpg",
                coordinates: [42.2049742, 24.5083902]
            },
            endPoint: {
                name: "Радиново",
                "description": "Камерите са на моста при бенз. Шел, Еко, р. Хепи и р. Макдоналдс",
                "image": "radinovo.jpg",
                coordinates: [42.1983262, 24.640272]
            },
            speedLimit: 140,
            distance: 10.936,
            "active_since": "2025-9-6"
        },
        {
            id: "am-trakia-radinovo-caracovo",
            name: "АМ Тракия (Радиново - Царацово)",
            startPoint: {
                name: "Радиново",
                "description": "Камерите са на моста при бенз. Шел, Еко, р. Хепи и р. Макдоналдс",
                "image": "radinovo.jpg",
                coordinates: [42.1983262, 24.640272]
            },
            endPoint: {
                name: "Царацово",
                "description": "Камерите са на мост, намиращ се до бензиностанция ЕКО",
                "image": "caracovo.jpg",
                coordinates: [42.207576, 24.687847]
            },
            speedLimit: 140,
            distance: 4.1,
            "active_since": "2025-11-7"
        },
        {
            id: "am-trakia-caracovo-trilistnik",
            name: "АМ Тракия (Царацово - Трилистник)",
            startPoint: {
                name: "Царацово",
                "description": "Камерите са на мост, намиращ се до бензиностанция ЕКО",
                "image": "caracovo.jpg",
                coordinates: [42.207576, 24.687847]
            },
            endPoint: {
                name: "Трилистник",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "trilistnik.jpg",
                coordinates: [42.216874, 24.860378]
            },
            speedLimit: 140,
            distance: 14.4,
            "active_since": "2025-11-7"
        },
        {
            id: "am-trakia-trilistnik-opulchenec",
            name: "АМ Тракия (Трилистник - Опълченец)",
            startPoint: {
                name: "Трилистник",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "trilistnik.jpg",
                coordinates: [42.216874, 24.860378]
            },
            endPoint: {
                name: "Опълченец",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "opulchenec.jpg",
                coordinates: [42.199578, 25.121238]
            },
            speedLimit: 140,
            distance: 22,
            "active_since": "2025-11-7"
        },
        {
            id: "am-trakia-opulchenec-chirpan",
            name: "АМ Тракия (Опълченец - Чирпан)",
            startPoint: {
                name: "Опълченец",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "opulchenec.jpg",
                coordinates: [42.199578, 25.121238]
            },
            endPoint: {
                name: "Чирпан",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "chirpan.jpg",
                coordinates: [42.200688, 25.280754]
            },
            speedLimit: 140,
            distance: 13.3,
            "active_since": "2025-11-7"
        },
        {
            id: "am-trakia-chirpan-pamukchii",
            name: "АМ Тракия (Чирпан - Памукчии)",
            startPoint: {
                name: "Чирпан",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "chirpan.jpg",
                coordinates: [42.200688, 25.280754]
            },
            endPoint: {
                name: "Памукчии",
                coordinates: [42.329609, 25.629861]
            },
            speedLimit: 140,
            distance: 32.879,
            "active_since": "2026-10-3",
            "added_on": "2026-12-22"
        },
        {
            id: "am-trakia-zagore-polsko-padarevo",
            name: "АМ Тракия (Загоре - Полско Пъдарево)",
            startPoint: {
                name: "Загоре",
                coordinates: [42.343747, 25.689656]
            },
            endPoint: {
                name: "Полско Пъдарево",
                coordinates: [42.465103, 26.071014]
            },
            speedLimit: 140,
            distance: 34.67,
            "active_since": "2026-10-20",
            "added_on": "2026-12-22"
        },
        {
            id: "am-trakia-polsko-padarevo-kabile",
            name: "АМ Тракия (Полско Пъдарево - Кабиле)",
            startPoint: {
                name: "Полско Пъдарево",
                coordinates: [42.465103, 26.071014]
            },
            endPoint: {
                name: "Кабиле",
                coordinates: [42.54067, 26.484135]
            },
            speedLimit: 140,
            distance: 35.87,
            "active_since": "2026-11-13",
            "added_on": "2026-12-22"
        },
        {
            id: "am-trakia-kabile-vodenichane",
            name: "АМ Тракия (Кабиле - Воденичане)",
            startPoint: {
                name: "Кабиле",
                coordinates: [42.54067, 26.484135]
            },
            endPoint: {
                name: "Воденичане",
                coordinates: [42.556901, 26.692689]
            },
            speedLimit: 140,
            distance: 17.74,
            "active_since": "2026-10-23",
            "added_on": "2026-12-22"
        },
        {
            id: "am-trakia-krastina-vetren",
            name: "АМ Тракия (Кръстина - Ветрен)",
            startPoint: {
                name: "Кръстина",
                "description": "Камерите са на мост, към който няма отбивка",
                "image": "krastina.jpg",
                coordinates: [42.5891704, 27.226427]
            },
            endPoint: {
                name: "Ветрен",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "vetren.jpg",
                coordinates: [42.5932305, 27.3858219]
            },
            speedLimit: 140,
            distance: 13.56,
            "active_since": "2026-03-30"
        },
        {
            id: "am-hemus-gornobogrov-churek",
            name: "АМ Хемус (Горни Богров - Чурек)",
            startPoint: {
                name: "Горни Богров",
                "description": "Камерите са на мост, към който няма отбивка",
                "image": "gornibogrov.jpg",
                coordinates: [42.7250609,23.5277128]
            },
            endPoint: {
                name: "Чурек",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "churek.jpg",
                coordinates: [42.7786819,23.7361551]
            },
            speedLimit: 140,
            distance: 20.2,
            "active_since": "2026-1-10",
        },
        {
            id: "am-hemus-belokopitovo-kaspichan",
            name: "АМ Хемус (Белокопитово - Каспичан)",
            startPoint: {
                name: "Белокопитово",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "belokopitovo.jpg",
                coordinates: [43.336986, 26.900171]
            },
            endPoint: {
                name: "Каспичан",
                "description": "Камерите са на мост, към който няма отбивка",
                "image": "kaspichan.jpg",
                coordinates: [43.323190, 27.149384]
            },
            speedLimit: 140,
            distance: 21.288,
            "active_since": "2025-9-6",
            status: "pending",
            statusReason: "roadworks",
        },
        {
            id: "am-hemus-devnia-ignatievo",
            name: "АМ Хемус (Девня - Игнатиево)",
            startPoint: {
                name: "Девня",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "devnia.jpg",
                coordinates: [43.227240, 27.583637]
            },
            endPoint: {
                name: "Игнатиево",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "ignatievo.jpg",
                coordinates: [43.240717, 27.781228]
            },
            speedLimit: 140,
            distance: 18.423,
            "active_since": "2025-9-6"
        },
        {
            id: "am-struma-marikostinovo-damianica",
            name: "АМ Струма (Марикостиново - Дамяница)",
            startPoint: {
                "name": "Марикостиново",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "marikostinovo.jpg",
                "coordinates": [41.4190444, 23.3338727]
            },
            endPoint: {
                "name": "Дамяница",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "damianica.jpg",
                "coordinates": [41.5145269,23.2716104]
            },
            speedLimit: 140,
            distance: 12.2,
            "active_since": "2026-1-10"
        },
        {
            id: "am-struma-sofia-malobuchino",
            name: "АМ Струма (София - тунел Мало Бучино)",
            startPoint: {
                "name": "София",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "am-struma-nachalo-sofia.jpg",
                "coordinates": [42.7107206, 23.2229235]
            },
            endPoint: {
                "name": "тунел Мало Бучино",
                "description": "Камерите са на метална конструкция над пътя след/преди тунела",
                "image": "tunel-malobuchino.jpg",
                "coordinates": [42.6778655, 23.1521632]
            },
            speedLimit: 140,
            distance: 7.5,
            "active_since": "2025-11-2"
        },
        {
            id: "am-struma-iaz-diakovo-diakovo",
            name: "АМ Струма (яз. Дяково - Дяково)",
            startPoint: {
                name: "яз. Дяково",
                coordinates: [42.34582, 23.095353]
            },
            endPoint: {
                name: "Дяково",
                coordinates: [42.324184, 23.095974]
            },
            speedLimit: 140,
            distance: 2.575,
            "active_since": "2026-8-31",
            "added_on": "2026-12-22"
        },
        {
            id: "am-struma-bulgarchevo-pokrovnik",
            name: "АМ Струма (Българчево - Покровник)",
            startPoint: {
                "name": "Покровник",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "pokorvnik.jpg",
                "coordinates": [41.991964, 23.054048]
            },
            endPoint: {
                "name": "Българчево",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "bulgarchevo.jpg",
                "coordinates": [42.011591, 23.044888]
            },
            speedLimit: 140,
            distance: 2.329,
            "active_since": "2025-9-6"
        },
        {
            id: "am-struma-dolna-gradeshnica-sandanski",
            name: "АМ Струма (Долна Градешница - Сандански)",
            startPoint: {
                name: "Долна Градешница",
                coordinates: [41.684632, 23.181644]
            },
            endPoint: {
                name: "Сандански",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "sandanski.jpg",
                coordinates: [41.5730168, 23.2396528]
            },
            speedLimit: 140,
            distance: 14.231,
            "active_since": "2026-8-28",
            "added_on": "2026-12-22"
        },
        {
            id: "am-struma-sandanski-damianica",
            name: "АМ Струма (Сандански - Дамяница)",
            startPoint: {
                "name": "Сандански",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "sandanski.jpg",
                "coordinates": [41.5730168, 23.2396528]
            },
            endPoint: {
                "name": "Дамяница",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "damianica.jpg",
                "coordinates": [41.514538, 23.2714067]
            },
            speedLimit: 140,
            distance: 7.306,
            "active_since": "2025-9-6"
        },
        {
            id: "am-marica-liubimec-momkovo",
            name: "АМ Марица (Момково - Любимец)",
            startPoint: {
                name: "Момково",
                "description": "Камерите са на мост, към който няма отбивка",
                "image": "momkovo.jpg",
                coordinates: [41.8323716, 26.1405215]
            },
            endPoint: {
                name: "Любимец",
                "description": "Камерите са на метална конструкция над пътя, до Маркет 'Мустафа'",
                "image": "liubimec.jpg",
                coordinates: [41.8626946, 26.0875656]
            },
            speedLimit: 140,
            distance: 5.9,
            "active_since": "2025-9-12"
        },
        {
            id: "am-marica-momkovo-svilengrad",
            name: "АМ Марица (Свиленград - Момково)",
            startPoint: {
                name: "Свиленград",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "svilengrad.jpg",
                coordinates: [41.7788533, 26.2175075]
            },
            endPoint: {
                name: "Момково",
                "description": "Камерите са на мост, към който няма отбивка",
                "image": "momkovo.jpg",
                coordinates: [41.8323716, 26.1405215]
            },
            speedLimit: 140,
            distance: 8.9,
            "active_since": "2025-9-12",
            pendingDirection: { from: "Момково", to: "Свиленград" }
        },
        {
            id: "am-marica-harmanli-liubimec",
            name: "АМ Марица (Любимец - Харманли)",
            startPoint: {
                name: "Любимец",
                "description": "Камерите са на метална конструкция над пътя, до Маркет 'Мустафа'",
                "image": "liubimec.jpg",
                coordinates: [41.8626946, 26.0875656]
            },
            endPoint: {
                name: "Харманли",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "harmanli.jpg",
                coordinates: [41.9579552, 25.8825804]
            },
            speedLimit: 140,
            distance: 20.9,
            "active_since": "2025-9-12"
        },
        {
            id: "skorostna-tangentna",
            name: "АМ Европа, Северна скоростна тангента (Илиянци - Чепинци)",
            startPoint: {
                "name": "Илиянци",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "chepinci.jpg",
                "coordinates": [
                    42.7653772,
                    23.2968856
                ]
            },
            endPoint: {
                "name": "Чепинци",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "ilianci.jpg",
                "coordinates": [
                    42.7195694,
                    23.4005384
                ]
            },
            speedLimit: 120,
            distance: 10.278,
            "active_since": "2025-9-6"
        }
    ],

    mainRoads: [
        {
            id: "I-1-2",
            name: "I-1 Срацимирово - Жеглица",
            startPoint: {
                "name": "Срацимирово",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "sratsimirovo.jpg",
                "coordinates": [
                    43.8202694,
                    22.757463
                ]
            },
            endPoint: {
                "name": "Жеглица",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "jeglica.jpg",
                "coordinates": [
                    43.878498,
                    22.7892937
                ]
            },
            speedLimit: 90,
            distance: 7.5,
            "active_since": "2025-10-24"
        },
        {
            id: "I-2",
            name: "I-2 Струйно - Шумен",
            startPoint: {
                "name": "Струйно",
                "description": "Камерите са на метална конструкция над пътя на входа на Струйно",
                "image": "struino.jpg",
                "coordinates": [
                    43.3621074,
                    26.8511336
                ]
            },
            endPoint: {
                "name": "Шумен",
                "description": "Камерите са на метална конструкция над пътя преди кръгово движение",
                "image": "shumen.jpg",
                "coordinates": [
                    43.3173846,
                    26.9201329
                ]
            },
            speedLimit: 90,
            distance: 7.648,
            "active_since": "2025-9-6"
        },
        {
            id: "I-3-1",
            name: "I-3 Долни Дъбник - Телиш",
            startPoint: {
                "name": "Долни Дъбник",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "dolni-dubnik.jpg",
                "coordinates": [
                    43.4162825,
                    24.4707422
                ]
            },
            endPoint: {
                "name": "Телиш",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "telish.jpg",
                "coordinates": [
                    43.3261765,
                    24.2721534
                ]
            },
            speedLimit: 90,
            distance: 21.878,
            "active_since": "2025-9-6"
        },
        {
            id: "I-3-2",
            name: "I-3 Пейчиново - Горна Студена",
            startPoint: {
                "name": "Пейчиново",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "peychinovo.jpg",
                "coordinates": [
                    43.4420639,
                    25.610221
                ]
            },
            endPoint: {
                "name": "Горна Студена",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "gorna-studena.jpg",
                "coordinates": [
                    43.4163286,
                    25.3580126
                ]
            },
            speedLimit: 90,
            distance: 21.2,
            "active_since": "2025-10-24"
        },
        {
            id: "I-4-2",
            name: "I-4 Сопот - Голец",
            startPoint: {
                "name": "Сопот",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "sopot.jpg",
                "coordinates": [
                    43.0342221,
                    24.3820344
                ]
            },
            endPoint: {
                "name": "Голец",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "golec.jpg",
                "coordinates": [
                    43.0429322,
                    24.597864
                ]
            },
            speedLimit: 90,
            distance: 17.9,
            "active_since": "2025-10-24"
        },
        {
            id: "I-4-3",
            name: "I-4 Ряховците - Богатово",
            startPoint: {
                "name": "Ряховците",
                "description": "Камерите са на метална конструкция над пътя преди/след бензиностанцията",
                "image": "riahovcite.jpg",
                "coordinates": [
                    43.0331772,
                    25.0108456
                ]
            },
            endPoint: {
                "name": "Богатово",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "bogatovo.jpg",
                "coordinates": [
                    43.0427039,
                    25.215283
                ]
            },
            speedLimit: 90,
            distance: 16.9,
            "active_since": "2025-10-24"
        },
        {
            id: "I-4-4",
            name: "I-4 Богатово - Момин сбор",
            startPoint: {
                "name": "Богатово",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "bogatovo.jpg",
                "coordinates": [
                    43.0427039,
                    25.215283
                ]
            },
            endPoint: {
                "name": "Момин сбор",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "momin-sbor.jpg",
                "coordinates": [
                    43.0889017,
                    25.4860294
                ]
            },
            speedLimit: 90,
            distance: 23.7,
            "active_since": "2025-10-24"
        },
        {
            id: "I-4-6",
            name: "I-4 Моравица - Омуртаг",
            startPoint: {
                name: "Моравица",
                coordinates: [43.1587, 26.129333]
            },
            endPoint: {
                name: "Омуртаг",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "omurtag.jpg",
                coordinates: [43.11822, 26.4149195]
            },
            speedLimit: 90,
            distance: 28.74,
            "active_since": "2026-11-3",
            "added_on": "2026-12-22"
        },
        {
            id: "I-4-5",
            name: "I-4 Омуртаг - Пролаз",
            startPoint: {
                "name": "Омуртаг",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "omurtag.jpg",
                "coordinates": [43.11822, 26.4149195]
            },
            endPoint: {
                "name": "Пролаз",
                "description": "Камерите са на метална конструкция над пътя близо до заведение на пътя",
                "image": "prolaz.jpg",
                "coordinates": [43.196735, 26.5025829]
            },
            speedLimit: 90,
            distance: 13.4,
            "active_since": "2025-11-2"
        },
        {
            id: "I-5-1",
            name: "I-5 Полски Тръмбеш - Поликраище",
            startPoint: {
                "name": "Полски Тръмбеш",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "polski-trambesh.jpg",
                "coordinates": [
                    43.3719622,
                    25.6443753
                ]
            },
            endPoint: {
                "name": "Поликраище",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "polikraishte.jpg",
                "coordinates": [
                    43.1890999,
                    25.6218701
                ]
            },
            speedLimit: 90,
            distance: 21,
            "active_since": "2025-10-5"
        },
        {
            id: "I-5-2",
            name: "I-5 Обретеник - Тръстеник",
            startPoint: {
                "name": "Обретеник",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "obretenik.jpg",
                "coordinates": [
                    43.571866,
                    25.8221363
                ]
            },
            endPoint: {
                "name": "Тръстеник",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "trastenik.jpg",
                "coordinates": [
                    43.6397457,
                    25.8724194
                ]
            },
            speedLimit: 90,
            distance: 8.7,
            "active_since": "2025-10-5"
        },
        {
            id: "I-5-3",
            name: "I-5 Одяланик - Тръстеник",
            startPoint: {
                "name": "Одяланик",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "odialanik.jpg",
                "coordinates": [
                    43.7564031,
                    25.9065885
                ]
            },
            endPoint: {
                "name": "Тръстеник",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "trastenik.jpg",
                "coordinates": [
                    43.6397457,
                    25.8724194
                ]
            },
            speedLimit: 90,
            distance: 14.5,
            "active_since": "2025-10-5"
        },
        {
            id: "I-5-4",
            name: "I-5 Поликраище - Самоводене",
            startPoint: {
                "name": "Поликраище",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "polikraishte.jpg",
                "coordinates": [
                    43.1890999,
                    25.6218701
                ]
            },
            endPoint: {
                "name": "Самоводене",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "samovodene.jpg",
                "coordinates": [
                    43.1341997,
                    25.6132668
                ]
            },
            speedLimit: 90,
            distance: 6.5,
            "active_since": "2025-10-24"
        },
        {
            id: "I-5-5",
            name: "I-5 Казанлък - Ягода",
            startPoint: {
                "name": "Казанлък",
                "description": "Камерите са на метална конструкция над пътя до бензиностанции Лукоил",
                "image": "kazanluk.jpg",
                "coordinates": [42.6135757, 25.4354488]
            },
            endPoint: {
                "name": "Ягода",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "qgoda.jpg",
                "coordinates": [42.5475989, 25.5593451]
            },
            speedLimit: 90,
            distance: 13.2,
            "active_since": "2025-11-2"
        },
        {
            id: "I-5-6",
            name: "I-5 Шипка - Крън",
            startPoint: {
                name: "Шипка",
                coordinates: [42.715599, 25.323435]
            },
            endPoint: {
                name: "Крън",
                coordinates: [42.65417, 25.379904]
            },
            speedLimit: 90,
            distance: 8.897,
            "active_since": "2026-9-30",
            "added_on": "2026-12-22"
        },
        {
            id: "I-8",
            name: "I-8 Ихтиман - Мирово",
            startPoint: {
                name: "Ихтиман",
                coordinates: [42.460625, 23.8031]
            },
            endPoint: {
                name: "Мирово",
                coordinates: [42.379368, 23.876376]
            },
            speedLimit: 90,
            distance: 11.472,
            "active_since": "2026-7-29",
            "added_on": "2026-12-22"
        },
        {
            id: "II-55",
            name: "II-55 Килифарево - Въглевци",
            startPoint: {
                "name": "Килифарево",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "kilifarevo.jpg",
                "coordinates": [42.9996142, 25.614714]
            },
            endPoint: {
                "name": "Въглевци",
                "description": "Камерите са на метална конструкция над пътя",
                "image": "vuglevci.jpg",
                "coordinates": [42.90692, 25.6494827]
            },
            speedLimit: 90,
            distance: 13.2,
            "active_since": "2025-11-2"
        }
    ],

    secondaryRoads: []
};

// IMPORTANT: This export is required for the cache generator to work
if (typeof window !== 'undefined') {
    window.RoadsConfig = {
        ROAD_TRACKS
    };
    console.log('✅ RoadsConfig loaded successfully');
}