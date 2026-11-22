'use client'

import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import * as React from 'react'

import { cn } from '@/lib/utils'
import { MenuGlyph, MenuToggle, menuToggleClass } from '@/components/menu-toggle'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

export type NavLink = { label: string; href: string; external?: boolean; icon?: React.ReactNode }
export type NavItem = { label: string; description?: string; href: string; icon?: React.ReactNode; active?: boolean }
export type NavGroup = { label: string; href?: string; items?: NavItem[]; columns?: 1 | 2; active?: boolean }

/**
 * The site header. Sticky and transparent; the blur arrives only once the page
 * has scrolled.
 *
 * - `layout="inline"` shows the section links on desktop and folds them into
 *   a panel under the menu button below `lg`. This is the portfolio layout.
 * - `layout="menu"` keeps every link behind the morphing button.
 *
 * In-page links get an active state from the section currently under the
 * header. Links are plain <a> elements, so native smooth scrolling works.
 */
export function Navbar({
  logo,
  layout = 'menu',
  links = [],
  groups = [],
  actions,
  className,
}: {
  /** Usually <a href="/" aria-label="Home"><Logo /></a>. */
  logo: React.ReactNode
  layout?: 'menu' | 'inline'
  /** For the menu layout. */
  links?: NavLink[]
  /** For the inline layout: a group with `items` opens a menu, one with only `href` is a link. */
  groups?: NavGroup[]
  /** Right-hand side extras, such as a resume link. */
  actions?: React.ReactNode
  className?: string
}) {
  const [scrolled, setScrolled] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [activeId, setActiveId] = React.useState('')
  const panelId = React.useId()
  const still = useReducedMotion()

  React.useEffect(() => {
    const on = () => setScrolled(window.scrollY > 0)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const sectionIds = React.useMemo(
    () =>
      groups.flatMap((g) => {
        if (!g.href?.includes('#')) return []
        return [g.href.replace(/^\/?#/, '')]
      }),
    [groups],
  )

  React.useEffect(() => {
    if (!sectionIds.length) return
    let frame = 0
    const update = () => {
      frame = 0
      const offset = 140
      let current = ''
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= offset) current = id
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
        current = sectionIds[sectionIds.length - 1]
      }
      setActiveId(current)
    }
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [sectionIds])

  React.useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        document.getElementById('mobile-menu-toggle')?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  const isActive = (href?: string) => {
    const id = href?.replace(/^\/?#/, '')
    return Boolean(id && id === activeId)
  }

  return (
    <header
      data-scrolled={scrolled || mobileOpen}
      className={cn(
        'sticky inset-x-0 top-0 z-50 bg-transparent transition-[backdrop-filter,background-color] duration-300 ease-in-out',
        'data-[scrolled=true]:bg-background/60 data-[scrolled=true]:backdrop-blur-md',
        className,
      )}
    >
      <nav aria-label="Main" className="flex w-full items-center justify-between gap-5 px-6 py-5 sm:px-12">
        <div className="flex items-center gap-6">
          {logo}
          {layout === 'inline' && (
            <div className="hidden items-center gap-0.5 lg:flex">
              {groups.map((g) =>
                g.items?.length ? (
                  <NavMenu key={g.label} group={g} active={g.active || isActive(g.href)} />
                ) : (
                  <a
                    key={g.label}
                    href={g.href}
                    className={navLink}
                    data-active={g.active || isActive(g.href) || undefined}
                    aria-current={g.active || isActive(g.href) ? 'location' : undefined}
                  >
                    {g.label}
                  </a>
                ),
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 lg:gap-4">
          {layout === 'inline' ? (
            <div className="hidden items-center gap-2 lg:flex">{actions}</div>
          ) : (
            actions
          )}
          {layout === 'menu' ? (
            <MenuDropdown links={links} />
          ) : (
            <MenuToggle
              id="mobile-menu-toggle"
              open={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              aria-controls={panelId}
              className="lg:hidden"
            />
          )}
        </div>
      </nav>

      <AnimatePresence>
        {layout === 'inline' && mobileOpen && (
          <motion.div
            id={panelId}
            initial={still ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={still ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: still ? 0 : 0.16 }}
            className="border-t border-border bg-background/95 px-6 py-4 backdrop-blur-md sm:px-12 lg:hidden"
          >
            <div className="grid gap-1 sm:grid-cols-2 sm:gap-6">
              {groups.map((g) => (
                <div key={g.label}>
                  {g.items?.length ? (
                    <>
                      <p className="mb-1.5 px-1 text-xs text-muted-foreground">{g.label}</p>
                      <ul>
                        {g.items.map((it) => (
                          <li key={it.href}>
                            <a
                              href={it.href}
                              className={cn(menuItem, 'items-center')}
                              onClick={() => setMobileOpen(false)}
                              aria-current={it.active ? 'page' : undefined}
                            >
                              {it.icon}
                              <span className="text-sm font-medium">{it.label}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <a
                      href={g.href}
                      className={cn(
                        menuItem,
                        'text-sm font-medium',
                        isActive(g.href) && 'bg-accent/60 text-foreground',
                      )}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive(g.href) ? 'location' : undefined}
                    >
                      {g.label}
                    </a>
                  )}
                </div>
              ))}
            </div>
            {actions ? (
              <div className="mt-4 border-t border-border pt-4">{actions}</div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

const navLink =
  'inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg px-2.5 text-[13px] font-medium text-muted-foreground transition-colors duration-150 outline-none hover:bg-accent/60 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-brand/60 aria-expanded:bg-accent/60 aria-expanded:text-foreground data-[active]:bg-accent/60 data-[active]:text-foreground xl:px-3 xl:text-sm'

const menuItem =
  'flex items-start gap-3 rounded-lg px-3 py-2 outline-none transition-colors duration-150 hover:bg-accent/60 hover:text-brand focus-visible:bg-accent/60 focus-visible:text-brand aria-[current=page]:bg-accent/60 aria-[current=location]:bg-accent/60 aria-[current=location]:text-foreground'

const panel = 'rounded-xl border border-gray-400/40 bg-background/95 p-2 shadow-sm backdrop-blur-lg dark:border-orange-50/10 dark:bg-background/80 dark:shadow-none'

/** chaicode.com's single menu: every link behind the morphing button. */
function MenuDropdown({ links }: { links: NavLink[] }) {
  const [open, setOpen] = React.useState(false)
  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger aria-label={open ? 'Close menu' : 'Open menu'} className={menuToggleClass}>
        <MenuGlyph open={open} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 p-2 max-sm:w-[85dvw]">
        {links.map((l) => (
          // The item takes the pointer and the keyboard, then follows its
          // link, so Enter works and an external link opens only once.
          <DropdownMenuItem
            key={l.href}
            className="p-2 px-3 text-base focus:bg-transparent"
            onSelect={(e) => (e.currentTarget as HTMLElement).querySelector('a')?.click()}
          >
            <a href={l.href} tabIndex={-1} className="pointer-events-none flex items-center gap-2" {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {l.icon}
              {l.label}
            </a>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * One inline group. Hover opens it, a click pins it open, Escape or a click
 * outside closes it. A click on a menu that hover already opened keeps it
 * open, or every mouse user would shut it with the click they meant to open it.
 */
function NavMenu({ group, active }: { group: NavGroup; active?: boolean }) {
  const [open, setOpenState] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)
  const openRef = React.useRef(false)
  const byHover = React.useRef(false)
  const closeTimer = React.useRef<number | undefined>(undefined)
  const menuId = React.useId()

  const setOpen = (v: boolean) => {
    openRef.current = v
    setOpenState(v)
  }
  const show = () => {
    window.clearTimeout(closeTimer.current)
    if (!openRef.current) byHover.current = true
    setOpen(true)
  }
  const hide = () => {
    if (!byHover.current) return
    closeTimer.current = window.setTimeout(() => setOpen(false), 120)
  }
  const toggle = () => {
    window.clearTimeout(closeTimer.current)
    if (openRef.current && byHover.current) {
      byHover.current = false
      return
    }
    byHover.current = false
    setOpen(!openRef.current)
  }

  React.useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        ref.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div
      ref={ref}
      className="relative"
      onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && hide()}
    >
      <button type="button" onClick={toggle} aria-expanded={open} aria-controls={menuId} data-active={active || undefined} aria-current={active ? 'location' : undefined} className={navLink}>
        {group.label}
        <ChevronDown className="size-3 opacity-70" aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.14 }}
            className={cn(panel, 'absolute top-full left-0 mt-2', group.columns === 2 ? 'grid w-[34rem] grid-cols-2 gap-0.5' : 'w-[19rem]')}
          >
            {group.items!.map((it) => (
              <a key={it.href} href={it.href} className={menuItem} onClick={() => setOpen(false)} aria-current={it.active ? 'page' : undefined}>
                {it.icon && <span className="mt-0.5 shrink-0 text-muted-foreground">{it.icon}</span>}
                <span className="min-w-0">
                  <span className="block text-[13.5px] font-medium">{it.label}</span>
                  {it.description && <span className="mt-0.5 block text-[12.5px] leading-snug text-muted-foreground">{it.description}</span>}
                </span>
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
