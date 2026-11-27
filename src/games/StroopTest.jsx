import { useState, useEffect, useRef, useCallback } from 'react';
import { GameStats, GameTimer, Feedback, GameEnd, HighScoreBanner } from './GameShell';
import { useKeySelect } from './useKeySelect';
import { R, pick, shuf } from './utils';
import { L } from '../i18n/lang';
const GAME_ID = 'stroop';

const ALL_COLORS = [
  { name: 'Red', de: 'Rot', css: '#ef4444' },
  { name: 'Blue', de: 'Blau', css: '#3b82f6' },
  { name: 'Green', de: 'Grün', css: '#22c55e' },
  { name: 'Yellow', de: 'Gelb', css: '#eab308' },
  { name: 'Purple', de: 'Lila', css: '#a78bfa' },
  { name: 'Orange', de: 'Orange', css: '#f59e0b' },
  { name: 'Pink', de: 'Pink', css: '#ec4899' },
  { name: 'Cyan', de: 'Türkis', css: '#06b6d4' },
];
// Shown name of a color in the current language
const colorName = (c) => L(c.name, c.de);

const COLOR_COUNT = { easy: 4, medium: 6, hard: 6, 'really-hard': 8 };
const SESSION_TIME = { easy: 45, medium: 45, hard: 40, 'really-hard': 30 };
const CONGRUENT_RATE = { easy: 0, medium: 0, hard: 0.25, 'really-hard': 0.30 };

const ZEN_QUESTIONS = 40; // Zen: a fixed set of words at your own pace, no clock

