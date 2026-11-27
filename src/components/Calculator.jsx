import { Calculator as Calc, CarFront, BusFront, Plus, Minus, MapPin } from 'lucide-react'
import { tours, quote, airportFee, rates } from '../data'

export default function Calculator({ lang,t,trip,setTrip,price,onBook,currency }) {
  const calc=quote(trip)
  function change(key,value) { setTrip(prev=>({...prev,[key]:value})) }
  return <section id="calculator" className="calc-section"><div id="guide" className="wrap calculator-grid">
    <div><div className="eyebrow"><span/>{t('TRIP PLANNER','ПЛАНИРОВАНИЕ')}</div><h2>{t('Calculate your trip','Рассчитайте поездку')}</h2>
      <div className="calc-fields"><label className="field">{t('Destination','Направление')}<select value={trip.tourId} onChange={e=>change('tourId',e.target.value)}>{tours.map(tour=><option key={tour.id} value={tour.id}>{tour.name[lang]}</option>)}</select></label>
      <fieldset><legend>{t('Travel style','Формат поездки')}</legend><div className="segments">{[['jeep',CarFront,t('Private jeep','Индивидуальный джип')],['bus',BusFront,t('Group bus','Групповой автобус')]].map(([id,Icon,label])=><button key={id} aria-pressed={trip.format===id} onClick={()=>change('format',id)}><Icon size={17}/>{label}</button>)}</div></fieldset>
      <div className="calc-row"><div><span className="field-label">{t('Guests','Количество гостей')}</span><div className="stepper"><button disabled={trip.guests===1} aria-label={t('Remove one guest','Убрать одного гостя')} onClick={()=>change('guests',trip.guests-1)}><Minus size={16}/></button><output>{trip.guests}</output><button disabled={trip.guests===15} aria-label={t('Add one guest','Добавить одного гостя')} onClick={()=>change('guests',trip.guests+1)}><Plus size={16}/></button></div></div>
      <label className="field">{t('Pickup','Место встречи')}<select value={trip.transfer} onChange={e=>change('transfer',e.target.value)}><option value="hotel">{t('Hotel · included','Отель · включено')}</option><option value="airport">{t('Airport transfer','Трансфер из аэропорта')}</option></select></label></div></div>
    </div><aside className="quote-box" aria-live="polite"><div className="quote-title"><Calc size={20}/>{t('Your trip estimate','Расчёт стоимости')}</div><div className="quote-line"><span>{trip.format==='jeep'?t('Private jeeps','Внедорожники'):t('Bus seats','Места в автобусе')} × {trip.format==='jeep'?calc.cars:trip.guests}</span><b>{price(calc.transport)}</b></div><div className="quote-line"><span>{trip.transfer==='hotel'?t('Hotel pickup','Встреча в отеле'):t('Airport transfer','Встреча в аэропорту')}</span><b>{calc.transfer?price(calc.transfer):t('Included','Включено')}</b></div>
      <div className="quote-total"><span>{t('Group total','Итого за группу')}</span><strong>{price(calc.total)}</strong></div><p>{price(calc.perGuest)} {t('per guest','за человека')}</p><button className="btn amber" onClick={onBook}>{t('Request this trip','Оставить заявку')}</button>
      <small>{t('Estimate uses fixed rates','Расчёт по фиксированному курсу')} · 1 USD = {rates.EUR} EUR = {rates.KZT} KZT. {t('Airport pickup','Аэропорт')}: {price(airportFee)} / {t('up to 4 guests','до 4 гостей')}.</small>
    </aside>
  </div></section>
}
