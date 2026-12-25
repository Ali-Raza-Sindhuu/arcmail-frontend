import { useEffect } from 'react'
import SmoothScroll from '../components/SmoothScroll.jsx'
import Header from '../components/landing/Header.jsx'
import Hero from '../components/landing/Hero.jsx'
import Kinds from '../components/landing/Kinds.jsx'
import Focus from '../components/landing/Focus.jsx'
import Bento from '../components/landing/Bento.jsx'
import Steps from '../components/landing/Steps.jsx'
import Features from '../components/landing/Features.jsx'
import Phones from '../components/landing/Phones.jsx'
import { Notes, Privacy } from '../components/landing/Privacy.jsx'
import Questions from '../components/landing/Questions.jsx'
import Closing from '../components/landing/Closing.jsx'

export default function Landing() {
  useEffect(() => { document.title = 'ARCMAIL | The inbox that tells you what to do' }, [])
  return (
    // `clip` instead of `hidden`, so the menu can stay at the top.
    <div id="top" className="overflow-x-clip">
      <SmoothScroll />
      <Header />
      <main>
        <Hero />
        <Kinds />
        <Focus />
        <Bento />
        <Steps />
        <Features />
        <Phones />
        <Privacy />
        <Notes />
        <Questions />
      </main>
      <Closing />
    </div>
  )
}
