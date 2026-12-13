import { useMemo, useState } from 'react'
import './App.css'

const initialMatches = [
  { id: 1, league: 'دوري الأبطال', round: 'ربع النهائي', time: '21:00', date: 'اليوم', home: 'ريال مدريد', away: 'مانشستر سيتي', homeShort: 'RM', awayShort: 'MC', homeColor: '#f5f5ef', awayColor: '#78a8f8', odds: ['2.10', '3.40', '3.10'], status: 'upcoming', result: null },
  { id: 2, league: 'الدوري الإنجليزي', round: 'الجولة 28', time: '20:30', date: 'اليوم', home: 'آرسنال', away: 'تشيلسي', homeShort: 'AR', awayShort: 'CH', homeColor: '#e54848', awayColor: '#3b82c4', odds: ['1.75', '3.80', '4.60'], status: 'upcoming', result: null },
  { id: 3, league: 'الدوري الإسباني', round: 'الجولة 24', time: '19:00', date: 'غداً', home: 'برشلونة', away: 'أتلتيكو مدريد', homeShort: 'FC', awayShort: 'AM', homeColor: '#7c3c8f', awayColor: '#d94b4b', odds: ['1.95', '3.50', '3.80'], status: 'upcoming', result: null },
  { id: 4, league: 'الدوري الإيطالي', round: 'الجولة 26', time: '22:45', date: 'غداً', home: 'إنتر ميلان', away: 'يوفنتوس', homeShort: 'IN', awayShort: 'JU', homeColor: '#4d82c5', awayColor: '#20242b', odds: ['2.25', '3.20', '3.30'], status: 'upcoming', result: null },
]

function Crest({ text, color, dark = false }) {
  return <div className="crest" style={{ '--crest': color, '--crest-text': dark ? '#fff' : '#17202a' }}>{text}</div>
}

