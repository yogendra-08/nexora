import { About } from '../sections/About'
import { Categories } from '../sections/Categories'
import { Contact } from '../sections/Contact'
import { Featured } from '../sections/Featured'
import { Hero } from '../sections/Hero'

export function HomePage() {
  return (
    <>
      <Hero />
      <Featured />
      <Categories />
      <About />
      <Contact />
    </>
  )
}
