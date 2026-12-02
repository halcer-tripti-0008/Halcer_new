"use client";

import { useRef } from "react";
import { useHeroVideo } from "@/hooks/useHeroVideo";
import { cssVars } from "@/lib/css";
import { Button } from "./Button";
import { SiteHeader } from "./SiteHeader";

const ARROW_ICON = "M5 12h13M13 6l6 6-6 6";
const PLAY_ICON = "M7 5l11 7-11 7z";

export function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  useHeroVideo(videoRef);

  return (
    <>
      {/* Outside the hero so the sticky phone bar is never covered by later sections. */}
      <SiteHeader active="Home" />
      <div className="hero-track">
        <section className="hero" id="hero" aria-label="Introduction">
          <div className="hero__bg" aria-hidden="true" />
          <video
            ref={videoRef}
            className="hero__video"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster="/assets/images/hero/hero-poster.jpg?v=hd3"
            aria-hidden="true"
          >
            <source src="/assets/video/hero-loop.mp4?v=hd3" type="video/mp4" />
          </video>
          <div className="hero__shade" aria-hidden="true" />

          <section className="hero__content" aria-labelledby="hero-title">
            <h1 id="hero-title" className="headline">
              <span className="line">
                <span style={cssVars({ "--d": 0 })}>Intelligence has</span>
              </span>
              <span className="line">
                <span style={cssVars({ "--d": 1 })}>changed the terms.</span>
              </span>
              <span className="line">
                <span style={cssVars({ "--d": 2 })}>
                  Build <em>accordingly.</em>
                </span>
              </span>
            </h1>

            <p className="lede reveal" style={cssVars({ "--d": 6 })}>
              Halcer is an AI and GenAI engineering partner. We{" "}
              <strong>design, build and run</strong> the software, cloud, data
              and security systems behind enterprise AI, from LLM applications
              and AI agents to RAG pipelines, so they{" "}
              <strong>succeed in production</strong>, not just in a pilot.
            </p>

            <div className="actions reveal" style={cssVars({ "--d": 8 })}>
              <Button
                label="Speak with a specialist"
                iconPath={ARROW_ICON}
                variant="primary"
                href="/contact"
              />
              <Button
                label="Explore our services"
                iconPath={PLAY_ICON}
                variant="ghost"
                href="/services"
              />
            </div>
          </section>
        </section>
      </div>
    </>
  );
}
