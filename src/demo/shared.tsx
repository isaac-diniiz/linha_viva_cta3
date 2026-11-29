import type { RefObject } from "react";
import { DragCard } from "../components/DragCard";
import { trackPosition } from "../components/TrackBoard";
import type { Preview } from "../domain/preview";
import { dropPosition, placeInSlots, slotOf } from "../domain/track";
import type { DemoSnapshot } from "./client";

export function boardData(state: DemoSnapshot | null) {
  const cards = state?.cards ?? [];
  return {
    // as caixas da linha são os cartões; as ocorrências dos alunos só dão nome às prévias
    items: [...cards, ...(state?.items ?? [])],
    order: state?.confirmedOrder ?? [],
    positions: state?.confirmedPositions,
    slots: trackSlots(state),
    startLabel: state?.axis.start,
    endLabel: state?.axis.end,
    answer: answerByCard(state),
    votes: Object.fromEntries(
      cards.map((card) => [
        card.id,
        { votes: card.votes, total: card.total, marks: card.marks },
      ]),
    ),
  };
}

type Card = { id: string; label: string };

/** Posição certa de cada cartão da linha, pelo texto do cartão; só depois de revelar. */
function answerByCard(
  state: DemoSnapshot | null,
): Record<string, number> | undefined {
  if (!state?.revealed || !state.answer) return undefined;
  const answer = state.answer;
  return Object.fromEntries(
    state.cards.flatMap((card) => {
      const slot = answer.indexOf(card.label);
      return slot < 0 ? [] : [[card.id, slot]];
    }),
  );
}

/**
 * Se cada cartão do participante está na casa certa e qual é a posição dele na
 * resposta, em texto, para ver no próprio celular depois de revelar. Mesma regra
 * da trilha: só o cartão na casa certa pode ficar.
 */
export function ownResults(state: DemoSnapshot | null): string[] {
  if (!state?.revealed || !state.answer) return [];
  const answer = state.answer;
  const labelOf = new Map(state.cards.map((card) => [card.id, card.label]));
  const slots = placeInSlots(
    state.confirmedOrder.map((id) => state.confirmedPositions[id] ?? 0.5),
    trackSlots(state),
  );
  return ownCards(state).flatMap((card) => {
    const correct = answer.indexOf(card.label);
    if (correct < 0) return [];
    const where = `na resposta, é o ${correct + 1}º cartão.`;
    const index = state.confirmedOrder.findIndex(
      (id) => labelOf.get(id) === card.label,
    );
    if (index < 0) return [`${card.label}: não foi para a linha; ${where}`];
    return [
      slots[index] === correct
        ? `${card.label}: ✓ pode ficar onde está.`
        : `${card.label}: precisa mudar de lugar; ${where}`,
    ];
  });
}

/** Casas da trilha: uma por cartão diferente em jogo (nunca menos que os já na linha). */
export function trackSlots(state: DemoSnapshot | null): number {
  const labels = new Set((state?.items ?? []).map((item) => item.label));
  return Math.max(1, labels.size, state?.confirmedOrder.length ?? 0);
}

/**
 * Posição enviada ao soltar um cartão perto de `position`: encaixa na casa e,
 * se ela já tiver outro cartão, entra logo antes dele, que é empurrado.
 */
export function snapToTrack(
  state: DemoSnapshot | null,
  itemId: string,
  position: number,
): number {
  const slots = trackSlots(state);
  const ownLabel = state?.items.find((item) => item.id === itemId)?.label;
  const positions = state?.confirmedPositions ?? {};
  // os outros cartões da trilha; o próprio cartão sai do lugar antigo ao ser solto
  const others = (state?.cards ?? [])
    .filter((card) => card.label !== ownLabel)
    .map((card) => positions[card.id] ?? 0.5)
    .sort((a, b) => a - b);
  return dropPosition(slotOf(position, slots), others, slots);
}

/** Cartões de quem recebeu o estado, na ordem em que foram entregues. */
export function ownCards(state: DemoSnapshot | null): Card[] {
  return (state?.ownItemIds ?? []).flatMap((id) => {
    const item = state?.items.find((candidate) => candidate.id === id);
    return item ? [item] : [];
  });
}

