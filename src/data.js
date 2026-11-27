export const company = {
  name: 'Kazakhstan Travel', domain: 'almaty-travel.kz', since: 2011,
  regions: { en: 'Europe, the USA, Asia and the Middle East', ru: 'Европы, США, Азии и Ближнего Востока' },
  phone: '+7 777 525 98 85', tel: '+77775259885', whatsapp: 'https://wa.me/77775259885',
  email: 'kztravel@mail.ru', instagram: '@kazakhstan_travel',
  reviews: 'https://maps.app.goo.gl/5MTxgYuDsBBvLiHL9'
}

const bi = (en, ru) => ({ en, ru })
const stop = (time, en, ru) => ({ time, place: bi(en, ru) })

const classicTours = [
  {
    id: 'charyn', photo: 'charyn', name: bi('Charyn & Black Canyons', 'Чарынский и Чёрный каньоны'),
    detail: bi('The Valley of Castles and the black cliffs above the Charyn River.', 'Долина замков и чёрные скалы над рекой Чарын.'),
    duration: bi('1 day · 10–11 hrs', '1 день · 10–11 ч'), km: 200, jeep: 190, bus: 45, day: true,
    coords: '43.351° N, 79.080° E',
    plan: [stop('07:30','Hotel pickup in Almaty','Выезд из отеля в Алматы'),stop('10:30','Walk through the Valley of Castles','Прогулка по Долине замков'),stop('12:30','Lunch break by the river','Обед у реки'),stop('14:30','Black Canyon viewpoint','Смотровая площадка Чёрного каньона'),stop('18:30','Return to Almaty','Возвращение в Алматы')]
  },
  {
    id: 'kolsai', photo: 'kolsai', name: bi('Kolsai & Kaindy Lakes', 'Озёра Кольсай и Каинды'),
    detail: bi('Walk the forested shores of Kolsai and see Kaindy’s submerged spruce forest.', 'Прогулка вдоль Кольсая и затопленный еловый лес на озере Каинды.'),
    duration: bi('1–2 days', '1–2 дня'), km: 300, jeep: 240, bus: 55, day: true, coords: '42.983° N, 78.324° E',
    plan: [stop('06:00','Depart Almaty for Saty','Выезд из Алматы в Саты'),stop('10:30','Transfer and walk to Kaindy','Пересадка и прогулка к озеру Каинды'),stop('13:30','Lunch stop in Saty','Остановка на обед в Саты'),stop('15:00','Walk along Lower Kolsai Lake','Прогулка вдоль Нижнего Кольсая'),stop('21:00','Return to your hotel','Возвращение в отель')],
    variant: bi('For a two-day visit, stay in Saty after Kaindy. Explore Kolsai at 09:00 on day two and return to Almaty around 18:00. Request an overnight quote.', 'На два дня: после Каинды — ночёвка в Саты. На второй день в 09:00 прогулка по Кольсаю, около 18:00 возвращение в Алматы. Цена ночёвки согласуется отдельно.')
  },
  {
    id: 'altyn', photo: 'altyn-emel', name: bi('Altyn-Emel National Park', 'Нацпарк Алтын-Эмель'),
    detail: bi('The Singing Dune and the chalk ridges of the Aktau Mountains.', 'Поющий бархан и меловые хребты гор Актау.'),
    duration: bi('1–2 days', '1–2 дня'), km: 300, jeep: 290, bus: 75, day: true, minibus: true, coords: '43.862° N, 78.561° E',
    plan: [stop('06:00','Pickup in Almaty','Выезд из Алматы'),stop('10:00','Park entry at Basshi','Въезд в парк через Басши'),stop('12:00','Singing Dune walk','Прогулка на Поющий бархан'),stop('14:30','Lunch and return journey','Обед и обратная дорога'),stop('19:30','Arrival in Almaty','Прибытие в Алматы')],
    variant: bi('The two-day version adds a night in Basshi and the Aktau Mountains at 09:00 on day two. Return around 20:00. Park tracks require a 4×4 or specialist vehicle. Overnight price on request.', 'На два дня: ночёвка в Басши, горы Актау в 09:00 второго дня, возвращение около 20:00. По парку едем на внедорожнике или спецтранспорте. Цена ночёвки по запросу.')
  },
  {
    id:'bao', photo:'big-almaty', name:bi('Big Almaty Lake', 'Большое Алматинское озеро'),
    detail:bi('An alpine lake and mountain viewpoints in the Ile-Alatau range.', 'Горное озеро и панорамы Иле-Алатау со смотровых площадок.'),
    duration:bi('Half day · 5 hrs','Полдня · 5 ч'), km:28, jeep:110, bus:35, day:true, minibus:true, coords:'43.054° N, 76.985° E',
    plan:[stop('08:00','Hotel pickup','Выезд из отеля'),stop('09:00','Arrival at the gorge','Прибытие в ущелье'),stop('10:00','Lake viewpoint, subject to access','Площадка у озера с учётом режима доступа'),stop('11:30','Mountain panorama stop','Остановка у горной панорамы'),stop('13:00','Return to the city','Возвращение в город')],
    variant:bi('Your guide confirms the permitted access, walking distance and timing before the trip.', 'Гид заранее уточнит разрешённый способ подъезда, пешую дистанцию и время.')
  },
  {
    id:'assy', photo:null, name:bi('Assy Plateau & Turgen Falls', 'Плато Ассы и Тургеньские водопады'),
    detail:bi('Mountain pastures above the Turgen Gorge and a waterfall walk.', 'Высокогорные пастбища над Тургеньским ущельем и тропа к водопаду.'),
    duration:bi('1 day · 9 hrs','1 день · 9 ч'), km:120, jeep:180, bus:45, day:true, coords:'43.219° N, 77.869° E',
    plan:[stop('07:30','Depart from your hotel','Выезд из отеля'),stop('09:30','Walk in Turgen Gorge','Прогулка в Тургеньском ущелье'),stop('12:00','Lunch break','Остановка на обед'),stop('13:00','Assy Plateau by off-road transfer','Пересадка на внедорожник и подъём на Ассы'),stop('16:30','Return to Almaty','Возвращение в Алматы')]
  },
  {
    id:'grand', photo:'kolsai', name:bi('Golden Ring of Zhetysu', 'Золотое кольцо Семиречья'),
    detail:bi('Charyn, Kolsai and Kaindy, with a night in a Kazakh yurt.', 'Чарын, Кольсай и Каинды с ночёвкой в казахской юрте.'),
    duration:bi('2 days · 1 yurt night','2 дня · 1 ночь в юрте'), km:300, jeep:420, bus:125, overnight:true, coords:'43.067° N, 78.408° E',
    plan:[stop('07:00','Day 1 · Leave Almaty','День 1 · Выезд из Алматы'),stop('10:00','Walk in Charyn Canyon','Прогулка по Чарынскому каньону'),stop('15:00','Lower Kolsai Lake','Нижнее Кольсайское озеро'),stop('18:00','Dinner stop and yurt stay','Остановка на ужин и ночёвка в юрте'),stop('08:30','Day 2 · Kaindy and the sunken forest','День 2 · Каинды и затопленный лес'),stop('12:30','Lunch in Saty','Обед в Саты'),stop('18:30','Arrive back in Almaty','Возвращение в Алматы')]
  }
].map(tour => ({
  ...tour,
  included: [
    bi('Pickup at your Almaty hotel', 'Встреча в вашем отеле в Алматы'),
    bi('Transport along the route and an English-speaking guide', 'Транспорт по маршруту и англоговорящий гид'),
    ...(tour.overnight ? [bi('One night in a Kazakh yurt', 'Одна ночь в казахской юрте')] : [])
  ]
}))

