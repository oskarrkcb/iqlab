import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLang } from '../i18n/LanguageContext';
import { L } from '../i18n/lang';
import './Landing.css';

export default function Landing() {
  const { t } = useLang();
  const lnd = t.landing;
  const observerRef = useRef(null);
  // Add .page-landing to body so Navbar.css can apply the 55% opacity variant
  useEffect(() => {
    document.body.classList.add('page-landing');
    return () => document.body.classList.remove('page-landing');
  }, []);

  useEffect(() => {
    // Unified observer for all reveal classes
    observerRef.current = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          // Respect data-d attribute for stagger delay
          const delay = e.target.dataset.d ? parseInt(e.target.dataset.d, 10) : 0;
          setTimeout(() => e.target.classList.add('visible'), delay);
          observerRef.current.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.fade-up, .fade-left, .fade-right').forEach(el =>
      observerRef.current.observe(el)
    );

    // Animated bar fills
    const barObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.lnd-mb-fill[data-w]').forEach((el, i) => {
            setTimeout(() => { el.style.width = el.dataset.w + '%'; }, i * 120);
          });
          barObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    document.querySelectorAll('.lnd-mini-bars').forEach(el => barObserver.observe(el));

    // Count-up for IQ KPIs
    function animateCount(el) {
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(ease * target) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));

    return () => {
      observerRef.current?.disconnect();
      barObserver.disconnect();
      countObserver.disconnect();
    };
  }, []);

  const marqueeItems = ['Number Series','Matrix Puzzle','Dual N-Back','Speed Math','Ravens Matrices','Schulte Tables','Stroop Test','Mental Rotation','Chimp Test','Algo Thinking','Marathon Mode','vs Bot'];

  return (
    <div>
      {/* HERO */}
      <section className="lnd-hero">
        <div className="lnd-hero-bg" />
        <img
          src="/mario-hero.webp"
          alt=""
          className="lnd-hero-img"
          fetchpriority="high"
          loading="eager"
          decoding="async"
          width="1200"
          height="800"
        />
        <div className="lnd-hero-content">
          <div className="lnd-eyebrow lnd-hero-fade" style={{animationDelay:'0.2s'}}>
            <div className="lnd-eyebrow-line" />
            {lnd.eyebrow}
            <div className="lnd-eyebrow-line" />
          </div>
          <h1 className="lnd-headline lnd-hero-fade" style={{animationDelay:'0.4s'}}>
            {lnd.headline1}
            <span className="dim">{lnd.headline2}</span>
          </h1>
          <div className="lnd-actions lnd-hero-fade" style={{animationDelay:'0.7s'}}>
            <Link to="/training" className="btn-fill">{lnd.ctaTrain} <span>→</span></Link>
            <Link to="/dashboard" className="btn-glass">{lnd.ctaDashboard} ↗</Link>
          </div>
        </div>
        <div className="lnd-scroll-hint lnd-hero-fade" style={{animationDelay:'1.2s'}}>
          <div className="lnd-scroll-line" />
          <span className="lnd-scroll-text">{L('Scroll', 'Scrollen')}</span>
        </div>
      </section>

      {/* STATS BAR */}
      <div className="lnd-stats">
        <div className="lnd-stats-inner">
          <div className="lnd-stat-block fade-up" data-d="0"><div className="lnd-stat-num">20+</div><div className="lnd-stat-lbl">{lnd.statsExLabel}</div></div>
          <div className="lnd-stat-block fade-up" data-d="100"><div className="lnd-stat-num">6</div><div className="lnd-stat-lbl">{lnd.statsDomsLabel}</div></div>
          <div className="lnd-stat-block fade-up" data-d="200"><div className="lnd-stat-num">5 min</div><div className="lnd-stat-lbl">{lnd.statsMinLabel}</div></div>
          <div className="lnd-stat-block fade-up" data-d="300"><div className="lnd-stat-num">{lnd.statsFreeVal}</div><div className="lnd-stat-lbl">{lnd.statsFreeLabel}</div></div>
        </div>
      </div>

      {/* MARQUEE */}
      <div className="lnd-marquee-wrap">
        <div className="lnd-marquee-track">
          {[...marqueeItems, ...marqueeItems].map((item, i) => (
            <span key={i} className="lnd-mq-item">{item}<span className="lnd-mq-dot"/></span>
          ))}
        </div>
      </div>

      {/* WHY IQLAB */}
      <div>
        <div className="lnd-split">
          <div className="lnd-split-img fade-left" data-d="0">
            <img src="/nasa-brain.webp" alt="Neural" loading="lazy" decoding="async" />
            <div className="lnd-img-fade" />
          </div>
          <div className="lnd-split-content">
            <div className="lnd-eye fade-right" data-d="100">{lnd.whyTag}</div>
            <h2 className="lnd-h2 fade-right" data-d="200">{lnd.whyHeadline1}<br/><span className="muted">{lnd.whyHeadline2}</span></h2>
            <p className="lnd-sub fade-right" data-d="300">{lnd.whyDesc}</p>
            <div className="lnd-feat-list">
              <div className="lnd-feat-item fade-right" data-d="400"><span className="lnd-feat-num">01</span><div><h4>{lnd.feat1Title}</h4><p>{lnd.feat1Desc}</p></div></div>
              <div className="lnd-feat-item fade-right" data-d="500"><span className="lnd-feat-num">02</span><div><h4>{lnd.feat2Title}</h4><p>{lnd.feat2Desc}</p></div></div>
              <div className="lnd-feat-item fade-right" data-d="600"><span className="lnd-feat-num">03</span><div><h4>{lnd.feat3Title}</h4><p>{lnd.feat3Desc}</p></div></div>
            </div>
          </div>
        </div>
      </div>

      {/* WHAT YOU GET — BENTO */}
      <section className="lnd-section" style={{background:'var(--bg2)',borderTop:'1px solid var(--border)'}}>
        <div className="lnd-s-inner">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end'}}>
            <div><div className="lnd-eye fade-up" data-d="0">{lnd.bentoTag}</div><h2 className="lnd-h2 fade-up" data-d="100">{lnd.bentoHeadline1}<br/><span className="muted">{lnd.bentoHeadline2}</span></h2></div>
            <p className="lnd-sub fade-up" data-d="200" style={{textAlign:'right'}}>{lnd.bentoDesc}</p>
          </div>
          <div className="lnd-bento">
            <div className="lnd-b w2 fade-up" data-d="100">
              <div className="lnd-b-num">01 — {lnd.bento1Tag}</div>
              <div className="lnd-b-title">{lnd.bento1Title}</div>
              <div className="lnd-b-desc">{lnd.bento1Desc}</div>
              <div className="lnd-live-label"><span className="lnd-live-dot"/>{L('Example session', 'Beispiel-Session')}</div>
              <div className="lnd-mini-bars">
                <div className="lnd-mb-row"><span className="lnd-mb-lbl">{lnd.mbMem}</span><div className="lnd-mb-track"><div className="lnd-mb-fill" data-w="78"/></div><span className="lnd-mb-val">78%</span></div>
                <div className="lnd-mb-row"><span className="lnd-mb-lbl">{lnd.mbSpeed}</span><div className="lnd-mb-track"><div className="lnd-mb-fill" data-w="62"/></div><span className="lnd-mb-val">62%</span></div>
                <div className="lnd-mb-row"><span className="lnd-mb-lbl">{lnd.mbLogic}</span><div className="lnd-mb-track"><div className="lnd-mb-fill" data-w="85"/></div><span className="lnd-mb-val">85%</span></div>
                <div className="lnd-mb-row"><span className="lnd-mb-lbl">{lnd.mbFocus}</span><div className="lnd-mb-track"><div className="lnd-mb-fill" data-w="71"/></div><span className="lnd-mb-val">71%</span></div>
              </div>
            </div>
            <div className="lnd-b fade-up" data-d="200"><div className="lnd-b-num">02 — {lnd.bento2Tag}</div><div className="lnd-b-title">{lnd.bento2Title}</div><div className="lnd-b-desc">{lnd.bento2Desc}</div><Link to="/dashboard" className="lnd-b-tag">{lnd.ctaDashboard} →</Link></div>
            <div className="lnd-b fade-up" data-d="300"><div className="lnd-b-num">03 — {lnd.bento3Tag}</div><div className="lnd-b-title">{lnd.bento3Title}</div><div className="lnd-b-desc">{lnd.bento3Desc}</div><Link to="/training" className="lnd-b-tag">{lnd.bento3Cta} →</Link></div>
            <div className="lnd-b fade-up" data-d="400"><div className="lnd-b-num">04 — vs Bot</div><div className="lnd-b-title">{lnd.bento4Title}</div><div className="lnd-b-desc">{lnd.bento4Desc}</div><span className="lnd-b-tag">Coming: 1v1 →</span></div>
            <div className="lnd-b w2 fade-up" data-d="500"><div className="lnd-b-num">05 — {lnd.bento5Tag}</div><div className="lnd-b-title">{lnd.bento5Title}</div><div className="lnd-b-desc">{lnd.bento5Desc}</div><span className="lnd-b-tag" style={{color:'var(--white)',borderColor:'rgba(255,255,255,0.14)'}}>100% Free</span></div>
          </div>
        </div>
      </section>

      {/* EXERCISES */}
      <section className="lnd-section" style={{background:'var(--bg)',borderTop:'1px solid var(--border)'}}>
        <div className="lnd-s-inner">
          <div className="lnd-games-head">
            <div><div className="lnd-eye fade-up" data-d="0">{lnd.gamesTag}</div><h2 className="lnd-h2 fade-up" data-d="100">{lnd.gamesHeadline}</h2></div>
            <Link to="/training" className="btn-glass fade-up" data-d="200">{lnd.gamesViewAll} →</Link>
          </div>
          <div className="lnd-games-grid">
            {[
              {cat:L('Logic','Logik'),name:L('Number Series','Zahlenreihen'),desc:L('Identify patterns in number sequences','Erkenne Muster in Zahlenfolgen')},
              {cat:'IQ',name:L('Matrix Puzzle','Matrix-Rätsel'),desc:L('Solve number grids and patterns','Löse Zahlengitter und Muster')},
              {cat:L('Memory','Gedächtnis'),name:'Dual N-Back',desc:L('A classic task for working memory','Ein Klassiker fürs Arbeitsgedächtnis')},
              {cat:L('Math','Mathe'),name:'Speed Math',desc:L('Push your arithmetic speed','Werde schneller im Kopfrechnen')},
              {cat:L('Focus','Fokus'),name:L('Schulte Tables','Schulte-Tafeln'),desc:L('Train peripheral vision and attention','Trainiere Blickfeld und Aufmerksamkeit')},
              {cat:'IQ',name:L('Matrices','Matrizen'),desc:L('Abstract reasoning with shapes','Abstraktes Denken mit Formen')},
              {cat:L('Memory','Gedächtnis'),name:L('Chimp Test','Chimp-Test'),desc:L('Beat the chimp at visual memory','Schlag den Schimpansen beim Bildgedächtnis')},
              {cat:L('Logic','Logik'),name:L('Syllogisms','Syllogismen'),desc:L('Master logical deduction','Meistere logische Schlüsse')},
            ].map((g, i) => (
              <Link key={g.name} to="/training" className={`lnd-g-card fade-up`} data-d={i * 80}>
                <div className="lnd-g-cat">{g.cat}</div>
                <div className="lnd-g-name">{g.name}</div>
                <div className="lnd-g-desc">{g.desc}</div>
                <span className="lnd-g-arr">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* EVERY DOMAIN */}
      <div>
        <div className="lnd-split-compact">
          <div className="lnd-split-content left">
            <div className="lnd-eye fade-left" data-d="0">{lnd.modulesTag}</div>
            <h2 className="lnd-h2 fade-left" data-d="100">{lnd.modulesHeadline1}<br/><span className="muted">{lnd.modulesHeadline2}</span></h2>
            <p className="lnd-sub fade-left" data-d="200">{lnd.modulesDesc}</p>
          </div>
          <div className="lnd-split-img fade-right" data-d="0">
            <img src="/gemini-domain.webp" alt="Neural connections" loading="lazy" decoding="async" style={{objectPosition:'center top'}} />
          </div>
        </div>
      </div>

      {/* NEURO SCORE */}
      <div className="lnd-iq-wrap">
        <div className="lnd-iq-img fade-left" data-d="0">
          <img src="/resource-iq.webp" alt="Brain Training" loading="lazy" decoding="async" />
        </div>
        <div className="lnd-iq-content">
          <div className="lnd-eye fade-right" data-d="100">{lnd.iqTag}</div>
          <h2 className="lnd-h2 fade-right" data-d="200">{lnd.iqHeadline1}<br/><span className="muted">{lnd.iqHeadline2}</span></h2>
          <p className="lnd-sub fade-right" data-d="300">{lnd.iqDesc}</p>
          <div className="lnd-iq-kpis fade-right" data-d="400">
            <div className="lnd-iq-kpi"><div className="lnd-iq-kpi-v blue" data-count="87">0</div><div className="lnd-iq-kpi-l">Neuro Score</div></div>
            <div className="lnd-iq-kpi"><div className="lnd-iq-kpi-v" data-count="84" data-suffix="%">0%</div><div className="lnd-iq-kpi-l">{L('Logic', 'Logik')}</div></div>
            <div className="lnd-iq-kpi"><div className="lnd-iq-kpi-v" data-count="76" data-suffix="%">0%</div><div className="lnd-iq-kpi-l">{L('Patterns', 'Muster')}</div></div>
          </div>
          <Link to="/training" className="btn-fill fade-right" data-d="500" style={{alignSelf:'flex-start',marginTop:'8px'}}>{lnd.ctaTrain} →</Link>
        </div>
      </div>

      {/* CTA */}
      <section className="lnd-cta">
        <div className="lnd-cta-glow" />
        <div className="lnd-cta-inner">
          <div className="lnd-cta-eye fade-up" data-d="0">{lnd.ctaEye}</div>
          <div className="lnd-cta-h fade-up" data-d="150">{lnd.ctaHeadline1}<span className="dim">{lnd.ctaHeadline2}</span></div>
          <div className="lnd-cta-acts fade-up" data-d="300">
            <Link to="/training" className="btn-fill">{lnd.ctaTrain} →</Link>
            <Link to="/dashboard" className="btn-glass">{lnd.ctaDashboard}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
