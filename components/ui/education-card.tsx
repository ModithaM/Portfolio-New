'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { ChevronRightIcon } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

interface EducationCardProps {
  logoUrl: string
  altText: string
  title: string
  subtitle?: string
  href?: string
  badges?: readonly string[]
  period: string
  description?: string
}
export const EducationCard = ({
  logoUrl,
  altText,
  title,
  subtitle,
  href,
  badges,
  period,
  description,
}: EducationCardProps) => {
  const [isExpanded, setIsExpanded] = React.useState(false)

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
    if (description) {
      e.preventDefault()
      setIsExpanded(!isExpanded)
    }
  }

  return (
    <Link
      href={href || '#'}
      target="_blank"
      className="block cursor-pointer"
      onClick={handleClick}
    >
      <Card className="flex w-full items-center gap-x-4 text-left">
        <div className="flex-none">
          <Avatar className="bg-muted-background m-auto size-12 border dark:bg-foreground">
            <AvatarImage
              src={logoUrl}
              alt={altText}
              className="object-contain"
            />
            <AvatarFallback>{altText[0]}</AvatarFallback>
          </Avatar>
        </div>
        <div className="group min-w-0 flex-1">
          <CardHeader>
            {/* Mobile: title / subtitle / period stacked.
                sm+: title and period share the first row, subtitle below. */}
            <div className="grid grid-cols-1 gap-y-0.5 sm:grid-cols-[1fr_auto] sm:gap-x-3">
              <h3 className="flex min-w-0 items-center gap-x-1 break-words text-sm font-semibold leading-snug">
                {title}
                {badges && (
                  <span className="inline-flex gap-x-1">
                    {badges.map((badge, index) => (
                      <Badge
                        variant="secondary"
                        className="align-middle text-xs"
                        key={index}
                      >
                        {badge}
                      </Badge>
                    ))}
                  </span>
                )}
                <ChevronRightIcon
                  className={cn(
                    'hidden size-4 shrink-0 translate-x-0 transform opacity-0 transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:opacity-100 sm:block',
                    isExpanded ? 'rotate-90' : 'rotate-0',
                  )}
                />
              </h3>
              <div className="text-muted-foreground order-last whitespace-nowrap text-xs tabular-nums sm:order-none sm:col-start-2 sm:row-start-1 sm:text-right sm:text-sm">
                {period}
              </div>
              {subtitle && (
                <div className="font-sans text-xs sm:col-start-1">
                  {subtitle}
                </div>
              )}
            </div>
          </CardHeader>
          {description && <div>{description}</div>}
        </div>
      </Card>
    </Link>
  )
}
