import { useRef, useState } from 'react';
import {
  AlertCircle,
  Compass,
  Eye,
  Gamepad2,
  GitBranch,
  Layers,
  Play,
  ShieldAlert,
  Timer,
  Wrench,
} from 'lucide-react';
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

interface ChallengeItem {
  id: string;
  code: string;
  tone: 'red' | 'orange' | 'blue' | 'purple';
  icon: 'gamepad' | 'eye' | 'alert' | 'shield' | 'wrench' | 'timer';
  title: LocalizedText;
  summary: LocalizedText;
  detail: LocalizedText;
  openQuestion: LocalizedText;
}

const DEMO_TABS: { id: DemoTab; label: LocalizedText }[] = [
  { id: 'polybag', label: { ko: '1. 폴리백 집기 (4)', en: '1. Polybag Picking (4)' } },
  { id: 'threeball', label: { ko: '2. 지정 공 집기 (3)', en: '2. Target Ball Picking (3)' } },
  { id: 'other', label: { ko: '3. 크레이트 운반 & 원통 (2)', en: '3. Crate Transport & Cylinder (2)' } },
];

const DEMO_VIDEOS: Record<DemoTab, VideoDemoItem[]> = {
  polybag: [
    {
      id: 'polybag-central',
      src: './assets/videos/polybag_central_1st.mp4',
      pathLabel: 'assets/videos/polybag_central_1st.mp4',
      outcome: { ko: '1차 시도', en: '1st-Attempt' },
      tone: 'success',
      title: { ko: '중앙 배치 직접 파지·배송', en: 'First-Attempt Delivery' },
      caption: {
        ko: '크레이트 중앙에 놓인 폴리백을 첫 시도에서 파지해 목적지 트레이로 옮기는 시뮬레이션 롤아웃.',
        en: 'Direct grasp and delivery from a central crate placement in simulation.',
      },
    },
    {
      id: 'polybag-corner',
      src: './assets/videos/polybag_corner_retry.mp4',
      pathLabel: 'assets/videos/polybag_corner_retry.mp4',
      outcome: { ko: '재시도 복구', en: 'Retry Recovery' },
      tone: 'recovery',
      title: { ko: '모서리 실패 후 재관측·재시도', en: 'Same-Object Retry Recovery' },
      caption: {
        ko: '모서리 부근 첫 파지 실패 이후 재관측을 거쳐 동일 대상에 재시도하는 폐루프 롤아웃.',
        en: 'Missed initial grasp near a corner followed by re-observation and retry.',
      },
    },
    {
      id: 'polybag-challenging-pose',
      src: './assets/videos/polybag_challenging_pose.mp4',
      pathLabel: 'assets/videos/polybag_challenging_pose.mp4',
      outcome: { ko: '자세 복구', en: 'Pose Recovery' },
      tone: 'posture',
      title: { ko: '불리한 초기 자세 대응', en: 'Challenging Orientation Recovery' },
      caption: {
        ko: '벽·기울기 등 불리한 초기 배치에서 자세를 다시 잡아 배송으로 이어가는 롤아웃.',
        en: 'Recovering from an unfavorable initial orientation toward delivery.',
      },
    },
    {
      id: 'polybag-failure-case',
      src: './assets/videos/polybag_failure_case.mp4',
      pathLabel: 'assets/videos/polybag_failure_case.mp4',
      outcome: { ko: '실패 사례', en: 'Failure Case' },
      tone: 'failure',
      title: { ko: '대표 실패 케이스', en: 'Representative Failure Case' },
      caption: {
        ko: '크레이트 경계 밖으로 떨어지거나 복구 불가 상태에 빠지는 대표 실패 사례.',
        en: 'Unrecoverable drop outside the crate boundary.',
      },
    },
  ],
  threeball: [
    {
      id: 'ball-direct-pick',
      src: './assets/videos/ball_direct_pick.mp4',
      pathLabel: 'assets/videos/ball_direct_pick.mp4',
      outcome: { ko: '1차 시도', en: '1st-Attempt' },
      tone: 'success',
      title: { ko: '다중 물체 중 지정 공 선택 집기', en: 'Direct Target Pick' },
      caption: {
        ko: '세 공이 섞인 크레이트에서 지정된 색상의 목표 공만 골라 옮기는 롤아웃.',
        en: 'Selecting and transferring only the designated target ball among multiple objects.',
      },
    },
    {
      id: 'ball-clutter-clearance',
      src: './assets/videos/ball_clutter_clearance.mp4',
      pathLabel: 'assets/videos/ball_clutter_clearance.mp4',
      outcome: { ko: '혼잡 회피', en: 'Clutter Handling' },
      tone: 'posture',
      title: { ko: '인접 물체·벽 간섭 대응', en: 'Clutter & Wall Clearance' },
      caption: {
        ko: '주변 공이나 벽에 가려진 목표 공 주변 공간을 확보한 뒤 다시 관측해 집는 과정.',
        en: 'Creating clearance around an obstructed target before re-observing and grasping.',
      },
    },
    {
      id: 'ball-retry-recovery',
      src: './assets/videos/ball_retry_recovery.mp4',
      pathLabel: 'assets/videos/ball_retry_recovery.mp4',
      outcome: { ko: '재시도 복구', en: 'Retry Recovery' },
      tone: 'recovery',
      title: { ko: '동일 목표 공 재시도', en: 'Same-Target Retry' },
      caption: {
        ko: '첫 파지가 빗나간 뒤 같은 목표 공을 재조준해 다시 시도하는 롤아웃.',
        en: 'Re-aiming and retrying the same target ball after a missed initial attempt.',
      },
    },
  ],
  other: [
    {
      id: 'crate-continuous',
      src: './assets/videos/crate_continuous.mp4',
      pathLabel: 'assets/videos/crate_continuous.mp4',
      outcome: { ko: '양손 연속 운반', en: 'Bimanual Transport' },
      tone: 'success',
      title: { ko: 'H1-2 양손 크레이트 연속 운반', en: 'Continuous H1-2 Dual-Hand Crate Transport' },
      caption: {
        ko: '고정 베이스 Unitree H1-2와 양손 Shadow Hand로 연속 공급되는 크레이트를 집기·회전·내려놓기로 이어가는 롤아웃.',
        en: 'Fixed-base Unitree H1-2 with dual Shadow Hands executing pick, transfer, and placement stages.',
      },
    },
    {
      id: 'cylinder-9zone',
      src: './assets/videos/cylinder_9zone.mp4',
      pathLabel: 'assets/videos/cylinder_9zone.mp4',
      outcome: { ko: '파지·유지', en: 'Grasp-and-Hold' },
      tone: 'success',
      title: { ko: '9구역 원통 파지 및 유지', en: '9-Zone Unitree H1 + Shadow Hand Grasp-and-Hold' },
      caption: {
        ko: '테이블 9개 작업 구역에서 머리 카메라 영상만으로 원통을 파지하고 유지하는 초기 Two-State MBRL 설정.',
        en: 'Tabletop cylinder grasp-and-hold across nine workspace zones using head-camera observations.',
      },
    },
  ],
};

