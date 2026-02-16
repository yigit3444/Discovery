import React, { useState } from 'react'

export default function Upload({ onStartQuiz, setStatus }) {
  const [file, setFile] = useState(null)
  const [error, setError] = useState(null)

  const handleFile = (e) => {
    setFile(e.target.files[0])
    setError(null)
  }

  const upload = async (ev) => {
    ev.preventDefault()
    if (!file) return setError('Lütfen bir PDF seçin')

    setStatus('loading')
    try {
      const form = new FormData()
      form.append('file', file)
      // upload to backend
      const uploadRes = await fetch('http://localhost:3000/upload', {
        method: 'POST',
        body: form
      })
      if (!uploadRes.ok) throw new Error('Upload failed')
      const { words } = await uploadRes.json()

      // request quiz
      const quizRes = await fetch('http://localhost:3000/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ words })
      })
      if (!quizRes.ok) throw new Error('Quiz generation failed')
      const { quiz } = await quizRes.json()

      onStartQuiz(quiz)
    } catch (e) {
      console.error(e)
      setError('Sunucu ile iletişimde hata: ' + e.message)
      setStatus('idle')
    }
  }

  return (
    <section className="card">
      <h2>PDF Yükle</h2>
      <form onSubmit={upload} className="upload-form">
        <input type="file" accept="application/pdf" onChange={handleFile} />
        <div className="row">
          <button type="submit" className="btn primary">Quiz Başlat</button>
        </div>
      </form>
      {error && <div className="error">{error}</div>}
      <p className="tip">Not: Çeviri sadece local sözlükte olan kelimeler için verilecektir.</p>
    </section>
  )
}
