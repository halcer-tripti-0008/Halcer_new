"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useInView } from "@/hooks/useInView";
import { prefersReducedMotion } from "@/lib/css";

export function Who() {
  const [ref, inView] = useInView<HTMLElement>();
  const videoRef = useRef<HTMLVideoElement>(null);

  // Reduced motion: the video stays on its first frame.
  useEffect(() => {
    if (prefersReducedMotion()) videoRef.current?.pause();
  }, []);

  return (
    <section ref={ref} className={`who${inView ? " is-inview" : ""}`} id="who" aria-labelledby="who-title">
      <span className="who__frame who__frame--top" aria-hidden="true" />
      <span className="who__frame who__frame--left" aria-hidden="true" />
      <span className="who__frame who__frame--right" aria-hidden="true" />
      <span className="who__frame who__frame--bottom" aria-hidden="true" />

      <div className="who__inner">
        <div className="who__copy">
          <h2 className="who__title" id="who-title">
            <span className="line">
              <span>Who is</span>
            </span>
            <span className="line line--last">
              <span>
                <span className="who__outline">Halcer ?</span>
              </span>
              <Link className="who__arrow" href="/services" aria-label="Explore our services" data-magnetic>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 7l10 10M17 8v9H8" />
                </svg>
              </Link>
            </span>
          </h2>

          <p className="who__tagline">
            AI consulting <span aria-hidden="true">|</span> Software engineering <span aria-hidden="true">|</span> Training
          </p>

          <div className="who__text">
            <p>
              AI is changing the rules of business, and the game itself, in real time. Halcer is an AI and GenAI
              engineering company that helps enterprises respond with systems that work in production.
            </p>
            <p>
              At Halcer, AI is in our DNA. We lead with responsible AI, with a deep commitment to the human experience
              and to our core values. Through AI consulting, software engineering and training, we work with clients and
              our partner ecosystem to turn AI ambition into working systems: LLM applications, AI agents, RAG
              pipelines, and the cloud, data and security foundations behind them. The goal is simple: help businesses
              become AI-first and future-ready, with systems that ship rather than demos that stall.
            </p>
          </div>
        </div>

        <div className="who__visual">
          <span className="who__block" aria-hidden="true">
            <video
              ref={videoRef}
              className="who__video"
              src="/assets/video/who-video-hd.mp4"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            />
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="who__photo"
            src="/assets/images/who/who-photo.jpg"
            alt="Engineer working on AI software on a laptop"
            width={1400}
            height={824}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </section>
  );
}
