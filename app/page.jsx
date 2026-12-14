import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { SplitDemo } from "@/components/shared/split-demo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FEATURES, STEPS, TESTIMONIALS } from "@/lib/landing";

function SectionTitle({ title, description }) {
  return (
    <div className="max-w-2xl">
      <h2 className="gradient-title text-3xl md:text-4xl">{title}</h2>
      {description && (
        <p className="mt-2 text-lg text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex flex-col pt-16">
      {/* ───── Hero ───── */}
      <section className="page-shell grid items-center gap-10 py-14 md:py-20 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="mb-4 inline-block rounded-full bg-accent px-3 py-1 text-sm font-semibold text-accent-foreground">
            Split expenses. Simplify life.
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            The smartest way to{" "}
            <span className="gradient-title">split expenses</span> with friends
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Track shared expenses, split bills effortlessly, and settle up
            quickly. Never worry about who owes who again.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/dashboard">
                Get started
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="#how-it-works">See how it works</Link>
            </Button>
          </div>
        </div>

        <SplitDemo />
      </section>

      <div className="page-shell pb-16">
        <div className="gradient rounded-2xl p-1">
          <Image
            src="/hero.png"
            width={1280}
            height={720}
            alt="A robot counting out shares of a bill, beside the Splitr logo"
            className="h-auto w-full rounded-xl"
            sizes="(max-width: 1152px) 100vw, 1152px"
          />
        </div>
      </div>

      {/* ───── Features ───── */}
      <section id="features" className="border-y bg-card py-20">
        <div className="page-shell">
          <SectionTitle
            title="Everything you need to split expenses"
            description="All the tools you need to handle shared costs with ease."
          />
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ title, Icon, description }) => (
              <div key={title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold">{title}</h3>
                  <p className="mt-1 text-muted-foreground">{description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───── How it works ───── */}
      <section id="how-it-works" className="py-20">
        <div className="page-shell">
          <SectionTitle
            title="Splitting expenses has never been easier"
            description="Three steps from the first bill to everyone being square."
          />
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map(({ label, title, description }) => (
              <li key={label} className="border-t-2 border-dashed pt-5">
                <span className="gradient-title font-display text-5xl">
                  {label}
                </span>
                <h3 className="mt-2 font-display text-xl font-bold">{title}</h3>
                <p className="mt-1 text-muted-foreground">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───── Testimonials ───── */}
      <section className="border-t py-20">
        <div className="page-shell">
          <SectionTitle title="What our users are saying" />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map(({ quote, name, role, image }) => (
              <Card key={name}>
                <CardContent className="flex h-full flex-col justify-between gap-5">
                  <blockquote>&ldquo;{quote}&rdquo;</blockquote>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-11">
                      <AvatarImage
                        src={image}
                        alt={name}
                        className="object-cover"
                      />
                      <AvatarFallback className="uppercase">
                        {name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold">{name}</p>
                      <p className="text-sm text-muted-foreground">{role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ───── Call‑to‑Action ───── */}
      <section className="page-shell pb-20">
        <div className="rounded-2xl bg-primary px-6 py-14 text-center text-primary-foreground">
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            Ready to simplify expense sharing?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-lg">
            Join thousands of users who have made splitting expenses
            stress‑free.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-7 bg-primary-foreground text-primary hover:bg-primary-foreground/90"
          >
            <Link href="/dashboard">
              Get started
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      {/* ───── Footer ───── */}
      <footer className="border-t py-10 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Splitr. All rights reserved.
      </footer>
    </div>
  );
}
