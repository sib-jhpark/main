import { useRef, useState } from 'react';
import { AlertCircle, Check, Copy, FileText, Play } from 'lucide-react';
import { useThemeLanguage } from '../context/ThemeLanguageContext';
import { ProtectedImage } from './ProtectedImage';

type DemoTab = 'polybag' | 'threeball' | 'other';
type OutcomeTone = 'success' | 'recovery' | 'posture' | 'failure';

interface LocalizedText {
  ko: string;
  en: string;
}

interface VideoDemoItem {
  id: string;
  src: string;
  pathLabel: string;
  outcome: LocalizedText;
  tone: OutcomeTone;
  title: LocalizedText;
  caption: LocalizedText;
}

const DEMO_TABS: { id: DemoTab; label: LocalizedText }[] = [
  { id: 'polybag', label: { ko: '1. 폴리백 집기 (4)', en: '1. Polybag Picking (4)' } },
  { id: 'threeball', label: { ko: '2. 지정 공 집기 (3)', en: '2. Target Ball Picking (3)' } },
  { id: 'other', label: { ko: '3. 크레이트 & 원통 (2)', en: '3. Crate Transport & Cylinder (2)' } },
];

const DEMO_VIDEOS: Record<DemoTab, VideoDemoItem[]> = {
  polybag: [
    {
      id: 'polybag-central',
      src: './assets/videos/polybag_central_1st.mp4',
      pathLabel: 'assets/videos/polybag_central_1st.mp4',
      outcome: { ko: '1차 시도', en: '1st-Attempt' },
      tone: 'success',
      title: { ko: '중앙 배치 배송', en: 'First-Attempt Delivery' },
      caption: { ko: '중앙 배치에서의 직접 파지 및 배송.', en: 'Direct grasp and delivery from a central placement.' },
    },
    {
      id: 'polybag-corner',
      src: './assets/videos/polybag_corner_retry.mp4',
      pathLabel: 'assets/videos/polybag_corner_retry.mp4',
      outcome: { ko: '재시도 복구', en: 'Retry Recovery' },
      tone: 'recovery',
      title: { ko: '모서리 재시도', en: 'Same-Object Retry Recovery' },
      caption: { ko: '모서리 1차 실패 후 재관측 및 재시도.', en: 'Missed corner grasp followed by re-observation and retry.' },
    },
    {
      id: 'polybag-challenging-pose',
      src: './assets/videos/polybag_challenging_pose.mp4',
      pathLabel: 'assets/videos/polybag_challenging_pose.mp4',
      outcome: { ko: '자세 복구', en: 'Pose Recovery' },
      tone: 'posture',
      title: { ko: '불리한 자세 복구', en: 'Challenging Orientation Recovery' },
      caption: { ko: '불리한 초기 자세에서의 재파지 및 배송.', en: 'Recovery from an unfavorable initial orientation.' },
    },
    {
      id: 'polybag-failure-case',
      src: './assets/videos/polybag_failure_case.mp4',
      pathLabel: 'assets/videos/polybag_failure_case.mp4',
      outcome: { ko: '실패 사례', en: 'Failure Case' },
      tone: 'failure',
      title: { ko: '대표 실패 사례', en: 'Representative Failure Case' },
      caption: { ko: '크레이트 경계 밖 낙하 등 복구 불가 사례.', en: 'Unrecoverable drop outside the crate boundary.' },
    },
  ],
  threeball: [
    {
      id: 'ball-direct-pick',
      src: './assets/videos/ball_direct_pick.mp4',
      pathLabel: 'assets/videos/ball_direct_pick.mp4',
      outcome: { ko: '1차 시도', en: '1st-Attempt' },
      tone: 'success',
      title: { ko: '지정 공 직접 집기', en: 'Direct Target Pick' },
      caption: { ko: '다중 물체 중 지정된 목표 공만 선택 배송.', en: 'Selecting and delivering only the designated ball.' },
    },
    {
      id: 'ball-clutter-clearance',
      src: './assets/videos/ball_clutter_clearance.mp4',
      pathLabel: 'assets/videos/ball_clutter_clearance.mp4',
      outcome: { ko: '혼잡 대응', en: 'Clutter Handling' },
      tone: 'posture',
      title: { ko: '주변 간섭 해소', en: 'Clutter Handling' },
      caption: { ko: '가려진 목표 공 주변 공간 확보 후 재관측·파지.', en: 'Creating clearance around an obstructed target before picking.' },
    },
    {
      id: 'ball-retry-recovery',
      src: './assets/videos/ball_retry_recovery.mp4',
      pathLabel: 'assets/videos/ball_retry_recovery.mp4',
      outcome: { ko: '재시도 복구', en: 'Retry Recovery' },
      tone: 'recovery',
      title: { ko: '동일 목표 재시도', en: 'Same-Target Retry' },
      caption: { ko: '첫 시도 실패 후 같은 목표 공 재조준.', en: 'Recovering after a missed attempt on the same target.' },
    },
  ],
  other: [
    {
      id: 'crate-continuous',
      src: './assets/videos/crate_continuous.mp4',
      pathLabel: 'assets/videos/crate_continuous.mp4',
      outcome: { ko: '양손 운반', en: 'Bimanual Transport' },
      tone: 'success',
      title: { ko: 'H1-2 양손 크레이트 연속 운반', en: 'Continuous H1-2 Dual-Hand Crate Transport' },
      caption: { ko: 'H1-2 양손 Shadow Hand 기반 집기·운반·내려놓기.', en: 'Dual Shadow Hand pick, transfer, and placement cycles.' },
    },
    {
      id: 'cylinder-9zone',
      src: './assets/videos/cylinder_9zone.mp4',
      pathLabel: 'assets/videos/cylinder_9zone.mp4',
      outcome: { ko: '파지·유지', en: 'Grasp-and-Hold' },
      tone: 'success',
      title: { ko: '9구역 원통 파지 및 유지', en: '9-Zone Unitree H1 + Shadow Hand Grasp-and-Hold' },
      caption: { ko: '테이블 9구역 원통 파지·유지 시뮬레이션.', en: 'Tabletop cylinder grasp-and-hold across nine zones.' },
    },
  ],
};

