import { useState } from 'react'
import { ChevronDown, Globe2, Menu, X, Wallet } from 'lucide-react'
import { company } from '../data'

export function Logo() {
  return <a href="#home" className="brand" aria-label={company.name}><img src="/sun.svg" width="48" height="40" alt=""/><span>KAZAKHSTAN<small>TRAVEL</small></span></a>
}
export default function Header({lang,setLang,currency,setCurrency,t,address,onConnect,walletError}) {
  const [open,setOpen] = useState(false)
  const links = [['home',t('Home','Главная')],['tours',t('Tours','Туры')],['experiences',t('Experiences','Активности')],['about',t('About Us','О нас')],['guide',t('Travel Guide','Путеводитель')]]
  const nav = links.map(([id,label])=><a key={id} href={'#'+id} onClick={()=>setOpen(false)}>{label}</a>)
  return <header className="site-header"><div className="header-row wrap"><Logo/>
    <nav className="desktop-nav" aria-label={t('Main navigation','Навигация')}>{nav}</nav>
    <div className="header-tools"><label className="currency"><select aria-label={t('Currency','Валюта')} value={currency} onChange={e=>setCurrency(e.target.value)}>{['USD','EUR','KZT'].map((code,i)=><option key={code} value={code}>{code} ({['$','€','₸'][i]})</option>)}</select><ChevronDown size={12}/></label>
      <div className="languages"><Globe2 size={14}/>{['en','ru'].map(code=><button key={code} aria-pressed={code===lang} onClick={()=>setLang(code)}>{code.toUpperCase()}</button>)}</div>
      <button className="btn outlined wallet-connect" onClick={onConnect} title={address || 'MetaMask'}><Wallet size={15}/>{address?address.slice(0,6)+'…'+address.slice(-4):t('Connect Wallet','Кошелёк')}</button>
      <a className="btn amber header-cta" href="#calculator">{t('Plan My Trip','Подобрать тур')}</a><button className="menu-button" aria-expanded={open} aria-label={t('Menu','Меню')} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
    </div></div>{walletError&&<p className="wallet-error wrap" role="alert">{walletError}</p>}{open&&<nav className="mobile-nav">{nav}<a href="#calculator" onClick={()=>setOpen(false)}>{t('Plan My Trip','Подобрать тур')}</a></nav>}</header>
}