export const rates = { USD: 1, EUR: 0.92, KZT: 500 }
const featuredTrips = [
  ['canyon-lake', 'Charyn Canyon & Kolsai Lakes', 'Чарынский каньон и озёра Кольсай', 'charyn', 240, [
    bi('06:00 Almaty pickup · 09:30 Valley of Castles walk · 13:30 lunch in Saty · 15:00 Lower Kolsai Lake · 21:00 return.', '06:00 выезд из Алматы · 09:30 Долина замков · 13:30 обед в Саты · 15:00 Нижний Кольсай · 21:00 возвращение.')
  ]],
  ['lakes-canyons','Lakes & Canyons Adventure','Озёра и каньоны','kolsai',420,[
    bi('07:00 leave Almaty · 10:00 Charyn Canyon · 15:00 Lower Kolsai · 18:00 settle into a yurt near Saty.','07:00 выезд из Алматы · 10:00 Чарын · 15:00 Нижний Кольсай · 18:00 юрта в окрестностях Саты.'),
    bi('08:30 transfer and walk to Kaindy · 13:00 lunch · 18:30 return to Almaty.','08:30 переезд и прогулка к Каинды · 13:00 обед · 18:30 возвращение в Алматы.')
  ]],
  ['wild-kazakhstan','The Wild Kazakhstan Experience','Дикий Казахстан','altyn-emel',710,[
    bi('07:00 pickup · 11:00 Basshi · 15:00 Singing Dune walk · 18:00 overnight in Basshi.','07:00 выезд · 11:00 Басши · 15:00 Поющий бархан · 18:00 ночёвка в Басши.'),
    bi('08:00 drive to Charyn · 13:00 Valley of Castles · 17:00 arrive in Saty.','08:00 переезд к Чарыну · 13:00 Долина замков · 17:00 прибытие в Саты.'),
    bi('08:00 Lower Kolsai walk · 12:30 lunch · 18:00 Almaty.','08:00 прогулка по Нижнему Кольсаю · 12:30 обед · 18:00 Алматы.')
  ]],
  ['road-trip','The Ultimate Kazakhstan Road Trip','Большое путешествие по Казахстану','format-jeeps',820,[
    bi('08:00 depart Almaty · 12:00 Basshi · 15:00 Singing Dune · 18:00 guesthouse.','08:00 выезд из Алматы · 12:00 Басши · 15:00 Поющий бархан · 18:00 гостевой дом.'),
    bi('08:00 head into the park · 10:00 Aktau Mountains · 16:00 return to Basshi.','08:00 выезд в парк · 10:00 горы Актау · 16:00 возвращение в Басши.'),
    bi('08:00 depart · 13:00 Charyn Canyon · 17:00 evening in Saty.','08:00 выезд · 13:00 Чарынский каньон · 17:00 вечер в Саты.'),
    bi('07:30 Kaindy forest · 13:00 Lower Kolsai Lake · 20:00 arrival in Almaty.','07:30 лес на Каинды · 13:00 Нижний Кольсай · 20:00 прибытие в Алматы.')
  ]]
]
const overview = [
  bi('Red sandstone and an alpine lake on one long day from Almaty.','Красный песчаник и горное озеро за один насыщенный день из Алматы.'),
  bi('Take the slow road through Charyn, Kolsai and Kaindy, with a night near Saty.','Чарын, Кольсай и Каинды в спокойном темпе с ночёвкой рядом с Саты.'),
  bi('Follow the Singing Dune, the canyon trails and the forested lakeshore.','Поющий бархан, тропы каньона и хвойный лес у озера.'),
  bi('From the chalk hills of Aktau to the sunken forest of Kaindy in a private 4×4.','От меловых гор Актау до затопленного леса Каинды на индивидуальном внедорожнике.')
]
export const tours = [
  ...featuredTrips.map(([id,en,ru,photo,jeep,days],i)=>({
    id, productId:101+i, name:bi(en,ru), photo, jeep, days, featured:true, privateOnly:true,
    detail:overview[i], day:days.length===1, overnight:id==='lakes-canyons', km:300, coords:'43° N, 78° E',
    duration:bi(days.length+' '+(days.length===1?'day':'days'),days.length+' '+(days.length===1?'день':'дня')),
    included:[...classicTours[0].included,...(id==='lakes-canyons'?[bi('One yurt night near Saty','Ночь в юрте рядом с Саты')]:[])]
  })),
  ...classicTours.map((tour,i)=>({...tour,productId:i+1}))
]
export const airportFee = 25
export const defaultTrip = { tourId: 'charyn', format: 'jeep', guests: 2, transfer: 'hotel' }
export function quote(trip) {
  const tour = tours.find(item => item.id === trip.tourId)
  const cars = Math.ceil(trip.guests / 4)
  const transport = trip.format === 'jeep' ? tour.jeep * cars : tour.bus * trip.guests
  const transfer = trip.transfer === 'airport' ? cars * airportFee : 0
  return { cars, transport, transfer, total: transport + transfer, perGuest: (transport + transfer) / trip.guests }
}
export function money(amount, currency, lang) {
  return formatAmount(amount * rates[currency], currency, lang)
}
export function formatAmount(amount, currency, lang) {
  const fractionDigits = currency === 'KZT' || Math.round(amount * 100) % 100 === 0 ? 0 : 2
  return new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-US', {
    style: 'currency', currency, currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits
  }).format(amount)
}
export function almatyToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Almaty', year:'numeric', month:'2-digit', day:'2-digit' }).format(new Date())
}
export const reviews = [
  { name:'Kelly L', date:'2025-05-07', tour:bi('Horse riding near Shymbulak','Конная прогулка у Шымбулака'), text:bi('We went horse riding near Shymbulak, and it was great!', 'Мы катались на лошадях недалеко от Шымбулака, и это было здорово!') },
  { name:'Peakle R', date:'2025-10-28', tour:bi('Guided adventure','Поездка с гидом'), text:bi('Highly recommend if you want a fun, flexible, and photo-filled adventure!', 'Очень рекомендую, если хочется весёлого путешествия с гибким маршрутом и множеством фотографий!') }
]
