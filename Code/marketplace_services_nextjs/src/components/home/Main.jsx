import SearchForm from "../service-providers/SearchForm";
export default function Main(){return <section className="shell market-search" aria-labelledby="market-title"><div className="letreiro-board">
 <svg className="letreiro-corner" viewBox="0 0 160 100" aria-hidden="true" focusable="false"><path fill="currentColor" d="M0 0H155L110 15 142 19 75 35 91 40 23 66 47 68 0 100Z"/></svg>
 <div className="letreiro-copy"><h1 id="market-title"><span>Encontre ajuda</span><span>para sua rotina</span></h1>
 <svg className="letreiro-rays" viewBox="0 0 88 90" aria-hidden="true" focusable="false"><path fill="currentColor" d="M5 9Q1 3 11 5L53 29Q61 36 50 34ZM3 45Q-2 37 10 39L46 43Q53 49 44 51ZM12 81Q5 85 5 77L49 62Q61 62 53 69Z"/></svg>
 <svg className="letreiro-rays right" viewBox="0 0 88 90" aria-hidden="true" focusable="false"><path fill="currentColor" d="M5 9Q1 3 11 5L53 29Q61 36 50 34ZM3 45Q-2 37 10 39L46 43Q53 49 44 51ZM12 81Q5 85 5 77L49 62Q61 62 53 69Z"/></svg></div>
 <SearchForm/>
 <svg className="letreiro-swipe" viewBox="0 0 1120 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M-20 32Q100 17 240 27T550 26T850 22T1140 6" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" pathLength="1" className="letreiro-draw"/><path d="M0 36Q120 26 230 34L252 36 153 37 112 39 0 40Z" fill="currentColor"/></svg>
 </div></section>;}
