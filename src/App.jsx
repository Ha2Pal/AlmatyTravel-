import { useEffect, useState } from 'react'
import { MapPin, Compass, Star, ShieldCheck, UsersRound, Wallet, CarFront, ChevronLeft, ChevronRight, Calculator as Calc, ClipboardList, MessageCircle, FileCheck2, Phone, Mail, Instagram, Camera } from 'lucide-react'
import Header, { Logo } from './components/Header'
import RealPhoto from './components/RealPhoto'
import Catalog from './components/Catalog'
import Calculator from './components/Calculator'
import TripDialog, { ManagerDialog } from './components/TripDialog'
import { company, defaultTrip, money, reviews } from './data'
import { connectWallet } from './journal'

function readPref(key, values) {
  try { const saved=localStorage.getItem(key);if(values.includes(saved))return saved } catch {}
  return values[0]
}
export default function App() {
  const [lang,setLang]=useState(()=>readPref('kt-lang',['en','ru']))
  const [currency,setCurrency]=useState(()=>readPref('kt-currency',['USD','EUR','KZT']))
  const [slide,setSlide]=useState(0)
  const [trip,setTrip]=useState(defaultTrip)
  const [modal,setModal]=useState(null)
  const [address,setAddress]=useState('')
  const [walletError,setWalletError]=useState('')
  const t=(en,ru)=>lang==='en'?en:ru
  const price=amount=>money(amount,currency,lang)
  useEffect(()=>{
    document.documentElement.lang=lang
    document.title=lang==='en'?'Kazakhstan Travel — Tours from Almaty':'Kazakhstan Travel — Туры из Алматы'
    try{localStorage.setItem('kt-lang',lang);localStorage.setItem('kt-currency',currency)}catch{}
  },[lang,currency])
  const gallery=[
    ['hero-guests',t('Charyn Canyon','Чарынский каньон'),'43.351° N, 79.080° E',t('A smiling traveller gives a thumbs-up in Charyn Canyon','Улыбающийся путешественник поднимает большой палец в Чарынском каньоне')],
    ['jeep-tour',t('On a jeep tour','На джип-туре'),'43.2° N, 76.9° E',t('A man standing beside a white touring 4×4 on the steppe','Мужчина рядом с белым внедорожником в степи')],
    ['bus-tour',t('Turgen Gorge','Тургеньское ущелье'),'43.30° N, 77.59° E',t('A family posing together under the trees in Turgen Gorge','Семья позирует у деревьев в Тургеньском ущелье')]
  ]
  const postcards = [
    ['kolsai', t('Kolsai Lake','Озеро Кольсай'), '42.983° N, 78.324° E'],
    ['altyn-emel', t('Singing Dune','Поющий бархан'), '43.862° N, 78.561° E'],
    ['charyn', t('Charyn Canyon','Чарынский каньон'), '43.351° N, 79.080° E']
  ]
  const photo=gallery[slide]
  const postcard=postcards[slide]
  function show(mode,tour,format) {setModal({mode,trip:{...defaultTrip,tourId:tour.id,format:format==='bus'?'bus':'jeep'}})}
  async function handleConnectWallet() {
    try {
      setAddress(await connectWallet())
      setWalletError('')
    } catch (error) {
      setWalletError(error.code===4001
        ? t('Wallet connection was cancelled.','Подключение кошелька отменено.')
        : error.message==='NO_WALLET'
          ? t('Install MetaMask to connect a wallet.','Установите MetaMask, чтобы подключить кошелёк.')
          : t('Could not connect the wallet. Please try again.','Не удалось подключить кошелёк. Попробуйте ещё раз.'))
    }
  }
  const wa=company.whatsapp+'?text='+encodeURIComponent(t('Hello! I am planning a trip from Almaty.','Здравствуйте! Я планирую поездку из Алматы.'))
  return <div id="home"><a className="skip" href="#main">{t('Skip to content','Перейти к содержимому')}</a>
    <Header {...{lang,setLang,currency,setCurrency,t,address,walletError}} onConnect={handleConnectWallet}/>
    <main id="main"><section className="hero"><div className="wrap hero-grid"><div className="hero-copy">
      <div className="location-chip"><MapPin size={14}/>{t('ALMATY, KAZAKHSTAN','АЛМАТЫ, КАЗАХСТАН')}</div>
      {lang==='en'?<><h1>Discover <em>Kazakhstan<span>.</span></em></h1><p className="hero-lead">Private jeep tours &amp; small-group bus trips</p></>:<h1 className="ru-title">Индивидуальные джип-туры и автобусные экскурсии <em>по Казахстану</em><small>для иностранных гостей</small></h1>}
      <p className="hero-text">{t('Take a private 4×4 for 1–4 or join a group of 6–15. Our English-speaking guides have welcomed international guests to the mountains and canyons safely for 15 years.','Джип для 1–4 гостей или автобус для группы из 6–15 человек. Уже 15 лет наши англоговорящие гиды организуют безопасные поездки по горам и каньонам.')}</p>
      <div className="hero-actions"><a className="btn amber" href="#tours"><Compass size={18}/>{t('Explore tours','Смотреть туры')}</a><a className="btn outlined" href="#calculator"><Calc size={17}/>{t('Trip calculator','Калькулятор')}</a></div>
    </div><div className="hero-gallery">
      <div className="hero-frame"><RealPhoto file={photo[0]} alt={photo[3]} location={photo[1]} coords={photo[2]} lang={lang} priority/><div className="photo-shade"/>
        <div className="gallery-label"><Camera size={14}/>{t('From our trips','Из наших поездок')}</div>
        <div className="photo-bottom"><div aria-live="polite"><span><MapPin size={14}/>{t('ALMATY REGION','АЛМАТИНСКАЯ ОБЛАСТЬ')}</span><h3>{photo[1]}</h3></div><div className="slide-controls"><button aria-label={t('Previous photo','Предыдущее фото')} onClick={()=>setSlide((slide+2)%3)}><ChevronLeft size={18}/></button><button aria-label={t('Next photo','Следующее фото')} onClick={()=>setSlide((slide+1)%3)}><ChevronRight size={18}/></button></div></div>
      </div>
      <div className="postcard" aria-hidden="true"><RealPhoto file={postcard[0]} alt="" coords={postcard[2]} lang={lang} priority/><span>{postcard[1]}</span></div>
      <a className="rating-card" href="#reviews"><div className="rating-score"><Star fill="currentColor" size={19}/>4.9</div><div className="rating-info"><span aria-hidden="true">★★★★★</span><b>TripAdvisor &amp; Google Reviews</b></div></a>
    </div></div>
    <div className="wrap hero-trust">{[[UsersRound,t('5,000+ happy travellers','5 000+ счастливых туристов')],[Wallet,t('Pay on arrival · no hidden fees','Оплата на месте без скрытых сборов')],[CarFront,'Toyota 4×4 & Mercedes Sprinter']].map(([Icon,txt])=><div key={txt}><Icon/>{txt}</div>)}</div></section>
    <Catalog {...{t,lang,price,show}}/>
    <Calculator {...{t,lang,trip,setTrip,price,currency}} onBook={()=>setModal({mode:'book',trip:{...trip}})}/>
    <section id="reviews" className="section wrap"><div className="section-head"><div className="eyebrow"><span/>{t('GUEST REVIEWS','ОТЗЫВЫ ГОСТЕЙ')}</div><h2>{t('Stories from our guests','Впечатления наших гостей')}</h2></div><div className="reviews-grid">{reviews.map(r=><figure className="review" key={r.name}><span className="stars">★★★★★</span><blockquote>“{r.text[lang]}”</blockquote><figcaption><span className="initial">{r.name[0]}</span><div><strong>{r.name}</strong><small>{r.tour[lang]} · {new Intl.DateTimeFormat(lang,{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(r.date))}</small></div></figcaption></figure>)}</div>
    <a className="review-link" href={company.reviews} target="_blank" rel="noreferrer">{t('Read guest reviews on Google','Прочитать отзывы в Google')}</a>
    <div className="why"><h3>{t('Why international guests choose us','Почему иностранные гости выбирают нас')}</h3><div>{[[ShieldCheck,t('Travel insurance','Страховка')],[FileCheck2,t('Official tour agreement','Официальный договор')],[MessageCircle,t('24/7 WhatsApp support','Поддержка 24/7 в WhatsApp')]].map(([Icon,title])=><span key={title}><Icon size={18}/>{title}</span>)}</div></div></section>
    </main><footer id="contacts"><div id="about" className="wrap footer-grid"><div><Logo/><p>{t('Welcoming guests from ','Принимаем гостей из ')}{company.regions[lang]} {t('since 2011.','с 2011 года.')}</p></div>
    <div><h3>{t('Contact our team','Контакты')}</h3><a href={'tel:'+company.tel}><Phone/>{company.phone}</a><a href={'mailto:'+company.email}><Mail/>{company.email}</a><a href="https://www.instagram.com/kazakhstan_travel/" target="_blank" rel="noreferrer"><Instagram/>{company.instagram}</a></div><div><h3>{t('Plan a tour from Almaty','Подобрать тур из Алматы')}</h3><a className="btn green" href={wa} target="_blank" rel="noreferrer"><MessageCircle size={17}/>{t('Chat on WhatsApp','Написать в WhatsApp')}</a></div></div>
    <div className="wrap copyright"><span>© {new Date().getFullYear()} Kazakhstan Travel</span><button className="manager-link" aria-haspopup="dialog" onClick={()=>setModal({mode:'manager'})}><ClipboardList size={15}/>{t('Booking requests (demo)','Заявки менеджера (демо)')}</button><span>{company.domain}</span></div></footer>
    <a className="wa-float" href={wa} target="_blank" rel="noreferrer" aria-label="WhatsApp"><MessageCircle size={24}/></a>
    {modal?.mode === 'manager' ? <ManagerDialog {...{t,lang}} onClose={()=>setModal(null)}/> :
      modal && <TripDialog key={modal.mode} mode={modal.mode} initial={modal.trip} {...{t,lang,currency,price}} onClose={()=>setModal(null)} onBook={value=>setModal({mode:'book',trip:value})}/>}
  </div>
}
