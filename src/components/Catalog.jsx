import {useState} from 'react'
import { CarFront, BusFront, UsersRound, Check, Route, MapPin, Mountain, Waves, Compass, Clock3 } from 'lucide-react'
import RealPhoto from './RealPhoto'
import { tours } from '../data'

export default function Catalog({lang,t,price,show}) {
  const [filter,setFilter]=useState('featured')
  const [mood,setMood]=useState('')
  const moods=[
    ['wow',Mountain,t('Big landscapes','Большие пейзажи'),['charyn','canyon-lake','wild-kazakhstan','altyn']],
    ['lakes',Waves,t('Quiet lakes','Тихие озёра'),['kolsai','lakes-canyons','grand']],
    ['adventure',Compass,t('Adventure','Приключения'),['assy','altyn','wild-kazakhstan','road-trip']],
    ['short',Clock3,t('Short on time','Мало времени'),['bao','charyn','canyon-lake']]
  ]
  const filters=[['featured',t('Featured tours','Лучшие туры')],['all',t('All tours','Все туры')],['jeep',t('Private 4×4','Джип 4×4')],['bus',t('Group bus','Групповой автобус')],['day',t('1 day','1 день')],['overnight',t('2 days in a yurt','2 дня с юртой')]]
  const formats=[
    ['jeep','format-jeeps',CarFront,t('Private 4×4 Jeep','Индивидуальный джип 4×4'),t('1–4 guests','1–4 гостя'),t('Toyota Land Cruiser or Prado, a local driver-guide and stops at your own pace.','Toyota Land Cruiser или Prado, местный гид-водитель и остановки в вашем ритме.')],
    ['bus','format-group',BusFront,t('Group Bus / Minivan','Автобус / минивэн'),t('6–15 guests','6–15 гостей'),t('A comfortable Mercedes Sprinter or touring coach with an international group.','Комфортабельный Mercedes Sprinter или туристический автобус и интернациональная группа.')]
  ]
  const selectedMood=moods.find(([id])=>id===mood)
  const shown=tours.filter(v=>selectedMood?selectedMood[3].includes(v.id):filter==='featured'?v.featured:filter==='bus'?!v.privateOnly:filter==='day'?v.day:filter==='overnight'?v.overnight:true)
  return <section id="tours" className="section wrap"><div className="section-heading"><div><span className="kicker">{t('FROM ALMATY','ИЗ АЛМАТЫ')}</span><h2>{t('Explore Our Tours','Туры по Казахстану')}</h2></div><p>{t('Your adventure. Your pace. Your Kazakhstan.','Ваше путешествие. Ваш ритм. Ваш Казахстан.')}</p></div>
    <div className="mood-picker"><h3>{t('Pick your mood','Выберите настроение')}</h3><div className="mood-options" role="group" aria-label={t('Filter tours by mood','Подбор туров по настроению')}>
      {moods.map(([id,Icon,label])=><button type="button" key={id} aria-pressed={mood===id} onClick={()=>{setMood(mood===id?'':id);setFilter('all')}}><Icon size={17}/>{label}</button>)}
    </div></div>
    <div id="experiences" className="formats-grid">{formats.map(([id,file,Icon,title,pax,desc])=><button type="button" className="format-card" key={id} aria-pressed={filter===id} onClick={()=>{setMood('');setFilter(id);document.getElementById('route-filters').scrollIntoView()}}>
      <div className="format-photo"><RealPhoto file={file} alt={title} lang={lang} coords="43.35° N, 79.08° E"/></div><div className="format-info"><div className="format-top"><Icon size={22}/><span className="badge"><UsersRound size={13}/>{pax}</span></div><h3>{title}</h3><p>{desc}</p></div></button>)}</div>
    <div id="route-filters" className="filter-row">{filters.map(([id,label])=><button key={id} aria-pressed={id===filter&&!mood} onClick={()=>{setMood('');setFilter(id)}}>{label}</button>)}</div>
    <div className="tour-grid">{shown.map(tour=><article className="tour-card" key={tour.id}><div className="tour-photo"><RealPhoto file={tour.photo} alt={tour.name[lang]} coords={tour.coords} lang={lang}/></div><div className="tour-content"><span className="tour-meta">{tour.duration[lang]} · {tour.privateOnly?t('Private tour','Индивидуальный тур'):t('Jeep or group','Джип или группа')}</span><h3>{tour.name[lang]}</h3><p>{tour.detail[lang]}</p>
      <div className="prices"><div><small>{t('Private 4×4 · per car','Джип 4×4 · за авто')}</small><b>{price(tour.jeep)}</b></div>{!tour.privateOnly&&<div><small>{t('Group · per person','Группа · за гостя')}</small><b>{price(tour.bus)}</b></div>}</div>
      <div className="card-actions"><button onClick={()=>show('program',tour,filter)}><Route size={15}/>{t('Itinerary','Программа')}</button><button className="btn small amber" onClick={()=>show('book',tour,filter)}>{t('Book tour','Забронировать')}</button></div></div></article>)}</div>
  </section>
}