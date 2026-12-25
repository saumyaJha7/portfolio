import Image from "next/image";
import { Sparkles } from "lucide-react";
import type { AppId } from "./registry";

export function Folder() {
  return <Image src="/folder.svg" alt="" width={80} height={70} draggable={false} unoptimized />;
}

function Face() {
  return (
    <>
      <defs>
        <linearGradient id="blue" x2="0" y2="1">
          <stop stopColor="#19d5ff" />
          <stop offset="1" stopColor="#0071ee" />
        </linearGradient>
        <linearGradient id="white" x2=".8" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#cad9ec" />
        </linearGradient>
        <clipPath id="square">
          <rect x="2" y="2" width="60" height="60" rx="14" />
        </clipPath>
      </defs>
      <g clipPath="url(#square)">
        <path fill="url(#blue)" d="M0 0H64V64H0Z" />
        <path fill="url(#white)" d="M37 0H64V64H36Q31 53 32 36H25Q27 16 37 0" />
        <path
          d="M17 20v5m30-5v5M14 41Q31 57 50 41"
          stroke="#172542"
          strokeLinecap="round"
          strokeWidth="2.4"
          fill="none"
        />
      </g>
    </>
  );
}

function Compass() {
  return (
    <>
      <defs>
        <linearGradient id="sea" x2="0" y2="1">
          <stop stopColor="#24d8ff" />
          <stop offset=".74" stopColor="#076efa" />
          <stop offset="1" stopColor="#0246c5" />
        </linearGradient>
      </defs>
      <rect fill="#fafafa" x="2" y="2" width="60" height="60" rx="14" />
      <circle fill="url(#sea)" cx="32" cy="32" r="26.5" stroke="#aab7cd" strokeWidth=".8" />
      {Array.from({ length: 48 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 7.5} 32 32)`}
          stroke="#fff"
          strokeWidth=".8"
          d={i % 2 ? "M32 7v2.5" : "M32 7v5"}
        />
      ))}
      <g transform="rotate(44 32 32)">
        <path fill="#004475" opacity=".45" d="M33 5 38 33 33 60 28 33Z" />
        <path fill="#ff342d" d="M32 4 36.5 32H27.5Z" />
        <path fill="#fff" d="M32 60 36.5 32H27.5Z" />
        <path fill="#441200" opacity=".21" d="M32 4 36.5 32 32 60Z" />
      </g>
    </>
  );
}

function Book() {
  return (
    <>
      <defs>
        <linearGradient id="leather" x2=".25" y2="1">
          <stop stopColor="#eac784" />
          <stop offset="1" stopColor="#b17b3f" />
        </linearGradient>
      </defs>
      <rect x="3" y="4" width="59" height="57" rx="13" fill="#704628" />
      {["#f44a44", "#ffa710", "#22c870", "#1688ff"].map((c, i) => (
        <rect key={c} fill={c} x="56" y={10 + i * 11} width="7" height="11" rx="2" />
      ))}
      <rect
        x="1.8"
        y="2"
        width="57"
        height="59.5"
        rx="13"
        fill="url(#leather)"
        stroke="#926433"
        strokeWidth=".7"
      />
      <rect
        x="4"
        y="4"
        width="52.5"
        height="55"
        rx="11"
        fill="none"
        stroke="#855527"
        opacity=".6"
        strokeDasharray="1.3 1.4"
      />
      <circle cx="30" cy="32" r="19" stroke="#906130" strokeWidth="1.6" fill="none" />
      <g fill="#986730">
        <circle cx="30" cy="27" r="7.8" />
        <path d="M17.5 43C19 34 41 34 42.5 43Q30 56 17.5 43" />
      </g>
    </>
  );
}

function Console() {
  return (
    <>
      <defs>
        <linearGradient id="rim" x2="0" y2="1">
          <stop stopColor="#dedede" />
          <stop offset="1" stopColor="#878787" />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="61" height="61" rx="14" fill="url(#rim)" />
      <rect x="4" y="4" width="56" height="56" rx="12" fill="#0c0d10" stroke="#242424" />
      <path
        d="m13 15 10 7-10 7m12 1h11"
        fill="none"
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="#fff"
      />
    </>
  );
}

const art = { finder: Face, safari: Compass, contacts: Book, terminal: Console };
export function AppIcon({ id }: { id: AppId }) {
  if (id === "ask")
    return (
      <span className="ask-badge">
        <Sparkles fill="currentColor" strokeWidth={1.5} aria-hidden />
        Ask Me
      </span>
    );
  const Icon = art[id];
  return (
    <svg aria-hidden viewBox="0 0 64 64">
      <Icon />
    </svg>
  );
}