const BIBTEX_TEXT = `@article{park2026twostate,
  title   = {I Don't Think When I Pick It Up: Two-State Model-Based Reinforcement Learning for Humanoid Robot Control},
  author  = {Park, Jaehyun},
  journal = {arXiv preprint arXiv:XXXX.XXXXX},
  year    = {2026}
}`;

function outcomeClasses(tone: OutcomeTone): string {
  switch (tone) {
    case 'success':
      return 'bg-[#EAF8EE] dark:bg-[#30D158]/15 text-[#248A3D] dark:text-[#30D158]';
    case 'recovery':
      return 'bg-[#E8F2FD] dark:bg-[#2997FF]/15 text-[#0071E3] dark:text-[#2997FF]';
    case 'posture':
      return 'bg-[#FFF4E5] dark:bg-[#FF9F0A]/15 text-[#C93400] dark:text-[#FF9F0A]';
    case 'failure':
      return 'bg-[#FEECEB] dark:bg-[#FF453A]/15 text-[#D70015] dark:text-[#FF453A]';
  }
}

function VideoSlot({
  src,
  pathLabel,
  title,
  autoPlay = false,
  speed,
}: {
  src: string;
  pathLabel: string;
  title: string;
  autoPlay?: boolean;
  speed: 1 | 2;
}) {
  const [missing, setMissing] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  if (videoRef.current && videoRef.current.playbackRate !== speed) {
    videoRef.current.playbackRate = speed;
  }

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-black/[0.06] dark:border-white/[0.08] bg-[#F5F5F7] dark:bg-[#2C2C2E]/60">
      {!missing ? (
        <video
          ref={videoRef}
          muted
          autoPlay={autoPlay}
          loop
          playsInline
          controls
          preload="metadata"
          onError={() => setMissing(true)}
          onLoadedMetadata={() => {
            if (videoRef.current) videoRef.current.playbackRate = speed;
          }}
          className="w-full h-full object-cover"
        >
          <source src={src} type="video/mp4" onError={() => setMissing(true)} />
        </video>
      ) : (
        <div className="w-full h-full p-5 flex flex-col items-center justify-center text-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.1] flex items-center justify-center text-[#0071E3] dark:text-[#2997FF] shadow-apple-pill">
            <Play className="w-4 h-4 fill-current" />
          </div>
          <div className="text-xs font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">{title}</div>
          <code className="px-2.5 py-1 rounded-lg bg-black/[0.05] dark:bg-white/[0.08] text-[11px] font-mono text-[#86868B] break-all">
            {pathLabel}
          </code>
        </div>
      )}
    </div>
  );
}

