import Link from 'next/link'
import Image from 'next/image'
import { Sparkles, Heart, MessageCircleHeart, Palette } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'

const steps = [
  {
    icon: MessageCircleHeart,
    title: 'Talk & imagine',
    body: 'A gentle friend asks playful questions. Feelings become characters, colors, weather, and creatures.',
  },
  {
    icon: Palette,
    title: 'See your world',
    body: 'When you are ready, your story turns into a picture of the world you imagined.',
  },
  {
    icon: Heart,
    title: 'Share understanding',
    body: 'Grown-ups receive gentle, caring notes — never labels — to understand you better.',
  },
]

export default function Page() {
  return (
    <main className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Sparkles className="size-5" />
          </span>
          <span className="font-heading text-xl font-bold tracking-tight">
            InnerWorld
          </span>
        </div>
        <Link
          href="/dashboard"
          className="text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          Caregiver view
        </Link>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-6 md:grid-cols-2 md:pt-12">
        <div className="flex flex-col gap-6">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-4 py-1.5 text-sm font-semibold text-secondary-foreground">
            <Sparkles className="size-4" />
            Where feelings become stories
          </span>
          <h1 className="text-balance font-heading text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Turn what you feel into a world you can see.
          </h1>
          <p className="max-w-md text-pretty text-lg leading-relaxed text-muted-foreground">
            InnerWorld is a safe, playful space where children share their inner
            world through imagination — and caregivers gain gentle, caring
            understanding.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/explore"
              className={buttonVariants({
                size: 'lg',
                className: 'rounded-2xl px-7 text-base font-bold',
              })}
            >
              Start exploring
            </Link>
            <Link
              href="/dashboard"
              className={buttonVariants({
                size: 'lg',
                variant: 'secondary',
                className: 'rounded-2xl px-7 text-base font-bold',
              })}
            >
              I&apos;m a caregiver
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-[2rem] border-4 border-card bg-card shadow-xl">
            <Image
              src="/hero-world.png"
              alt="A dreamy illustrated world with soft hills, gentle clouds, and friendly imaginative creatures"
              width={1024}
              height={1024}
              className="h-full w-full object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.title}
              className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6 shadow-sm"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                <step.icon className="size-6" />
              </span>
              <h2 className="font-heading text-xl font-bold">{step.title}</h2>
              <p className="leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
