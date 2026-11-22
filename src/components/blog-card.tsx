"use client";

import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Card, CardBody, CardTitle, CardText, CardFooter, CardMedia } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

interface BlogCardProps {
  id: string;
  title: string;
  imageUrl: string;
  articleUrl: string;
  /** Set on the first card of the full writing index, where it is above the fold. */
  priority?: boolean;
}

export function BlogCard({
  title,
  imageUrl,
  articleUrl,
  priority = false,
}: BlogCardProps) {
  const still = useReducedMotion();

  return (
    <motion.div
      initial={still ? false : { opacity: 0, y: 20 }}
      whileInView={still ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: still ? 0 : 0.3 }}
      viewport={{ once: true }}
      className="h-full"
    >
      <Link
        href={articleUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Read ${title} on Medium`}
        className="block h-full"
      >
        <Card className="h-full">
          <CardMedia>
            <Image
              src={imageUrl}
              alt={title}
              fill
              priority={priority}
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </CardMedia>
          <CardBody>
            <CardTitle className="line-clamp-2">{title}</CardTitle>
            <CardText>Read the full breakdown on Medium.</CardText>
            <CardFooter>
              <span className="text-xs text-gray-600 dark:text-gray-400">Medium article</span>
              <span className={buttonVariants({ variant: "soft", size: "sm" })}>
                Read <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </CardFooter>
          </CardBody>
        </Card>
      </Link>
    </motion.div>
  );
}
