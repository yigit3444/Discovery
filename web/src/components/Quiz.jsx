import React, { useState } from 'react'

export default function Quiz({ quiz, onRestart }) {
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [selected, setSelected] = useState(null)

  const item = quiz[index]

  const handleSelect = (i) => {
    if (selected !== null) return
    setSelected(i)
    if (i === item.correctIndex) setScore(s => s + 1)
    setTimeout(() => {
      // next
      setSelected(null)
      if (index + 1 < quiz.length) setIndex(index + 1)
    }, 700)
  }

  const finish = () => {
    // no-op: show final when finished
  }

  if (!item) {
    return (
      <section className="card center">
        <h2>Bitirdiniz</h2>
        <p>Skorunuz: {score} / {quiz.length}</p>
        <div className="row">
          <button className="btn" onClick={onRestart}>Yeniden Başla</button>
        </div>
      </section>
    )
  }

  return (
    <section className="card">
      <div className="quiz-header">
        <h2>Soru {index + 1} / {quiz.length}</h2>
        <div className="score">Skor: {score}</div>
      </div>

      <div className="word">{item.word}</div>

      <div className="options">
        {item.options.map((opt, i) => {
          const cls = selected === null ? 'opt' : (i === item.correctIndex ? 'opt correct' : (i === selected ? 'opt wrong' : 'opt disabled'))
          return (
            <button key={i} className={cls} onClick={() => handleSelect(i)} disabled={selected !== null}>
              {opt}
            </button>
          )
        })}
      </div>

      <div className="tip small">Doğru seçeneğin yeşil, yanlış seçtiğiniz kırmızı olarak gösterilir. Sonraki soru otomatik geçer.</div>
    </section>
  )
}