function App() {
  const [matches, setMatches] = useState(initialMatches)
  const [tab, setTab] = useState('matches')
  const [league, setLeague] = useState('الكل')
  const [balance, setBalance] = useState(2500)
  const [selected, setSelected] = useState(null)
  const [choice, setChoice] = useState(null)
  const [stake, setStake] = useState(100)
  const [predictions, setPredictions] = useState([])
  const [notice, setNotice] = useState('')

  const leagues = useMemo(() => ['الكل', ...new Set(matches.map((match) => match.league))], [matches])
  const filteredMatches = league === 'الكل' ? matches : matches.filter((match) => match.league === league)

  function openPrediction(match, selectedChoice = null) {
    setSelected(match)
    setChoice(selectedChoice)
    setStake(100)
  }

  function submitPrediction() {
    if (!selected || choice === null) return
    const amount = Math.max(10, Number(stake) || 0)
    if (amount > balance) {
      setNotice('رصيدك غير كافٍ للتنبؤ')
      return
    }
    setBalance((value) => value - amount)
    setPredictions((value) => [...value, { id: Date.now(), matchId: selected.id, choice, stake: amount, potential: Math.round(amount * Number(selected.odds[choice])) }])
    setNotice('تم تسجيل تنبؤك بنجاح')
    setSelected(null)
  }

  function updateResult(matchId, result) {
    setMatches((value) => value.map((match) => match.id === matchId ? { ...match, status: 'finished', result } : match))
  }

  return (
    <div className="app-shell" dir="rtl">
      <header className="topbar">
        <button className="brand" onClick={() => setTab('matches')} aria-label="العودة للمباريات">
          <span className="brand-mark">S</span>
          <span>SportBet <b>Demo</b></span>
        </button>
        <nav className="desktop-nav" aria-label="التنقل الرئيسي">
          <button className={tab === 'matches' ? 'active' : ''} onClick={() => setTab('matches')}>المباريات</button>
          <button className={tab === 'predictions' ? 'active' : ''} onClick={() => setTab('predictions')}>تنبؤاتي <span>{predictions.length}</span></button>
        </nav>
        <div className="header-actions">
          <button className="balance" onClick={() => setNotice('نقاطك الافتراضية: ' + balance)}>
            <span className="coin">◆</span>
            <strong>{balance.toLocaleString('ar')}</strong>
            <small>نقطة</small>
          </button>
          <button className={`admin-button ${tab === 'admin' ? 'active' : ''}`} onClick={() => setTab('admin')}>لوحة الإدارة</button>
        </div>
      </header>

      {notice && <div className="toast" role="status">{notice}<button onClick={() => setNotice('')} aria-label="إغلاق">×</button></div>}

      <main>
        {tab === 'matches' && (
          <>
            <section className="hero-section">
              <div>
                <span className="eyebrow">المباراة الكبرى اليوم</span>
                <h1>توقّع النتيجة<br />واجمع النقاط</h1>
                <p>تنبؤات رياضية ترفيهية فقط، بلا أموال حقيقية.</p>
              </div>
              <div className="hero-match">
                <Crest text="RM" color="#f4f1de" />
                <div className="hero-score"><b>VS</b><span>21:00</span></div>
                <Crest text="MC" color="#78a8f8" dark />
              </div>
            </section>

            <section className="matches-section">
              <div className="section-heading">
                <div>
                  <span className="live-dot"></span>
                  <h2>المباريات المتاحة</h2>
                </div>
                <div className="league-filter">
                  {leagues.map((item) => (
                    <button key={item} className={league === item ? 'active' : ''} onClick={() => setLeague(item)}>{item}</button>
                  ))}
                </div>
              </div>

              <div className="match-grid">
                {filteredMatches.map((match) => (
                  <article className="match-card" key={match.id}>
                    <div className="match-meta">
                      <span>{match.league}</span>
                      <span>{match.round}</span>
                    </div>
                    <div className="teams">
                      <div className="team"><Crest text={match.homeShort} color={match.homeColor} dark={match.homeColor === '#20242b'} /><strong>{match.home}</strong></div>
                      <div className="match-time"><b>{match.status === 'finished' ? 'انتهت' : match.time}</b><span>{match.status === 'finished' ? match.result : match.date}</span></div>
                      <div className="team"><Crest text={match.awayShort} color={match.awayColor} dark /><strong>{match.away}</strong></div>
                    </div>
                    {match.status === 'upcoming' ? (
                      <div className="odds">
                        {['فوز الفريق الأول', 'تعادل', 'فوز الفريق الثاني'].map((label, index) => (
                          <button key={label} onClick={() => openPrediction(match, index)}><span>{label}</span><b>{match.odds[index]}</b></button>
                        ))}
                      </div>
                    ) : (
                      <div className="finished-banner">نتيجة المباراة: <b>{match.result}</b></div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'predictions' && (
          <section className="content-page">
            <div className="page-title"><span>◆</span><div><h1>تنبؤاتي</h1><p>تابع تنبؤاتك الحالية والنتائج</p></div></div>
            {predictions.length === 0 ? (
              <div className="empty-state"><span>⚽</span><h2>لا توجد تنبؤات بعد</h2><p>اختر مباراة من الصفحة الرئيسية وسجّل تنبؤك.</p><button onClick={() => setTab('matches')}>استعرض المباريات</button></div>
            ) : (
              <div className="prediction-list">
                {predictions.map((prediction) => {
                  const match = matches.find((item) => item.id === prediction.matchId)
                  const choiceText = ['فوز ' + match.home, 'تعادل', 'فوز ' + match.away][prediction.choice]
                  return <article key={prediction.id}><Crest text={match.homeShort} color={match.homeColor} /><div><h3>{match.home} × {match.away}</h3><p>تنبؤك: {choiceText}</p></div><div className="prediction-stats"><span>المبلغ</span><b>{prediction.stake} نقطة</b></div><div className="prediction-stats"><span>الفوز المتوقع</span><b>{prediction.potential} نقطة</b></div></article>
                })}
              </div>
            )}
          </section>
        )}

        {tab === 'admin' && (
          <section className="content-page">
            <div className="page-title"><span>⚙</span><div><h1>لوحة الإدارة</h1><p>إدارة المباريات وتسجيل النتائج التجريبية</p></div></div>
            <div className="admin-list">
              {matches.map((match) => (
                <article key={match.id}>
                  <Crest text={match.homeShort} color={match.homeColor} />
                  <div className="admin-match-name"><strong>{match.home} × {match.away}</strong><span>{match.league} • {match.time}</span></div>
                  {match.status === 'upcoming' ? (
                    <div className="admin-actions">
                      <button onClick={() => updateResult(match.id, '1 - 0')}>1 - 0</button>
                      <button onClick={() => updateResult(match.id, 'تعادل')}>تعادل</button>
                      <button onClick={() => updateResult(match.id, '0 - 1')}>0 - 1</button>
                    </div>
                  ) : <span className="final-result">النتيجة {match.result}</span>}
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {selected && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSelected(null)}>
          <div className="prediction-modal" role="dialog" aria-modal="true" aria-labelledby="prediction-title">
            <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            <span className="eyebrow">سجّل تنبؤك</span>
            <h2 id="prediction-title">{selected.home} × {selected.away}</h2>
            <div className="modal-options">
              {['فوز الأول', 'تعادل', 'فوز الثاني'].map((label, index) => (
                <button key={label} className={choice === index ? 'active' : ''} onClick={() => setChoice(index)}><span>{label}</span><b>{selected.odds[index]}</b></button>
              ))}
            </div>
            <label>عدد النقاط<input type="number" min="10" step="10" value={stake} onChange={(event) => setStake(event.target.value)} /></label>
            <div className="potential">الفوز المتوقع <strong>{choice !== null ? Math.round((Number(stake) || 0) * Number(selected.odds[choice])).toLocaleString('ar') : '—'} نقطة</strong></div>
            <button className="submit-prediction" disabled={choice === null} onClick={submitPrediction}>تأكيد التنبؤ</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
