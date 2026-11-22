import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import * as React from 'react'

import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'

/**
 * The head of every landing section: a small mono eyebrow, a 30px medium
 * heading and a grey subtitle with one highlighted phrase. The optional
 * action is a normal link on every screen size.
 */
export function SectionHead({
  title,
  eyebrow,
  children,
  action,
  id,
  className,
}: {
  title: React.ReactNode
  /** A short mono label above the heading. */
  eyebrow?: string
  /** The subtitle. One <Highlight> in it. */
  children?: React.ReactNode
  action?: { label: string; href: string }
  /** Set it and point the section's aria-labelledby here. */
  id?: string
  className?: string
}) {
  const actionClass = cn(
    buttonVariants({ variant: 'muted', size: 'lg' }),
    'w-fit shrink-0',
  )

  return (
    <div className={cn('mb-8', className)}>
      {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="max-w-3xl">
          <h2 id={id} className="text-balance text-2xl font-medium tracking-tight sm:text-[30px]">
            {title}
          </h2>
          {children ? (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {children}
            </p>
          ) : null}
        </div>
        {action ? (
          action.href.startsWith('/') ? (
            <Link href={action.href} className={actionClass}>
              {action.label}
              <ArrowUpRight className="-ml-1" aria-hidden="true" />
            </Link>
          ) : (
            <a href={action.href} className={actionClass}>
              {action.label}
              <ArrowUpRight className="-ml-1" aria-hidden="true" />
            </a>
          )
        ) : null}
      </div>
    </div>
  )
}