/** Mais de uma pessoa recebeu o mesmo cartão, então a posição é votada. */
export function isSharedCard(
  state: DemoSnapshot | null,
  itemId: string | undefined,
): boolean {
  const own = state?.items.find((item) => item.id === itemId);
  return (
    !!own &&
    (state?.items.filter((item) => item.label === own.label).length ?? 0) > 1
  );
}

export function placedMessage(shared: boolean, isTeacher = false): string {
  if (shared)
    return "Seu voto foi registrado. A caixa fica no consenso de quem tem o mesmo cartão.";
  return isTeacher
    ? "Seu cartão foi colocado na linha."
    : "Sua caixa foi colocada na linha coletiva.";
}

/** Cartões próprios, cada um arrastável, com a marca dos que já estão na linha. */
export function OwnCards({
  cards,
  placedIds,
  boardRef,
  version,
  disabled,
  onLocalPreview,
  onPreview,
  onDrop,
}: {
  cards: Card[];
  placedIds: string[];
  boardRef: RefObject<HTMLDivElement | null>;
  version: number;
  disabled: boolean;
  onLocalPreview: (itemId: string, preview: Preview | null) => void;
  onPreview: (
    itemId: string,
    preview: Preview,
    event: "move" | "cancel",
  ) => void;
  onDrop: (itemId: string, x: number, version: number) => Promise<void>;
}) {
  return (
    <ul className="own-cards">
      {cards.map((card) => (
        <li key={card.id}>
          <DragCard
            label={card.label}
            boardRef={boardRef}
            version={version}
            disabled={disabled}
            onLocalPreview={(preview) => onLocalPreview(card.id, preview)}
            onPreview={(preview, event) => onPreview(card.id, preview, event)}
            onDrop={(x, dropVersion) => onDrop(card.id, x, dropVersion)}
            locate={(clientX, clientY) => ({
              x: boardRef.current
                ? trackPosition(boardRef.current, clientX, clientY)
                : 0.5,
              y: 0.5,
            })}
          />
          {placedIds.includes(card.id) && (
            <span className="placed-mark">✓ na linha</span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Troca ou remove a prévia local de um cartão. */
export function replacePreview(
  current: Record<string, Preview>,
  itemId: string,
  preview: Preview | null,
): Record<string, Preview> {
  const next = { ...current };
  if (preview) next[itemId] = preview;
  else delete next[itemId];
  return next;
}

/** Prévias da linha com as do próprio arraste, que seguem o dedo sem esperar o servidor. */
export function withLocalPreviews(
  state: DemoSnapshot | null,
  local: Record<string, Preview>,
) {
  return { ...(state?.previews ?? {}), ...local };
}

export function Header({ role }: { role: string }) {
  return (
    <header className="app-header">
      <a className="logo" href="/">
        <img className="brand-mark" src="/linha-viva-marca.svg" alt="" />
        <span>Linha Viva</span>
      </a>
      <span className="header-tag">{role}</span>
    </header>
  );
}

export function Connection({
  connected,
  error,
}: {
  connected: boolean;
  error: string;
}) {
  return (
    <>
      {!connected && (
        <div className="notice error" role="status">
          Reconectando ao computador. Aguarde para continuar.
        </div>
      )}
      {error && (
        <div className="notice error" role="alert">
          {error}
        </div>
      )}
    </>
  );
}

const STATUS_LABELS = {
  waiting: "Aguardando início",
  active: "Em construção",
  paused: "Pausada",
  ended: "Encerrada",
} as const;

/** Estado da atividade em destaque, com texto e não só cor. */
export function StatusBadge({ status }: { status: DemoSnapshot["status"] }) {
  return (
    <span
      className={`projection-status status-${status}`}
      role="status"
      aria-label="Estado da atividade"
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

/** Sequência de referência numerada, mostrada acima da trilha ao revelar. */
export function ReferencePanel({ labels }: { labels: string[] }) {
  return (
    <section
      className="projection-reference"
      aria-label="Sequência de referência"
    >
      <h2>Sequência de referência</h2>
      <ol>
        {labels.map((label, index) => (
          <li key={`${index}-${label}`}>
            <span className="reference-step">{index + 1}</span>
            {label}
          </li>
        ))}
      </ol>
    </section>
  );
}