export default function StroopTest({ onBack, difficulty = 'medium', timerMode = 'timed' }) {
  const zen = timerMode === 'zen';
  const COLOR_MAP = ALL_COLORS.slice(0, COLOR_COUNT[difficulty] || 6);
  const sessionTime = SESSION_TIME[difficulty] || 45;
  const congruentRate = CONGRUENT_RATE[difficulty] || 0;
  const canSwitchMode = difficulty === 'really-hard';

  const [sc, setSc] = useState(0);
  const [sr, setSr] = useState(0);
  const [timeLeft, setTimeLeft] = useState(sessionTime);
  const [word, setWord] = useState('');
  const [displayColor, setDisplayColor] = useState('');
  const [options, setOptions] = useState([]);
  const [correctIdx, setCorrectIdx] = useState(0);
  const [fb, setFb] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [ended, setEnded] = useState(false);
  const [mode, setMode] = useState('intro'); // intro, playing
  const [questionMode, setQuestionMode] = useState('ink'); // 'ink' or 'word'
  const timerRef = useRef(null);
  const timeRef = useRef(45);
  const scRef = useRef(0);
  const srRef = useRef(0);
  const okRef = useRef(0);
  const answeredRef = useRef(0);

  const genQ = useCallback(() => {
    const isCongruent = Math.random() < congruentRate;
    // Pick word and ink color
    const wordColor = pick(COLOR_MAP);
    let inkColor;
    if (isCongruent) {
      inkColor = wordColor; // word matches ink
    } else {
      do { inkColor = pick(COLOR_MAP); } while (inkColor.name === wordColor.name);
    }

    // For really-hard: randomly switch between 'ink' and 'word' mode
    const qMode = canSwitchMode && Math.random() < 0.4 ? 'word' : 'ink';
    setQuestionMode(qMode);

    setWord(colorName(wordColor));
    setDisplayColor(inkColor.css);
    setAnswered(false); setFb(null);

    // The correct answer depends on the question mode
    const correctColor = qMode === 'word' ? wordColor : inkColor;

    // Options: always include the correct answer + distractors
    const others = COLOR_MAP.filter(c => c.name !== correctColor.name);
    const distractors = shuf(others).slice(0, 3);
    const opts = shuf([correctColor, ...distractors]);
    setOptions(opts);
    setCorrectIdx(opts.indexOf(correctColor));
  }, [congruentRate, canSwitchMode]); // eslint-disable-line

  const startGame = useCallback(() => {
    setSc(0); setSr(0); setEnded(false);
    scRef.current = 0; srRef.current = 0; okRef.current = 0; answeredRef.current = 0; timeRef.current = sessionTime;
    setTimeLeft(sessionTime);
    setMode('playing');
    clearInterval(timerRef.current);
    if (!zen) {
      timerRef.current = setInterval(() => {
        timeRef.current -= 0.1;
        setTimeLeft(timeRef.current);
        if (timeRef.current <= 0) {
          clearInterval(timerRef.current);
          setEnded(true);
        }
      }, 100);
    }
    genQ();
  }, [genQ, sessionTime, zen]);

  useEffect(() => () => clearInterval(timerRef.current), []);
  useEffect(() => { scRef.current = sc; }, [sc]);

  const answer = useCallback((i) => {
    if (answered) return;
    setAnswered(true);
    answeredRef.current++;
    if (i === correctIdx) {
      okRef.current++;
      srRef.current++;
      const pts = 5 + Math.min(srRef.current, 10);
      scRef.current += pts;
      if (!zen) timeRef.current = Math.min(sessionTime, timeRef.current + 0.8);
      setSr(srRef.current); setSc(scRef.current);
      setFb({ type: 'ok', msg: `+${pts}` });
    } else {
      srRef.current = 0;
      if (!zen) timeRef.current = Math.max(0, timeRef.current - 3);
      setSr(0);
      setFb({ type: 'err', msg: zen ? colorName(options[correctIdx]) : `${colorName(options[correctIdx])} · −3s` });
    }
    if (zen && answeredRef.current >= ZEN_QUESTIONS) {
      setTimeout(() => setEnded(true), 600);
      return;
    }
    setTimeout(genQ, 600);
  }, [answered, correctIdx, options, genQ, sessionTime, zen]);

  useKeySelect(answer, options.length || 4, answered);

  if (mode === 'intro') {
    return (
      <div className="game-frame">
      <HighScoreBanner gameId={GAME_ID} />
        <div style={{ textAlign: 'center', padding: '40px 20px' }}>
          <h3 style={{ fontSize: 22, marginBottom: 12 }}>{L('Stroop Test', 'Stroop-Test')}</h3>
          <p style={{ color: 'var(--gray2)', fontSize: 14, marginBottom: 8, maxWidth: 420, margin: '0 auto 8px' }}>
            {L('A color name will be displayed in a ', 'Ein Farbwort erscheint in einer ')}<b>{L('different ink color', 'anderen Schriftfarbe')}</b>.
          </p>
          <p style={{ color: 'var(--gray2)', fontSize: 14, marginBottom: 24, maxWidth: 420, margin: '0 auto 24px' }}>
            {L('Your job: identify the ', 'Deine Aufgabe: Erkenne die ')}<b>{L('ink color', 'Schriftfarbe')}</b>{L(', not the word.', ', nicht das Wort.')}
            {canSwitchMode ? L(" Sometimes you'll be asked what the WORD says instead!", ' Manchmal wird stattdessen gefragt, was das WORT sagt!') : ''}
            {L(' This trains cognitive interference control.', ' Das trainiert die Kontrolle über Störreize.')}
          </p>
          <div style={{ marginBottom: 24 }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 48, fontWeight: 900, color: '#3b82f6' }}>{L('Red', 'Rot')}</span>
            <p style={{ color: 'var(--gray3)', fontSize: 12, marginTop: 8 }}>{L('↑ Answer: Blue (the ink color, not the word)', '↑ Antwort: Blau, die Schriftfarbe, nicht das Wort')}</p>
          </div>
          <button className="btn btn-primary btn-lg" onClick={startGame}>{L('Start', 'Start')}</button>
        </div>
      </div>
    );
  }

  if (ended) {
    const label = zen
      ? L(`${scRef.current} points · ${ZEN_QUESTIONS} words (Zen)`, `${scRef.current} Punkte · ${ZEN_QUESTIONS} Wörter (Zen)`)
      : L(`${scRef.current} points in ${sessionTime}s`, `${scRef.current} Punkte in ${sessionTime}s`);
    return <GameEnd gameId={GAME_ID} score={scRef.current} correct={okRef.current} total={answeredRef.current} label={label} onReplay={startGame} onBack={onBack} />;
  }

  return (
    <div className="game-frame">
      <GameStats stats={[
        { label: L('Points', 'Punkte'), value: sc, color: 'var(--accent)' },
        zen
          ? { label: L('Word', 'Wort'), value: `${Math.min(answeredRef.current + 1, ZEN_QUESTIONS)}/${ZEN_QUESTIONS}`, color: 'var(--orange)' }
          : { label: L('Time', 'Zeit'), value: Math.ceil(Math.max(0, timeLeft)), color: 'var(--red)' },
        { label: L('Streak', 'Serie'), value: sr, color: 'var(--green)' },
      ]} />
      {!zen && <GameTimer timeLeft={timeLeft} maxTime={sessionTime} />}
      <p style={{ textAlign: 'center', color: 'var(--gray3)', fontSize: 12, marginBottom: 12, lineHeight: 1.5 }}>
        {questionMode === 'word' ? L('Name what the WORD says, ignore the color!', 'Was sagt das WORT? Ignorier die Farbe!') : L('Name the COLOR of the text, not the word itself.', 'Nenne die FARBE der Schrift, nicht das Wort.')}
      </p>

      <div style={{ textAlign: 'center', padding: '24px 0' }}>
        <p style={{
          color: questionMode === 'word' ? 'var(--orange)' : 'var(--gray3)',
          fontSize: questionMode === 'word' ? 13 : 11,
          marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1,
          fontWeight: questionMode === 'word' ? 700 : 400,
        }}>
          {questionMode === 'word' ? L('⚡ What does the WORD say?', '⚡ Was sagt das WORT?') : L('What color is the INK?', 'Welche FARBE hat die Schrift?')}
        </p>
        <div style={{ fontFamily: 'var(--mono)', fontSize: 56, fontWeight: 900, color: displayColor, marginBottom: 24 }}>
          {word}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, maxWidth: 340, margin: '0 auto' }}>
          {options.map((opt, i) => (
            <button key={i} onClick={() => answer(i)} disabled={answered} style={{
              padding: '14px 20px', borderRadius: 12, border: '2px solid var(--gray5)',
              background: 'var(--bg4)', color: opt.css, fontFamily: 'var(--mono)',
              fontSize: 16, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
            }}>
              {colorName(opt)}
            </button>
          ))}
        </div>
      </div>
      {fb && <Feedback type={fb.type} message={fb.msg} />}
    </div>
  );
}