const CURRENT_CHALLENGES: ChallengeItem[] = [
  {
    id: 'action-abstraction-cliff',
    code: 'CHALLENGE 01',
    tone: 'red',
    icon: 'gamepad',
    title: {
      ko: '행동 추상화의 딜레마: 시퀀스 매크로 vs 원시 컨트롤러 제어',
      en: 'Action Abstraction Cliff: Timed Sequences vs. Raw Controller Inputs',
    },
    summary: {
      ko: '미리 설계된 컨트롤러 시퀀스를 쓰면 학습은 되지만 일반화가 제한되고, 반대로 시퀀스를 없애고 원시 9축(매 0.1초)으로 내려가면 첫 s1(파지) 탐색 자체가 극도로 희소해집니다.',
      en: 'Pre-structured controller sequences make s0 → s1 reachable but feel task-engineered; removing sequences and dropping to raw 10 Hz multi-axis inputs makes discovering the very first acquisition extremely sparse.',
    },
    detail: {
      ko: '매크로·데모·리셋 없는 Tray A↔B 연속 실험(원시 9축, 358만 조합)에서 빈 학습기가 어쩌다 첫 배송을 뚫으면 연속 왕복까지 이어지기도 하지만, 새 초기 조건에서 첫 보상이 한 번도 터지지 않으면 대부분의 시간을 접근 정체에 소모합니다.',
      en: 'In reset-free Tray A↔B tests with raw 9-axis inputs (zero macros, zero demos, cold start), once a first grasp succeeds it can chain into repeated transfers, yet on fresh seeds where no initial acquisition occurs, almost the entire budget is spent stalled in approach.',
    },
    openQuestion: {
      ko: '열린 과제: 원시 입력과 수작업 매크로 사이에서, 0.3–0.5초 단위의 짧고 조합 가능한 컨트롤러 프리미티브를 어떻게 학습·구성할 것인가?',
      en: 'Open question: What is the right middle ground — short learned/composable controller primitives (0.3–0.5 s) or continuous low-level policies underneath Two-State planning?',
    },
  },
  {
    id: 'monocular-depth',
    code: 'CHALLENGE 02',
    tone: 'blue',
    icon: 'eye',
    title: {
      ko: '단안 머리 카메라의 깊이 불확실성',
      en: 'Monocular Head-Camera Depth Ambiguity',
    },
    summary: {
      ko: '온보드 머리 카메라에서 물체를 향한 광선 방향은 비교적 정확하지만, 시선 방향의 깊이(거리) 추정 오차가 작은 물체 반지름을 크게 넘나듭니다.',
      en: 'Ray direction toward the target from a single head camera is reasonably accurate, but line-of-sight depth uncertainty frequently exceeds the radius of small objects.',
    },
    detail: {
      ko: '시뮬레이터 정답 좌표를 차단한 엄격한 정보 격리 조건에서, 깊이 오차가 누적되면 다지(Shadow Hand) 손가락이 공 앞 허공에서 닫히거나 바닥·트레이를 누르는 문제가 반복됩니다. 전체 충돌 형상과 프레임 간 움직임 추적을 결합해 줄이는 방향을 탐색 중입니다.',
      en: 'Under strict sensor isolation (no simulator ground-truth coordinates), depth drift causes the dexterous hand to close in empty air or press into the tray floor. Combining full collision geometry with multi-frame motion tracking is an active line of investigation.',
    },
    openQuestion: {
      ko: '열린 과제: 정보 격리를 깨지 않으면서 능동 시점 이동, 움직임 기반 시차(motion parallax), 또는 스테레오/깊이 센서 중 어디까지를 표준 입력으로 둘 것인가?',
      en: 'Open question: Can active viewpoint shifts and motion parallax resolve depth reliably, or is stereo/depth sensing required at the perception boundary?',
    },
  },
  {
    id: 'sensor-physics-gap',
    code: 'CHALLENGE 03',
    tone: 'orange',
    icon: 'alert',
    title: {
      ko: '센서 판정 상태(s1)와 실제 물리 상태의 괴리',
      en: 'Sensor–Physics State Mismatch & Path Loss',
    },
    summary: {
      ko: '실제로 물체를 들어 올렸는데도 고정 임계치 때문에 s1(보유)으로 전환하지 못하거나, 반대로 경계 시점만 s1로 보여 중간 낙하·재획득을 놓치는 문제가 발생합니다.',
      en: 'Fixed sensor thresholds can miss genuine physical lifts (failing to trigger s1), while boundary-only s1 checks conceal mid-action drops and re-contacts.',
    },
    detail: {
      ko: '손목 회전으로 공을 트레이 턱 위로 들어 올린 순간에도 고정 상승량 기준에 미달해 운반으로 넘어가지 못하거나, 혼잡한 트레이에서 배송 완료(수신) 판독기가 실제 배송을 놓쳐 불필요한 재시도를 유발합니다. 이론적으로도 경계 시점의 s1 유지 확률과 행동 중 무중단 유지 확률은 서로 다른 사건입니다.',
      en: 'Real lifts over a tray rim have gone unrecognized under fixed vertical-rise rules, preventing transition to transport; post-release receipt detectors also suffer false negatives in clutter. Conceptually, boundary retention (s1 → s1) and uninterrupted in-action holding are distinct events.',
    },
    openQuestion: {
      ko: '열린 과제: 경계 이진 상태(s0/s1)의 간결함을 유지하면서도 행동 중 상실·중단 사건과 보정된 상태 신뢰도를 어떻게 분리해 기록·계획할 것인가?',
      en: 'Open question: How should boundary state transitions be separated from mid-action loss/abort events and calibrated confidence without bloating the state space?',
    },
  },
  {
    id: 'contact-identity',
    code: 'CHALLENGE 04',
    tone: 'purple',
    icon: 'shield',
    title: {
      ko: '물체 접촉 vs 크레이트 벽·가드 접촉의 불식별',
      en: 'Object Contact vs. Crate Wall & Guard Contact Ambiguity',
    },
    summary: {
      ko: '촉각 센서는 힘의 크기와 방향만 알려줄 뿐, 손가락이 닿은 대상이 목표 물체인지 트레이 벽·가장자리·가드인지 구분해 주지 못합니다.',
      en: 'Tactile channels report contact force, not object identity — pinching a tray rim, crate wall, or finger guard can closely mimic opposing-force object contact.',
    },
    detail: {
      ko: '반평행 힘 조건으로 단순 바닥 누르기는 걸러낼 수 있지만, 벽·모서리에 붙은 물체를 잡을 때는 손가락이 벽이나 가드를 누르며 오탐(FP)이 나거나 반대로 실제 공 지탱을 놓치는(FN) 현상이 잦습니다. 다섯 공 연속 배송에서도 마지막 남은 공이 벽 근처에 있을 때 반복 정체가 집중됩니다.',
      en: 'Opposing-force filters reject simple floor presses, yet wall and rim pinches still slip through while true ball support is missed. In continuous multi-ball picking, stalls concentrate heavily on final objects resting near crate walls.',
    },
    openQuestion: {
      ko: '열린 과제: 시뮬레이터 물체 ID 없이 자기 관절 자세·촉각 하중 변화·시각 관측만으로 "물체 지탱"과 "벽/가드 접촉"을 어떻게 구분할 것인가?',
      en: 'Open question: What combination of proprioception, force transients, and visual context can reliably distinguish object support from wall/guard contact?',
    },
  },
  {
    id: 'grasp-physics-kinematics',
    code: 'CHALLENGE 05',
    tone: 'red',
    icon: 'wrench',
    title: {
      ko: '벽 근처 기구학 추종 오차와 리프트 미끄러짐 역설',
      en: 'Boundary Kinematic Shortfalls & The Lift-Slip Paradox',
    },
    summary: {
      ko: '크레이트 벽·모서리 부근에서 역기구학(IK) 도달 자세가 명령 위치에서 크게 벗어나고, 들어 올릴 때 수직 입력을 세게 줄수록 오히려 물체가 손에서 빠져나갑니다.',
      en: 'Near crate walls and corners, inverse-kinematics tracking diverges sharply from commanded poses; during fragile grasps, pulling upward faster causes the object to slip out.',
    },
    detail: {
      ko: '강한 수직 상승 대신 완만한 상승과 손목 회전을 함께 주어야 손가락이 공을 받치며 유지 시간이 늘어나는 물리적 특성이 확인됐습니다. 결국 상위 전이 모델의 문제만이 아니라, 저수준 컨트롤러 매핑과 손목·손가락 협응 설계가 성능을 강하게 제약합니다.',
      en: 'Experiments revealed that doubling upward lever input lifted the hand higher while collapsing object support, whereas combining gentle lift with wrist rotation markedly extended support duration — showing how tightly low-level controller mechanics constrain higher-level RL.',
    },
    openQuestion: {
      ko: '열린 과제: 작업 공간 경계에서의 IK 이탈을 줄이고, 손목·손가락 협응을 저수준 컨트롤러 매핑에 얼마나 녹일 것인가?',
      en: 'Open question: How much wrist-finger coordination and boundary-safe IK belongs inside the low-level controller versus the learned RL policy?',
    },
  },
  {
    id: 'speed-and-sim-gap',
    code: 'CHALLENGE 06',
    tone: 'orange',
    icon: 'timer',
    title: {
      ko: '반응 지연, 재시도 비용, 그리고 미검증된 사람 수준·실물 전이',
      en: 'Reaction Latency, Retry Overhead & Unverified Sim-to-Real / Human Parity',
    },
    summary: {
      ko: '현재 모든 실험은 MuJoCo 강체 시뮬레이션에 머물러 있으며, 외란에 대한 물리적 손 반응 지연과 반복 재시도 시간이 사람 수준 속도와 큰 격차를 보입니다.',
      en: 'All current work is confined to MuJoCo rigid-body simulation; physical reaction latency to disturbances and time lost to repeated retries remain far from human-like reflexes.',
    },
    detail: {
      ko: '실패를 감추지 않고 재시도·복귀 시간까지 전부 포함해 측정하면 소수의 어려운 배치(벽·모서리)가 전체 시간의 상당 부분을 잠식합니다. 또한 변형체(실제 폴리백·수건)의 물리 모델링, 실제 휴머노이드 전이(Sim-to-Real), 동일 배치에서의 사람 수행 시간 비교는 아직 수행되지 않았습니다.',
      en: 'Under honest full-cycle time accounting (including failures, retries, and returns), difficult boundary cases dominate total elapsed time. True deformable-object physics, real-robot sim-to-real transfer, and matched human timing benchmarks remain open future work.',
    },
    openQuestion: {
      ko: '열린 과제: 매크로 종료까지 기다리지 않고 행동 도중 안전하게 중단·수정할 수 있는 짧은 반응 경계와, 동일한 배치 기준의 사람 비교 측정 체계 구축.',
      en: 'Open question: How to build interruptible short-horizon reaction boundaries and execute a fair, matched human benchmark on identical physical layouts?',
    },
  },
];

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

