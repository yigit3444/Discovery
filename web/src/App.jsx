import React, { useState } from 'react'
import Upload from './components/Upload'
import Quiz from './components/Quiz'

export default function App() {
  const [quizData, setQuizData] = useState(null)
  const [status, setStatus] = useState('idle') // idle | loading | ready

  const startQuiz = (quiz) => {
    setQuizData(quiz)
    setStatus('ready')
  }

  const reset = () => {
    setQuizData(null)
    setStatus('idle')
  }

  return (
    <div className="app-root">
      <header className="topbar">
        <h1>PDF Quiz</h1>
        <p className="subtitle">PDF'ten rastgele kelimeler seçip Türkçe anlamını tahmin et</p>
      </header>

      <main>
        {status === 'idle' && <Upload onStartQuiz={startQuiz} setStatus={setStatus} />}
        {status === 'loading' && <div className="center">Hazırlanıyor...</div>}
        {status === 'ready' && quizData && (
          <Quiz quiz={quizData} onRestart={reset} />
        )}
      </main>

      <footer className="footer">Çevrimdışı çalışma: çeviriler local sözlükten sağlanır.</footer>
    </div>
  )
}