function VideoDemoCard({ item, language }: { item: VideoDemoItem; language: 'ko' | 'en' }) {
  const [speed, setSpeed] = useState<1 | 2>(1);

  return (
    <article className="bento-card p-5 flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${outcomeClasses(item.tone)}`}>
          {item.outcome[language]}
        </span>
        <button
          type="button"
          onClick={() => setSpeed((prev) => (prev === 1 ? 2 : 1))}
          className="bento-pill px-2.5 py-0.5 text-[11px] font-mono font-bold bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-[#EBEBED] dark:hover:bg-[#3A3A3C] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.06] dark:border-white/[0.08]"
          title="Toggle playback speed"
        >
          {speed}x
        </button>
      </div>

      <VideoSlot src={item.src} pathLabel={item.pathLabel} title={item.title[language]} speed={speed} />

      <div className="space-y-1">
        <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[#1D1D1F] dark:text-[#F5F5F7]">
          {item.title[language]}
        </h3>
        <p className="text-xs leading-relaxed text-[#86868B]">{item.caption[language]}</p>
      </div>
    </article>
  );
}

export function TwoStateMbrlPage() {
  const { language } = useThemeLanguage();
  const [activeTab, setActiveTab] = useState<DemoTab>('polybag');
  const [teaserSpeed, setTeaserSpeed] = useState<1 | 2>(1);
  const [archMissing, setArchMissing] = useState(false);
  const [copiedBib, setCopiedBib] = useState(false);

  const ko = language === 'ko';

  const handleCopyBibtex = async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX_TEXT);
      setCopiedBib(true);
      window.setTimeout(() => setCopiedBib(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="pt-8 sm:pt-12 space-y-16 sm:space-y-20">
      {/* 1. HERO SECTION */}
      <section className="space-y-6">
        <div className="text-center max-w-[860px] mx-auto space-y-4">
          <div className="inline-flex flex-wrap items-center justify-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11.5px] font-mono font-semibold bg-[#E8F2FD] dark:bg-[#0071E3]/20 text-[#0071E3] dark:text-[#2997FF]">
              s0 · Unacquired
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11.5px] font-mono font-semibold bg-[#FEECEB] dark:bg-[#FF453A]/20 text-[#D70015] dark:text-[#FF453A]">
              s1 · Acquired
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11.5px] font-medium bg-[#F5F5F7] dark:bg-[#1C1C1E] text-[#86868B] border border-black/[0.06] dark:border-white/[0.08]">
              MuJoCo Simulation
            </span>
          </div>

          <h1 className="text-[28px] sm:text-[40px] font-bold tracking-[-0.03em] leading-[1.18] text-[#1D1D1F] dark:text-[#F5F5F7]">
            I Don&apos;t Think When I Pick It Up
            <span className="block text-[17px] sm:text-[21px] font-medium text-[#86868B] mt-2 tracking-[-0.015em]">
              Two-State Model-Based Reinforcement Learning for Humanoid Robot Control
            </span>
          </h1>

          <div className="space-y-1 pt-1">
            <p className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">Jaehyun Park</p>
            <p className="text-xs sm:text-[13px] text-[#86868B]">
              Optimization &amp; Software Engineer, Smart Logistics AX Team, LG CNS ·{' '}
              <a
                href="mailto:jhpark@alumni.kaist.ac.kr"
                className="font-mono text-[#0071E3] dark:text-[#2997FF] hover:underline"
              >
                jhpark@alumni.kaist.ac.kr
              </a>
            </p>
          </div>

          {/* CTA Pills (Paper & BibTeX) */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <a
              href="#TODO-arxiv-pdf"
              data-todo="arxiv-pdf"
              className="bento-pill inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#1D1D1F] dark:bg-[#F5F5F7] text-white dark:text-[#1D1D1F] hover:opacity-90"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Paper (arXiv)</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#FF9500]/20 text-[#FF9500] dark:text-[#C93400]">
                TODO
              </span>
            </a>
            <a
              href="#bibtex"
              className="bento-pill inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white dark:bg-[#1C1C1E] hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.08] dark:border-white/[0.1]"
            >
              <span>BibTeX</span>
            </a>
          </div>
        </div>

        {/* Teaser Video Bento Card + Conceptual State-Transition Strip */}
        <div className="bento-card p-5 space-y-3.5">
          <VideoSlot
            src="./assets/videos/teaser.mp4"
            pathLabel="assets/videos/teaser.mp4"
            title="Teaser Video Slot (16:9 · MuJoCo Simulation)"
            autoPlay
            speed={teaserSpeed}
          />

          <div className="rounded-2xl bg-[#1D1D1F] dark:bg-black border border-white/[0.08] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-[#F5F5F7]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-[#0071E3]/30 text-[#60A5FA] font-semibold">
                s0 (Unacquired)
              </span>
              <span className="text-[#86868B]">→</span>
              <span className="px-2 py-0.5 rounded-md bg-white/10">Controller Action Sequence</span>
              <span className="text-[#86868B]">→</span>
              <span className="px-2 py-0.5 rounded-md bg-[#FF3B30]/30 text-[#FCA5A5] font-semibold">
                s1 (Acquired)
              </span>
              <span className="text-[#86868B]">→</span>
              <span className="px-2 py-0.5 rounded-md bg-white/10">Delivery &amp; Return</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] text-[#86868B]">MuJoCo Simulation</span>
              <button
                type="button"
                onClick={() => setTeaserSpeed((prev) => (prev === 1 ? 2 : 1))}
                className="bento-pill px-2.5 py-0.5 text-[11px] font-bold bg-white/15 hover:bg-white/25 text-white"
              >
                {teaserSpeed}x
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABSTRACT & CORE IDEA */}
      <section id="abstract" className="scroll-mt-20">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] mb-1.5">
            Overview
          </p>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
            Abstract &amp; Core Idea
          </h2>
        </div>

        <div className="bento-card p-6 sm:p-8 space-y-6">
          <p className="text-[14.5px] leading-[1.75] text-[#1D1D1F]/85 dark:text-[#F5F5F7]/85">
            {ko ? (
              <>
                국소 휴머노이드 조작을 단 두 상태 —{' '}
                <span className="font-mono font-semibold text-[#0071E3] dark:text-[#2997FF]">s0 (미획득)</span>과{' '}
                <span className="font-mono font-semibold text-[#D70015] dark:text-[#FF453A]">s1 (획득)</span> — 로 추상화하고,
                연속 관절 제어 대신 <strong>유한 컨트롤러 입력 시퀀스</strong>(버튼 조합·레버 크기·유지 시간)로 행동을 정의합니다.
                온보드 카메라와 촉각 문맥 위에서 두 상태 전이 모델을 학습해 빠른 로컬 의사결정을 지향합니다.
              </>
            ) : (
              <>
                We discretize local humanoid manipulation into two states —{' '}
                <span className="font-mono font-semibold text-[#0071E3] dark:text-[#2997FF]">s0 (unacquired)</span> and{' '}
                <span className="font-mono font-semibold text-[#D70015] dark:text-[#FF453A]">s1 (acquired)</span> —
                and draw actions from <strong>a finite vocabulary of controller-input sequences</strong>{' '}
                (button combinations, quantized levers, and press durations) executed by a fixed low-level controller.
                A compact visual-context-conditioned transition model drives fast local action selection from onboard sensors alone.
              </>
            )}
          </p>

          {/* Single-Module Concept Diagram */}
          <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] p-4 sm:p-6">
            {!archMissing ? (
              <ProtectedImage
                src="./assets/figures/architecture.png"
                alt="Two-State MBRL Concept Overview"
                onError={() => setArchMissing(true)}
                watermarkVariant="tiled"
                wrapperClassName="rounded-xl"
                className="w-full h-auto block"
              />
            ) : (
              <div className="overflow-x-auto">
                <svg viewBox="0 0 960 150" className="w-full min-w-[700px] h-auto" role="img" aria-label="Two-State MBRL Concept Overview">
                  <defs>
                    <marker id="ts-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#86868B" />
                    </marker>
                  </defs>

                  <rect x="8" y="30" width="150" height="84" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
                  <text x="83" y="68" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1D1D1F">Onboard Camera</text>
                  <text x="83" y="88" textAnchor="middle" fontSize="11" fill="#6B7280">&amp; Tactile Sensor</text>

                  <line x1="158" y1="72" x2="188" y2="72" stroke="#86868B" strokeWidth="1.8" markerEnd="url(#ts-arrow)" />

                  <rect x="192" y="24" width="196" height="96" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
                  <text x="290" y="54" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D1D1F">Binary Task State</text>
                  <rect x="212" y="64" width="70" height="22" rx="11" fill="#E8F2FD" />
                  <text x="247" y="79" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0071E3">s0</text>
                  <rect x="298" y="64" width="70" height="22" rx="11" fill="#FEECEB" />
                  <text x="333" y="79" textAnchor="middle" fontSize="11" fontWeight="700" fill="#D70015">s1</text>
                  <text x="290" y="106" textAnchor="middle" fontSize="11" fill="#6B7280">+ Visual Context</text>

                  <line x1="388" y1="72" x2="418" y2="72" stroke="#86868B" strokeWidth="1.8" markerEnd="url(#ts-arrow)" />

                  <rect x="422" y="24" width="186" height="96" rx="14" fill="#E8F2FD" stroke="#0071E3" strokeWidth="1.6" />
                  <text x="515" y="62" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1D1D1F">Two-State</text>
                  <text x="515" y="80" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0071E3">World Model</text>
                  <text x="515" y="102" textAnchor="middle" fontSize="10.5" fill="#4B5563">Context + Time-Aware</text>

                  <line x1="608" y1="72" x2="638" y2="72" stroke="#86868B" strokeWidth="1.8" markerEnd="url(#ts-arrow)" />

                  <rect x="642" y="30" width="146" height="84" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
                  <text x="715" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D1D1F">Finite Controller</text>
                  <text x="715" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D1D1F">Sequence</text>

                  <line x1="788" y1="72" x2="818" y2="72" stroke="#86868B" strokeWidth="1.8" markerEnd="url(#ts-arrow)" />

                  <rect x="822" y="30" width="130" height="84" rx="14" fill="#1D1D1F" />
                  <text x="887" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill="#F5F5F7">Low-Level</text>
                  <text x="887" y="84" textAnchor="middle" fontSize="11.5" fill="#D1D5DB">Humanoid</text>
                  <text x="887" y="100" textAnchor="middle" fontSize="11.5" fill="#D1D5DB">Controller</text>
                </svg>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. MODEL IDEA: CHAINING MULTIPLE TWO-STATE MODELS */}
      <section id="chained-model" className="scroll-mt-20">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] mb-1.5">
              {ko ? '확장 모델 아이디어' : 'Model Architecture Idea'}
            </p>
            <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              {ko ? 'Two-State 다중 배열 구조 ([s0 ⇄ s1] × N)' : 'Chaining Multiple Two-State Models ([s0 ⇄ s1] × N)'}
            </h2>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#E8F2FD] dark:bg-[#0071E3]/20 text-[#0071E3] dark:text-[#2997FF]">
            Design Proposal
          </span>
        </div>

        <div className="bento-card p-6 sm:p-8 space-y-6">
          <p className="text-[14.5px] leading-[1.75] text-[#1D1D1F]/85 dark:text-[#F5F5F7]/85">
            {ko ? (
              <>
                긴 복합 작업(예: 집기→회전→내려놓기, 수건 펼치기→접기→고정)을 하나의 거대 모델로 풀지 않고,{' '}
                <strong>경량 Two-State 모델(<span className="font-mono">[s0 ⇄ s1]</span>)을 단계별로 여러 번 배열</strong>하는 구조를 탐구하고 있습니다.
                장면 리셋 없이 다음 단계로 인계(Re-observe)하며, 앞 단계의 행동이 뒤 단계의 성공 가능성(Handoff Value)까지 반영하도록 연결하는 것이 핵심 가설입니다.
              </>
            ) : (
              <>
                Instead of one monolithic model for long-horizon tasks (e.g., pick → transfer → place, or multi-step towel folding),
                we explore <strong>arranging multiple lightweight Two-State modules (<span className="font-mono">[s0 ⇄ s1]</span>) in sequence</strong>.
                Stages hand off without resetting the physical scene, aiming to couple earlier action choices with downstream handoff feasibility.
              </>
            )}
          </p>

          {/* Chained Two-State SVG Diagram */}
          <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] p-4 sm:p-6">
            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 980 270"
                className="w-full min-w-[740px] h-auto"
                role="img"
                aria-label="Chained Two-State Models Architecture"
              >
                <defs>
                  <marker id="chain-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#86868B" />
                  </marker>
                  <marker id="chain-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0071E3" />
                  </marker>
                  <marker id="chain-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#D70015" />
                  </marker>
                  <marker id="chain-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#248A3D" />
                  </marker>
                </defs>

                {/* Orchestrator */}
                <rect x="290" y="8" width="400" height="40" rx="12" fill="#FFFFFF" stroke="#86868B" strokeWidth="1.4" strokeDasharray="5 4" />
                <text x="490" y="32" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D1D1F">
                  High-Level Task Orchestrator (Future: VLM / Fleet Manager)
                </text>
                <line x1="375" y1="48" x2="145" y2="80" stroke="#86868B" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#chain-arrow)" />
                <line x1="490" y1="48" x2="457" y2="80" stroke="#86868B" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#chain-arrow)" />
                <line x1="605" y1="48" x2="835" y2="80" stroke="#86868B" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#chain-arrow)" />

                {/* Stage 1 */}
                <rect x="20" y="84" width="250" height="118" rx="16" fill="#FFFFFF" stroke="#0071E3" strokeWidth="1.6" />
                <text x="145" y="106" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0071E3">Stage 1 · Two-State Module</text>
                <text x="145" y="121" textAnchor="middle" fontSize="10" fill="#6B7280">e.g. Pick / Extract</text>
                <circle cx="88" cy="158" r="21" fill="#E8F2FD" stroke="#0071E3" strokeWidth="1.5" />
                <text x="88" y="162" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0071E3">s0</text>
                <circle cx="202" cy="158" r="21" fill="#FEECEB" stroke="#D70015" strokeWidth="1.5" />
                <text x="202" y="162" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D70015">s1</text>
                <path d="M 110 150 Q 145 134 179 150" fill="none" stroke="#0071E3" strokeWidth="1.6" markerEnd="url(#chain-blue)" />
                <path d="M 179 168 Q 145 184 110 168" fill="none" stroke="#D70015" strokeWidth="1.4" markerEnd="url(#chain-red)" />
                <path d="M 68 148 C 44 134 44 182 68 168" fill="none" stroke="#86868B" strokeWidth="1.2" markerEnd="url(#chain-arrow)" />

                {/* Handoff 1 -> 2 */}
                <line x1="270" y1="144" x2="328" y2="144" stroke="#248A3D" strokeWidth="2" markerEnd="url(#chain-green)" />
                <text x="299" y="134" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#248A3D">Handoff</text>
                <text x="299" y="159" textAnchor="middle" fontSize="8.5" fill="#6B7280">Re-observe</text>

                {/* Stage 2 */}
                <rect x="332" y="84" width="250" height="118" rx="16" fill="#FFFFFF" stroke="#0071E3" strokeWidth="1.6" />
                <text x="457" y="106" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0071E3">Stage 2 · Two-State Module</text>
                <text x="457" y="121" textAnchor="middle" fontSize="10" fill="#6B7280">e.g. Transfer / Fold</text>
                <circle cx="400" cy="158" r="21" fill="#E8F2FD" stroke="#0071E3" strokeWidth="1.5" />
                <text x="400" y="162" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0071E3">s0</text>
                <circle cx="514" cy="158" r="21" fill="#FEECEB" stroke="#D70015" strokeWidth="1.5" />
                <text x="514" y="162" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D70015">s1</text>
                <path d="M 422 150 Q 457 134 491 150" fill="none" stroke="#0071E3" strokeWidth="1.6" markerEnd="url(#chain-blue)" />
                <path d="M 491 168 Q 457 184 422 168" fill="none" stroke="#D70015" strokeWidth="1.4" markerEnd="url(#chain-red)" />
                <path d="M 380 148 C 356 134 356 182 380 168" fill="none" stroke="#86868B" strokeWidth="1.2" markerEnd="url(#chain-arrow)" />

                {/* Ellipsis */}
                <line x1="582" y1="144" x2="624" y2="144" stroke="#248A3D" strokeWidth="2" markerEnd="url(#chain-green)" />
                <text x="650" y="149" textAnchor="middle" fontSize="18" fontWeight="700" fill="#86868B">···</text>
                <line x1="674" y1="144" x2="706" y2="144" stroke="#248A3D" strokeWidth="2" markerEnd="url(#chain-green)" />

                {/* Stage N */}
                <rect x="710" y="84" width="250" height="118" rx="16" fill="#FFFFFF" stroke="#248A3D" strokeWidth="1.8" />
                <text x="835" y="106" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#248A3D">Stage N · Terminal Module</text>
                <text x="835" y="121" textAnchor="middle" fontSize="10" fill="#6B7280">e.g. Place / Tuck &amp; Store</text>
                <circle cx="778" cy="158" r="21" fill="#E8F2FD" stroke="#0071E3" strokeWidth="1.5" />
                <text x="778" y="162" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0071E3">s0</text>
                <circle cx="892" cy="158" r="21" fill="#EAF8EE" stroke="#248A3D" strokeWidth="1.6" />
                <text x="892" y="162" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#248A3D">Goal</text>
                <path d="M 800 150 Q 835 134 869 150" fill="none" stroke="#248A3D" strokeWidth="1.6" markerEnd="url(#chain-green)" />
                <path d="M 869 168 Q 835 184 800 168" fill="none" stroke="#D70015" strokeWidth="1.4" markerEnd="url(#chain-red)" />

                {/* Downstream Feedback */}
                <path d="M 835 202 L 835 238 L 145 238 L 145 206" fill="none" stroke="#0071E3" strokeWidth="1.5" strokeDasharray="6 4" markerEnd="url(#chain-blue)" />
                <path d="M 457 238 L 457 206" fill="none" stroke="#0071E3" strokeWidth="1.5" strokeDasharray="6 4" markerEnd="url(#chain-blue)" />
                <rect x="315" y="223" width="350" height="28" rx="14" fill="#E8F2FD" stroke="#0071E3" strokeWidth="1.2" />
                <text x="490" y="241" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0071E3">
                  Downstream Handoff Value Feedback (Candidate V / K)
                </text>
              </svg>
            </div>
          </div>

          {/* Compact 3-Level Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
            <div className="rounded-2xl p-4 bg-[#F5F5F7]/75 dark:bg-[#2C2C2E]/45 space-y-1">
              <div className="font-mono font-bold text-[#86868B]">LOCAL · Baseline</div>
              <p className="text-[#86868B] leading-relaxed">
                {ko
                  ? '각 단계가 자신의 s0 → s1만 독립 최적화. 단순하지만 다음 단계에 불리한 인계 자세를 고를 수 있음.'
                  : 'Each stage optimizes its own s0 → s1 independently; simple, but blind to downstream handoff quality.'}
              </p>
            </div>
            <div className="rounded-2xl p-4 bg-[#E8F2FD]/55 dark:bg-[#0071E3]/15 border border-[#0071E3]/20 space-y-1">
              <div className="font-mono font-bold text-[#0071E3] dark:text-[#2997FF]">Candidate V · Value Coupling</div>
              <p className="text-[#86868B] leading-relaxed">
                {ko
                  ? '기존 지각·두 상태 모델을 유지하고, 후속 단계의 완료 가치/비용 예측만 붙여 앞 행동 순위를 개선할지 검증.'
                  : 'Keep local modules fixed and add a lightweight downstream value predictor to test if action ranking improves.'}
              </p>
            </div>
            <div className="rounded-2xl p-4 bg-[#F5F5F7]/75 dark:bg-[#2C2C2E]/45 space-y-1">
              <div className="font-mono font-bold text-[#86868B]">Candidate K · Chain Planning</div>
              <p className="text-[#86868B] leading-relaxed">
                {ko
                  ? '다음 단계 진입 상태·문맥·시간·중간 상실을 결합 예측해 전체 체인을 계획 (다단계 오차 누적 검증 필요).'
                  : 'Predict conditional next-stage entry, duration, and path loss jointly across the chain (error compounding open).'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. VIDEO DEMOS BY TASK */}
      <section id="demos" className="scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] mb-1.5">
              Qualitative Rollouts (MuJoCo Simulation)
            </p>
            <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              Video Demos by Task
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Task video demos"
            className="inline-flex items-center rounded-full bg-[#EBEBED] dark:bg-[#1C1C1E] p-1 border border-black/[0.04] dark:border-white/[0.08] self-start sm:self-auto overflow-x-auto no-scrollbar max-w-full"
          >
            {DEMO_TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`bento-pill px-3.5 py-1.5 text-xs font-medium whitespace-nowrap ${
                    selected
                      ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-apple-pill font-semibold'
                      : 'text-[#86868B] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                  }`}
                >
                  {tab.label[language]}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className={`grid grid-cols-1 ${
            activeTab === 'threeball' ? 'md:grid-cols-3' : 'md:grid-cols-2'
          } gap-5`}
        >
          {DEMO_VIDEOS[activeTab].map((item) => (
            <VideoDemoCard key={item.id} item={item} language={language} />
          ))}
        </div>
      </section>

      {/* 5. CURRENT CHALLENGES & LIMITATIONS */}
      <section id="challenges" className="scroll-mt-20">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D70015] dark:text-[#FF453A] mb-1.5">
            {ko ? '현재 연구의 병목' : 'Open Bottlenecks & Scientific Honesty'}
          </p>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
            {ko ? '지금 존재하는 어려움 & 한계' : 'Current Challenges & Limitations'}
          </h2>
        </div>

        <div className="bento-card p-6 sm:p-8 border-l-4 border-l-[#FF3B30] dark:border-l-[#FF453A] space-y-4">
          <div className="flex items-start gap-2.5 text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
            <AlertCircle className="w-4 h-4 text-[#FF3B30] dark:text-[#FF453A] shrink-0 mt-0.5" />
            <span>
              {ko
                ? '사람 수준의 실행·반응 속도는 연구 목표일 뿐 입증된 결과가 아니며, 아래 병목들이 해결되기 전까지 정량 벤치마크 수치는 비워 둡니다.'
                : 'Human-level execution and reaction speed is our research objective, not an established claim. Quantitative scores are omitted while these bottlenecks remain open.'}
            </span>
          </div>

          <ul className="space-y-2.5 text-[13.5px] leading-relaxed text-[#86868B] list-disc pl-5">
            {ko ? (
              <>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">행동 추상화 딜레마:</strong> 미리 짠 시퀀스는 일반화가 제한되고, 매크로 없이 원시 9축(10 Hz)으로 내리면 첫 파지(s1) 탐색 자체가 극도로 희소해집니다.
                </li>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">단안 깊이 불확실성:</strong> 머리 카메라의 광선 방향은 정확하지만 거리 오차가 물체 반지름을 넘어 허공 닫기·바닥 누르기가 반복됩니다.
                </li>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">센서–물리 상태 괴리:</strong> 고정 상승·수신 임계치가 실제 리프트와 배송을 놓치며, 경계 시점의 s1 판정만으로는 행동 중 낙하를 잡지 못합니다.
                </li>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">물체 vs 벽·가드 접촉 불식별:</strong> 촉각 센서는 물체 ID를 주지 않아 크레이트 벽·가장자리 집기가 공 접촉으로 오인되기 쉽습니다.
                </li>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">벽 근처 기구학 오차 &amp; 리프트 미끄러짐:</strong> 벽·모서리에서 IK 추종 오차가 커지고, 수직 입력을 세게 줄수록 오히려 공이 손에서 미끄러집니다.
                </li>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">시뮬레이션 한정 &amp; 속도 격차:</strong> 현재 모두 MuJoCo 강체 시뮬레이션이며, 재시도·반응 지연·변형체 실물 전이 및 대응 사람 벤치마크가 남아 있습니다.
                </li>
              </>
            ) : (
              <>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Action Abstraction Cliff:</strong> Hand-structured sequences limit generality, while dropping to raw 10 Hz multi-axis control makes first-grasp discovery severely sparse.
                </li>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Monocular Depth Drift:</strong> Head-camera ray direction is accurate, but line-of-sight depth error exceeds small object radii and causes empty-air closes.
                </li>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Sensor–Physics Mismatch:</strong> Fixed lift/receipt thresholds miss genuine lifts and deliveries, and boundary s1 labels conceal mid-action drops.
                </li>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Object vs. Wall Contact:</strong> Tactile force lacks object identity, making wall/rim pinches hard to separate from true object support near boundaries.
                </li>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Boundary Kinematics &amp; Lift Slip:</strong> IK tracking diverges near walls, and pulling upward faster slips the object unless paired with wrist-support rotation.
                </li>
                <li>
                  <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Sim-Only &amp; Speed Gap:</strong> All tests are MuJoCo rigid-body simulations; retry overhead, reaction latency, sim-to-real transfer, and matched human trials remain future work.
                </li>
              </>
            )}
          </ul>
        </div>
      </section>

      {/* 6. BIBTEX */}
      <section id="bibtex" className="scroll-mt-20">
        <div className="bento-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] mb-0.5">
                Citation
              </p>
              <h2 className="text-xl font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">BibTeX</h2>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyBibtex()}
              className="bento-pill inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#F5F5F7] dark:bg-[#2C2C2E] hover:bg-[#EBEBED] dark:hover:bg-[#3A3A3C] text-[#1D1D1F] dark:text-[#F5F5F7]"
            >
              {copiedBib ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#34C759]" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#86868B]" />
                  <span>Copy BibTeX</span>
                </>
              )}
            </button>
          </div>

          <pre className="p-4 sm:p-5 rounded-2xl bg-[#1D1D1F] dark:bg-black text-[#F5F5F7] text-xs font-mono overflow-x-auto leading-relaxed">
            {BIBTEX_TEXT}
          </pre>
        </div>
      </section>
    </div>
  );
}