function challengeBadgeClasses(tone: ChallengeItem['tone']): string {
  switch (tone) {
    case 'red':
      return 'bg-[#FEECEB] dark:bg-[#FF453A]/15 text-[#D70015] dark:text-[#FF453A]';
    case 'orange':
      return 'bg-[#FFF4E5] dark:bg-[#FF9F0A]/15 text-[#C93400] dark:text-[#FF9F0A]';
    case 'blue':
      return 'bg-[#E8F2FD] dark:bg-[#2997FF]/15 text-[#0071E3] dark:text-[#2997FF]';
    case 'purple':
      return 'bg-[#F5E8FC] dark:bg-[#BF5AF2]/15 text-[#8944AB] dark:text-[#BF5AF2]';
  }
}

function ChallengeIcon({ icon, tone }: { icon: ChallengeItem['icon']; tone: ChallengeItem['tone'] }) {
  const color =
    tone === 'red'
      ? 'text-[#D70015] dark:text-[#FF453A]'
      : tone === 'orange'
        ? 'text-[#C93400] dark:text-[#FF9F0A]'
        : tone === 'blue'
          ? 'text-[#0071E3] dark:text-[#2997FF]'
          : 'text-[#8944AB] dark:text-[#BF5AF2]';

  switch (icon) {
    case 'gamepad':
      return <Gamepad2 className={`w-4 h-4 ${color}`} />;
    case 'eye':
      return <Eye className={`w-4 h-4 ${color}`} />;
    case 'alert':
      return <AlertCircle className={`w-4 h-4 ${color}`} />;
    case 'shield':
      return <ShieldAlert className={`w-4 h-4 ${color}`} />;
    case 'wrench':
      return <Wrench className={`w-4 h-4 ${color}`} />;
    case 'timer':
      return <Timer className={`w-4 h-4 ${color}`} />;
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

  const ko = language === 'ko';

  return (
    <div className="pt-8 sm:pt-12 space-y-16 sm:space-y-20">
      {/* 1. HERO SECTION */}
      <section className="space-y-6">
        <div className="text-center max-w-[860px] mx-auto space-y-4">
          {/* Dual-State Semantic Badges */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-[11.5px] font-mono font-semibold bg-[#E8F2FD] dark:bg-[#0071E3]/20 text-[#0071E3] dark:text-[#2997FF]">
              s0 · Unacquired
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11.5px] font-mono font-semibold bg-[#FEECEB] dark:bg-[#FF453A]/20 text-[#D70015] dark:text-[#FF453A]">
              s1 · Acquired
            </span>
            <span className="px-2.5 py-1 rounded-full text-[11.5px] font-semibold bg-[#FFF4E5] dark:bg-[#FF9F0A]/15 text-[#C93400] dark:text-[#FF9F0A]">
              {ko ? '진행 중인 연구 노트 · MuJoCo 시뮬레이션' : 'Research Note (WIP) · MuJoCo Simulation'}
            </span>
          </div>

          <h1 className="text-[28px] sm:text-[40px] font-bold tracking-[-0.03em] leading-[1.18] text-[#1D1D1F] dark:text-[#F5F5F7]">
            I Don&apos;t Think When I Pick It Up
            <span className="block text-[17px] sm:text-[21px] font-medium text-[#86868B] mt-2 tracking-[-0.015em]">
              Two-State Model-Based Reinforcement Learning for Humanoid Robot Control
            </span>
          </h1>

          <div className="space-y-1 pt-1">
            <p className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              {ko ? '박재현 (Jaehyun Park)' : 'Jaehyun Park'}
            </p>
            <p className="text-xs sm:text-[13px] text-[#86868B]">
              {ko
                ? '선임 · 최적화 및 강화학습 알고리즘 엔지니어, (주)LG CNS · '
                : 'Senior Associate · Optimization & RL Algorithm Engineer, LG CNS · '}
              <a
                href="mailto:jhpark@alumni.kaist.ac.kr"
                className="font-mono text-[#0071E3] dark:text-[#2997FF] hover:underline"
              >
                jhpark@alumni.kaist.ac.kr
              </a>
            </p>
          </div>

          {/* Quick Jump Anchor Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <a
              href="#core-idea"
              className="bento-pill inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white dark:bg-[#1C1C1E] hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.08] dark:border-white/[0.1]"
            >
              <span>{ko ? '핵심 아이디어' : 'Core Idea'}</span>
            </a>
            <a
              href="#chained-model"
              className="bento-pill inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0071E3] hover:bg-[#0077ED] text-white"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{ko ? 'Two-State 다중 배열 아이디어' : 'Chained Two-State Idea'}</span>
            </a>
            <a
              href="#challenges"
              className="bento-pill inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#FEECEB] dark:bg-[#FF453A]/20 hover:opacity-90 text-[#D70015] dark:text-[#FF453A]"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{ko ? '현재 존재하는 어려움' : 'Current Challenges'}</span>
            </a>
            <a
              href="#demos"
              className="bento-pill inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white dark:bg-[#1C1C1E] hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] border border-black/[0.08] dark:border-white/[0.1]"
            >
              <span>{ko ? '영상 슬롯' : 'Video Slots'}</span>
            </a>
          </div>
        </div>

        {/* Honest Research Status Banner (replaces premature KPI result cards) */}
        <div className="bento-card p-5 sm:p-6 border-l-4 border-l-[#0071E3] dark:border-l-[#2997FF] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
              <Compass className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF] shrink-0" />
              <span>
                {ko
                  ? '연구 기록 안내 — 정량 벤치마크 수치는 의도적으로 비워 두었습니다'
                  : 'Research Note Scope — Quantitative Benchmark Scores Intentionally Omitted'}
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#86868B]">Updated 2026.11</span>
          </div>
          <p className="text-[13.5px] leading-relaxed text-[#86868B]">
            {ko
              ? '이 페이지는 완성된 성적표가 아니라 현재 진행 중인 개인 연구의 핵심 모델 가설(Two-State 다중 배열 구조)과 실제 시뮬레이션에서 부딪히고 있는 기술적 어려움을 투명하게 기록하는 공간입니다. 사람 수준의 실행·반응 속도는 달성된 주장이 아닌 연구 목표이며, 검증·절제 실험·대응 비교가 충분히 성숙하기 전까지 성급한 수치 공개는 배제합니다.'
              : 'This page is an active research note rather than a benchmark showcase. It documents the core modeling idea — including arranging multiple Two-State models in sequence — alongside the real technical bottlenecks encountered in simulation. Human-level execution and reaction speed is our research objective, not an established claim; headline quantitative scores are intentionally omitted until methods, ablations, and matched comparisons mature.'}
          </p>
        </div>

        {/* Teaser Video Bento Card + Conceptual State-Transition Strip (kept as-is) */}
        <div className="bento-card p-5 space-y-3.5">
          <VideoSlot
            src="./assets/videos/teaser.mp4"
            pathLabel="assets/videos/teaser.mp4"
            title={ko ? '티저 영상 슬롯 (16:9 · MuJoCo 시뮬레이션)' : 'Teaser Video Slot (16:9 · MuJoCo Simulation)'}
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

      {/* 2. CORE IDEA */}
      <section id="core-idea" className="scroll-mt-20">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] mb-1.5">
            {ko ? '출발점' : 'Motivation & Formulation'}
          </p>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
            {ko ? '핵심 아이디어: Two-State MBRL & 컨트롤러 행동 추상화' : 'Core Idea: Two-State MBRL & Controller Action Abstraction'}
          </h2>
        </div>

        <div className="bento-card p-6 sm:p-8 space-y-6">
          <div className="space-y-3 text-[14.5px] leading-[1.75] text-[#1D1D1F]/85 dark:text-[#F5F5F7]/85">
            {ko ? (
              <>
                <p>
                  사람이 익숙한 물건을 집을 때는 “접근한다 → 정렬한다 → 손가락을 닫는다”를 매번 의식적으로 나누어 계산하지 않습니다.
                  이 직관에서 출발해 국소 조작(local manipulation) 과제의 상태를 단 두 개 —{' '}
                  <span className="font-mono font-semibold text-[#0071E3] dark:text-[#2997FF]">s0 (미획득)</span>과{' '}
                  <span className="font-mono font-semibold text-[#D70015] dark:text-[#FF453A]">s1 (획득)</span> — 로 추상화하고,
                  획득(<span className="font-mono">s0 → s1</span>), 경계 유지(<span className="font-mono">s1 → s1</span>),
                  상실(<span className="font-mono">s1 → s0</span>)의 전이 확률을 시각 문맥과 함께 모델 기반으로 학습합니다.
                </p>
                <p className="text-[#86868B]">
                  행동 공간은 연속 관절 궤적 대신 격투게임 커맨드처럼 <strong>이산 버튼 조합·양자화된 레버 입력·유지 시간으로 구성된 유한 컨트롤러 입력 시퀀스</strong>로 추상화합니다.
                  저수준 제어기가 관절 실행을 담당하고, 각 과제의 소형 Two-State 모델은 센서 관측만으로 어떤 컨트롤러 입력을 고를지에 집중하도록 역할을 분리합니다.
                </p>
              </>
            ) : (
              <>
                <p>
                  When a person picks up a familiar object, they do not consciously plan every sub-phase (“approach → align → close fingers”).
                  Guided by this intuition, we discretize local manipulation into two non-absorbing task states —{' '}
                  <span className="font-mono font-semibold text-[#0071E3] dark:text-[#2997FF]">s0 (unacquired)</span> and{' '}
                  <span className="font-mono font-semibold text-[#D70015] dark:text-[#FF453A]">s1 (acquired)</span> —
                  modeling acquisition (<span className="font-mono">s0 → s1</span>), boundary retention (<span className="font-mono">s1 → s1</span>),
                  and loss (<span className="font-mono">s1 → s0</span>) conditioned on visual context.
                </p>
                <p className="text-[#86868B]">
                  Instead of continuous joint-space RL, actions are drawn from <strong>a finite vocabulary of temporally extended controller-input sequences</strong>{' '}
                  (discrete button combinations, quantized lever inputs, and press durations — analogous to fighting-game inputs) translated by a fixed low-level controller.
                  Keeping each task model compact is a design choice aimed at fast local decision-making in pursuit of human-level speed.
                </p>
              </>
            )}
          </div>

          {/* Single-Module Concept Overview Diagram (PNG with Clean Inline SVG Fallback) */}
          <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] p-4 sm:p-6">
            {!archMissing ? (
              <ProtectedImage
                src="./assets/figures/architecture.png"
                alt="Two-State MBRL High-Level Concept Overview"
                onError={() => setArchMissing(true)}
                watermarkVariant="tiled"
                wrapperClassName="rounded-xl"
                className="w-full h-auto block"
              />
            ) : (
              <div className="space-y-3">
                <div className="overflow-x-auto">
                  <svg viewBox="0 0 960 150" className="w-full min-w-[700px] h-auto" role="img" aria-label="Two-State MBRL Concept Overview">
                    <defs>
                      <marker id="ts-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#86868B" />
                      </marker>
                    </defs>

                    {/* 1. Onboard Camera */}
                    <rect x="8" y="30" width="150" height="84" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
                    <text x="83" y="68" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1D1D1F">Onboard Camera</text>
                    <text x="83" y="88" textAnchor="middle" fontSize="11" fill="#6B7280">&amp; Tactile Sensor</text>

                    <line x1="158" y1="72" x2="188" y2="72" stroke="#86868B" strokeWidth="1.8" markerEnd="url(#ts-arrow)" />

                    {/* 2. Binary Task State (s0 / s1) + Visual Context */}
                    <rect x="192" y="24" width="196" height="96" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
                    <text x="290" y="54" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D1D1F">Binary Task State</text>
                    <rect x="212" y="64" width="70" height="22" rx="11" fill="#E8F2FD" />
                    <text x="247" y="79" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0071E3">s0</text>
                    <rect x="298" y="64" width="70" height="22" rx="11" fill="#FEECEB" />
                    <text x="333" y="79" textAnchor="middle" fontSize="11" fontWeight="700" fill="#D70015">s1</text>
                    <text x="290" y="106" textAnchor="middle" fontSize="11" fill="#6B7280">+ Visual Context</text>

                    <line x1="388" y1="72" x2="418" y2="72" stroke="#86868B" strokeWidth="1.8" markerEnd="url(#ts-arrow)" />

                    {/* 3. Online Two-State World Model */}
                    <rect x="422" y="24" width="186" height="96" rx="14" fill="#E8F2FD" stroke="#0071E3" strokeWidth="1.6" />
                    <text x="515" y="62" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1D1D1F">Two-State</text>
                    <text x="515" y="80" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0071E3">Transition Model</text>
                    <text x="515" y="102" textAnchor="middle" fontSize="10.5" fill="#4B5563">Context + Time-Aware</text>

                    <line x1="608" y1="72" x2="638" y2="72" stroke="#86868B" strokeWidth="1.8" markerEnd="url(#ts-arrow)" />

                    {/* 4. Finite Controller Sequence */}
                    <rect x="642" y="30" width="146" height="84" rx="14" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1.5" />
                    <text x="715" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D1D1F">Finite Controller</text>
                    <text x="715" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D1D1F">Input Sequence</text>

                    <line x1="788" y1="72" x2="818" y2="72" stroke="#86868B" strokeWidth="1.8" markerEnd="url(#ts-arrow)" />

                    {/* 5. Low-Level Humanoid Controller */}
                    <rect x="822" y="30" width="130" height="84" rx="14" fill="#1D1D1F" />
                    <text x="887" y="66" textAnchor="middle" fontSize="12" fontWeight="700" fill="#F5F5F7">Low-Level</text>
                    <text x="887" y="84" textAnchor="middle" fontSize="11.5" fill="#D1D5DB">Humanoid</text>
                    <text x="887" y="100" textAnchor="middle" fontSize="11.5" fill="#D1D5DB">Controller</text>
                  </svg>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#86868B]">
                  <span>
                    {ko
                      ? '단일 국소 작업의 폐루프 실행 흐름 (s0 ↔ s1 비흡수 전이)'
                      : 'Single local-task closed-loop execution flow (non-absorbing s0 ↔ s1 transitions)'}
                  </span>
                  <span className="font-mono">Onboard Sensors Only · GT Eval Only</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. MODEL IDEA: CHAINING MULTIPLE TWO-STATE MODELS */}
      <section id="chained-model" className="scroll-mt-20 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] mb-1.5">
              {ko ? '확장 아키텍처 아이디어 (설계 후보)' : 'Architecture Proposal (Under Investigation)'}
            </p>
            <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              {ko
                ? 'Two-State 모델을 여러 번 배열하는 다단계 체인 구조'
                : 'Arranging Multiple Two-State Models in Sequence'}
            </h2>
          </div>
          <span className="self-start sm:self-auto px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-[#E8F2FD] dark:bg-[#0071E3]/20 text-[#0071E3] dark:text-[#2997FF]">
            [s0 ⇄ s1] × N · Design Hypothesis
          </span>
        </div>

        {/* Visual Chain Diagram Card */}
        <div className="bento-card p-6 sm:p-8 space-y-6">
          <div className="space-y-2.5 text-[14.5px] leading-[1.75] text-[#1D1D1F]/85 dark:text-[#F5F5F7]/85">
            {ko ? (
              <>
                <p>
                  긴 호라이즌의 복합 조작(예: 크레이트 집기→회전→내려놓기, 혹은 수건 꺼내기→펼치기→접기→끼워 고정→수납)을 하나의 거대한 세계모델로 풀기보다,
                  <strong>경량 Two-State 모델 블록(<span className="font-mono">[s0 ⇄ s1]</span>)을 RiverSwim 형태의 단계 체인으로 여러 번 배열</strong>하는 구조를 탐구하고 있습니다.
                </p>
                <p className="text-[#86868B]">
                  상위 오케스트레이터(VLM 또는 플릿 제어기)는 어떤 단계 모델을 호출할지만 지시하고, 물리 접촉이 일어나는 순간의 빠른 의사결정은 각 단계의 소형 Two-State 모델이 상위 추론을 기다리지 않고 로컬에서 처리합니다.
                  단, <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">단계 i의 완료(s1)가 자동으로 단계 i+1의 미완료(s0)와 같은 물리 상태인 것은 아니므로</strong>,
                  장면을 리셋하지 않은 채 다음 단계의 지각기로 같은 관측을 다시 판정하며 인계(Handoff)합니다.
                </p>
              </>
            ) : (
              <>
                <p>
                  Rather than scaling a single monolithic world model across long-horizon manipulation (e.g., crate pick → transfer → place, or deformable towel folding),
                  we explore <strong>arranging multiple lightweight Two-State modules (<span className="font-mono">[s0 ⇄ s1]</span>) into a RiverSwim-style multi-stage chain</strong>.
                </p>
                <p className="text-[#86868B]">
                  A high-level orchestrator (such as an embodied VLM or warehouse fleet manager) dispatches which module runs next, while each Two-State module handles fast local controller decisions without waiting for synchronous high-level inference.
                  Crucially, <strong className="text-[#1D1D1F] dark:text-[#F5F5F7]">Stage i&apos;s s1 is not identically Stage (i+1)&apos;s s0</strong>:
                  the physical scene persists without reset, and the next module re-evaluates the live observation under its own goal predicate at handoff.
                </p>
              </>
            )}
          </div>

          {/* Bespoke Chained Two-State SVG Diagram */}
          <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.08] bg-[#FBFBFD] dark:bg-[#141416] p-4 sm:p-6">
            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 980 285"
                className="w-full min-w-[740px] h-auto"
                role="img"
                aria-label="Chained Two-State Model-Based RL Architecture"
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

                {/* Top: High-Level Orchestrator */}
                <rect
                  x="275"
                  y="10"
                  width="430"
                  height="44"
                  rx="12"
                  fill="#FFFFFF"
                  stroke="#86868B"
                  strokeWidth="1.4"
                  strokeDasharray="5 4"
                />
                <text x="490" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1D1D1F">
                  High-Level Task Orchestrator (Future: VLM / Fleet Manager)
                </text>
                <text x="490" y="46" textAnchor="middle" fontSize="10.5" fill="#6B7280">
                  Dispatches task module only — no synchronous query per local action
                </text>

                {/* Dispatch dashed lines */}
                <line x1="370" y1="54" x2="145" y2="86" stroke="#86868B" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#chain-arrow)" />
                <line x1="490" y1="54" x2="455" y2="86" stroke="#86868B" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#chain-arrow)" />
                <line x1="610" y1="54" x2="825" y2="86" stroke="#86868B" strokeWidth="1.2" strokeDasharray="4 3" markerEnd="url(#chain-arrow)" />

                {/* MODULE 1 */}
                <rect x="20" y="90" width="250" height="122" rx="16" fill="#FFFFFF" stroke="#0071E3" strokeWidth="1.6" />
                <text x="145" y="112" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0071E3">
                  Stage 1 · Local Two-State Module
                </text>
                <text x="145" y="128" textAnchor="middle" fontSize="10.5" fill="#6B7280">
                  e.g. Pick / Extract 1 Sheet (M1)
                </text>
                {/* s0 & s1 circles */}
                <circle cx="88" cy="166" r="22" fill="#E8F2FD" stroke="#0071E3" strokeWidth="1.5" />
                <text x="88" y="170" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0071E3">s0</text>
                <circle cx="202" cy="166" r="22" fill="#FEECEB" stroke="#D70015" strokeWidth="1.5" />
                <text x="202" y="170" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D70015">s1</text>
                {/* s0 -> s1 */}
                <path d="M 111 158 Q 145 142 178 158" fill="none" stroke="#0071E3" strokeWidth="1.6" markerEnd="url(#chain-blue)" />
                <text x="145" y="145" textAnchor="middle" fontSize="9.5" fill="#0071E3">p(a, c)</text>
                {/* s1 -> s0 */}
                <path d="M 178 176 Q 145 192 111 176" fill="none" stroke="#D70015" strokeWidth="1.4" markerEnd="url(#chain-red)" />
                <text x="145" y="198" textAnchor="middle" fontSize="9.5" fill="#D70015">loss q</text>
                {/* s0 -> s0 prep loop */}
                <path d="M 68 156 C 42 140 42 192 68 176" fill="none" stroke="#86868B" strokeWidth="1.2" markerEnd="url(#chain-arrow)" />
                <text x="45" y="202" textAnchor="middle" fontSize="9" fill="#6B7280">prep</text>

                {/* Handoff 1 -> 2 */}
                <line x1="270" y1="152" x2="328" y2="152" stroke="#248A3D" strokeWidth="2" markerEnd="url(#chain-green)" />
                <text x="299" y="141" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#248A3D">Handoff</text>
                <text x="299" y="168" textAnchor="middle" fontSize="8.5" fill="#6B7280">Re-observe</text>

                {/* MODULE 2 */}
                <rect x="332" y="90" width="250" height="122" rx="16" fill="#FFFFFF" stroke="#0071E3" strokeWidth="1.6" />
                <text x="457" y="112" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0071E3">
                  Stage 2 · Local Two-State Module
                </text>
                <text x="457" y="128" textAnchor="middle" fontSize="10.5" fill="#6B7280">
                  e.g. Transfer / Tri-Fold (M6)
                </text>
                <circle cx="400" cy="166" r="22" fill="#E8F2FD" stroke="#0071E3" strokeWidth="1.5" />
                <text x="400" y="170" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0071E3">s0</text>
                <circle cx="514" cy="166" r="22" fill="#FEECEB" stroke="#D70015" strokeWidth="1.5" />
                <text x="514" y="170" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D70015">s1</text>
                <path d="M 423 158 Q 457 142 490 158" fill="none" stroke="#0071E3" strokeWidth="1.6" markerEnd="url(#chain-blue)" />
                <text x="457" y="145" textAnchor="middle" fontSize="9.5" fill="#0071E3">p(a, c)</text>
                <path d="M 490 176 Q 457 192 423 176" fill="none" stroke="#D70015" strokeWidth="1.4" markerEnd="url(#chain-red)" />
                <text x="457" y="198" textAnchor="middle" fontSize="9.5" fill="#D70015">loss q</text>
                <path d="M 380 156 C 354 140 354 192 380 176" fill="none" stroke="#86868B" strokeWidth="1.2" markerEnd="url(#chain-arrow)" />
                <text x="357" y="202" textAnchor="middle" fontSize="9" fill="#6B7280">prep</text>

                {/* Ellipsis */}
                <line x1="582" y1="152" x2="624" y2="152" stroke="#248A3D" strokeWidth="2" markerEnd="url(#chain-green)" />
                <text x="650" y="157" textAnchor="middle" fontSize="18" fontWeight="700" fill="#86868B">···</text>
                <line x1="674" y1="152" x2="706" y2="152" stroke="#248A3D" strokeWidth="2" markerEnd="url(#chain-green)" />

                {/* MODULE N */}
                <rect x="710" y="90" width="250" height="122" rx="16" fill="#FFFFFF" stroke="#248A3D" strokeWidth="1.8" />
                <text x="835" y="112" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#248A3D">
                  Stage N · Terminal Two-State
                </text>
                <text x="835" y="128" textAnchor="middle" fontSize="10.5" fill="#6B7280">
                  e.g. Place / Tuck &amp; Store (M7–M9)
                </text>
                <circle cx="778" cy="166" r="22" fill="#E8F2FD" stroke="#0071E3" strokeWidth="1.5" />
                <text x="778" y="170" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0071E3">s0</text>
                <circle cx="892" cy="166" r="22" fill="#EAF8EE" stroke="#248A3D" strokeWidth="1.6" />
                <text x="892" y="170" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#248A3D">Goal</text>
                <path d="M 801 158 Q 835 142 868 158" fill="none" stroke="#248A3D" strokeWidth="1.6" markerEnd="url(#chain-green)" />
                <text x="835" y="145" textAnchor="middle" fontSize="9.5" fill="#248A3D">finish</text>
                <path d="M 868 176 Q 835 192 801 176" fill="none" stroke="#D70015" strokeWidth="1.4" markerEnd="url(#chain-red)" />
                <text x="835" y="198" textAnchor="middle" fontSize="9.5" fill="#D70015">loss q</text>

                {/* Bottom feedback arc: Downstream Value / Handoff Coupling */}
                <path
                  d="M 835 212 L 835 248 L 145 248 L 145 216"
                  fill="none"
                  stroke="#0071E3"
                  strokeWidth="1.6"
                  strokeDasharray="6 4"
                  markerEnd="url(#chain-blue)"
                />
                <path d="M 457 248 L 457 216" fill="none" stroke="#0071E3" strokeWidth="1.6" strokeDasharray="6 4" markerEnd="url(#chain-blue)" />
                <rect x="295" y="233" width="390" height="30" rx="15" fill="#E8F2FD" stroke="#0071E3" strokeWidth="1.2" />
                <text x="490" y="252" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0071E3">
                  Downstream Handoff Value &amp; Continuation Cost Feedback (Candidate V / K)
                </text>
              </svg>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#86868B] mt-3">
              <span>
                {ko
                  ? '장면 리셋 없는 연속 인계 · s0 → s0 준비 동작 허용 · 후속 단계 난이도를 앞 단계 선택에 역전파'
                  : 'Reset-free handoff · allows s0 → s0 preparation actions · propagates downstream feasibility back to earlier choices'}
              </span>
              <span className="font-mono">Conceptual Proposal · Unverified</span>
            </div>
          </div>

          {/* Why naive stacking fails: Thought Experiment + State Expansion Caveat */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl p-5 bg-[#F5F5F7]/75 dark:bg-[#2C2C2E]/45 border border-black/[0.05] dark:border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center gap-1.5">
                  <GitBranch className="w-4 h-4 text-[#0071E3] dark:text-[#2997FF]" />
                  <span>{ko ? '왜 단순 직렬 연결만으로는 부족한가? (수건 접기 사고실험)' : 'Why Naive Independent Stacking Fails (Thought Experiment)'}</span>
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[#86868B]">
                  Conceptual
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#86868B]">
                {ko
                  ? '3등분 접기(M6)에서 “눌러서 모양을 빨리 완성하는 행동 A”는 M6 단독 완료에는 유리하지만 다음 끼워 고정(M7)의 입구를 막아 전체 완료를 망칠 수 있습니다. 반면 “끼울 끝의 접근성을 남기는 행동 B”는 M6 단독으로는 조금 까다로워도 M7 이후까지 보면 훨씬 유리합니다. 앞 단계가 뒤 단계의 인계 조건을 볼 수 있어야 최선의 행동이 뒤집힙니다.'
                  : 'In a towel-folding thought experiment (M6 tri-fold → M7 tuck-and-lock), pressing flat to finish M6 quickly can maximize local M6 completion while blocking the tucking pocket needed by M7. Leaving the tucking edge accessible may look slightly harder locally yet dramatically improve end-to-end completion — showing why local completion alone is insufficient.'}
              </p>
            </div>

            <div className="rounded-2xl p-5 bg-[#F5F5F7]/75 dark:bg-[#2C2C2E]/45 border border-black/[0.05] dark:border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {ko ? '설계 시 경계해야 할 함정' : 'Key Theoretical & Modeling Caveats'}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-[#86868B]">
                  Boundary
                </span>
              </div>
              <ul className="text-xs leading-relaxed text-[#86868B] list-disc pl-4 space-y-1.5">
                <li>
                  {ko
                    ? 's0를 공간 구역별 {s01, s02, …}로 쪼개더라도 파지 상실 경로(s0i → s1 → s0j)가 가지들을 다시 연결하므로 독립적인 두 상태 모델이 자동 성립하지 않습니다.'
                    : 'Splitting s0 into spatial sub-states {s01, s02, …} does not make branches independent: grasp loss (s0i → s1 → s0j) reconnects them.'}
                </li>
                <li>
                  {ko
                    ? '단계 번호와 이진 상태만으로 정확한 Markov 상태가 되지는 않으며, 인계 예측을 추가할수록 다단계 오차 누적과 데이터 요구량이 함께 커집니다.'
                    : 'Stage index + binary label alone does not guarantee Markovity; adding handoff models introduces compounding multi-step prediction error and higher data burden.'}
                </li>
              </ul>
            </div>
          </div>

          {/* 3-Level Architecture Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl p-5 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-[#86868B]">LEVEL 0 · LOCAL</span>
                <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#86868B]">
                  {ko ? '현재 기준선' : 'Current Baseline'}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {ko ? '독립 국소 Two-State 모델' : 'Independent Local Modules'}
              </h3>
              <p className="text-xs leading-relaxed text-[#86868B]">
                {ko
                  ? '각 단계가 자신의 s0 → s1 완료와 단계 내 복구만 최적화합니다. 구현과 학습 부담이 가장 작지만, 다음 단계에 불리한 인계 자세를 고를 수 있습니다.'
                  : 'Each stage optimizes its own s0 → s1 completion and intra-stage recovery. Simplest and lowest sample cost, but blind to downstream handoff difficulty.'}
              </p>
            </div>

            <div className="rounded-2xl p-5 bg-[#E8F2FD]/45 dark:bg-[#0071E3]/10 border border-[#0071E3]/25 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-[#0071E3] dark:text-[#2997FF]">LEVEL 1 · CANDIDATE V</span>
                <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#E8F2FD] dark:bg-[#0071E3]/25 text-[#0071E3] dark:text-[#2997FF]">
                  {ko ? '1차 검증 후보' : 'First Diagnostic Step'}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {ko ? '후속 정책 가치 결합 (Handoff Value)' : 'Downstream Value Coupling'}
              </h3>
              <p className="text-xs leading-relaxed text-[#86868B]">
                {ko
                  ? '기존 지각·두 상태 모델을 유지한 채, 고정된 후속 정책 아래 최종 성패와 잔여 비용을 예측하는 가벼운 헤드만 붙여 “앞 행동 순위가 실제로 바뀌는지” 먼저 검증합니다.'
                  : 'Keep per-stage perception and two-state models fixed, adding a lightweight predictor of downstream completion and remaining cost under a fixed successor policy to test if action ranking actually improves.'}
              </p>
            </div>

            <div className="rounded-2xl p-5 bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold text-[#86868B]">LEVEL 2 · CANDIDATE K</span>
                <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#86868B]">
                  {ko ? '장기 연구 후보' : 'Longer-Term Candidate'}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                {ko ? '인계 분포 예측 & 체인 전체 계획' : 'Joint Handoff Distribution Planning'}
              </h3>
              <p className="text-xs leading-relaxed text-[#86868B]">
                {ko
                  ? '다음 단계의 진입 상태·문맥·경과 시간·중간 상실/중단 사건(S′, C′, L, τ, D)의 결합분포를 예측하고 전체 체인을 계획합니다. 일반적이지만 오차 누적 검증이 선행되어야 합니다.'
                  : 'Predict conditional next-stage entry state, context, duration, and path-loss/abort events (S′, C′, L, τ, D) jointly across stages — general, but requires controlling multi-step error compounding.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CURRENT CHALLENGES & OPEN BOTTLENECKS */}
      <section id="challenges" className="scroll-mt-20 space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D70015] dark:text-[#FF453A] mb-1.5">
            {ko ? '현재 연구의 진짜 병목 기록' : 'Honest Engineering & Scientific Diagnostics'}
          </p>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
            {ko ? '지금 존재하는 어려움' : 'Current Challenges & Open Bottlenecks'}
          </h2>
          <p className="text-sm text-[#86868B] mt-1.5 max-w-[820px]">
            {ko
              ? '제한된 설정에서 동작하는 프로토타입을 넘어, 리셋 없는 연속 작업·매크로 없는 원시 제어·사람 수준 속도로 밀어붙이는 과정에서 현재 실제로 막혀 있는 6가지 문제를 있는 그대로 정리했습니다.'
              : 'Pushing beyond constrained finite-catalog prototypes toward reset-free continuous operation, macro-free raw control, and human-like speed has exposed six concrete bottlenecks currently blocking progress.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {CURRENT_CHALLENGES.map((item) => (
            <article key={item.id} className="bento-card p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${challengeBadgeClasses(item.tone)}`}
                  >
                    <ChallengeIcon icon={item.icon} tone={item.tone} />
                    <span>{item.code}</span>
                  </span>
                </div>

                <h3 className="text-[16px] font-bold tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {item.title[language]}
                </h3>

                <p className="text-[13.5px] leading-relaxed text-[#1D1D1F]/85 dark:text-[#F5F5F7]/85">
                  {item.summary[language]}
                </p>

                <p className="text-xs leading-relaxed text-[#86868B]">
                  {item.detail[language]}
                </p>
              </div>

              <div className="pt-3 border-t border-black/[0.05] dark:border-white/[0.08] text-xs leading-relaxed text-[#1D1D1F]/80 dark:text-[#F5F5F7]/80">
                {item.openQuestion[language]}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. VIDEO DEMOS BY TASK (existing slots preserved, without premature score claims) */}
      <section id="demos" className="scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0071E3] dark:text-[#2997FF] mb-1.5">
              {ko ? '정성적 시뮬레이션 롤아웃 슬롯 (MuJoCo)' : 'Qualitative Rollout Slots (MuJoCo Simulation)'}
            </p>
            <h2 className="text-2xl sm:text-[28px] font-bold tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
              {ko ? '태스크별 영상 데모' : 'Video Demos by Task'}
            </h2>
          </div>

          {/* Apple-Style Segmented Tabs */}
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
    </div>
  );
}
