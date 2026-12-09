import { StatusBar } from '@/chrome/StatusBar'
import { Chapters } from '@/chapters/static/Chapters'
import { Experience } from '@/components/Experience'

export default function Page() {
  return (
    <>
      <a className="skip mono-caps" href="#desktop">Aller au contenu</a>
      <Experience />
      <main id="scene" className="scene">
        <Chapters />
      </main>
      <StatusBar />
    </>
  )
}
