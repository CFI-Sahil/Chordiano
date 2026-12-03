import type { SongLine } from '../types/song';
import { transposeChord } from '../utils/transpose';

interface ChordSheetProps {
  lines: SongLine[];
  transposeOffset: number;
  targetKey: string;
}

export function ChordSheet({ lines, transposeOffset, targetKey }: ChordSheetProps) {
  return (
    <article className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4 sm:p-6">
      <div className="space-y-1">
        {lines.map((line, lineIdx) => {
          if (line.type === 'empty') {
            return <div key={lineIdx} className="h-4" aria-hidden="true" />;
          }

          if (line.type === 'heading') {
            const isChorus = /chorus/i.test(line.headingText ?? '');
            return (
              <h2
                key={lineIdx}
                className={`pt-4 pb-1 text-xs font-semibold uppercase tracking-wider first:pt-0 ${
                  isChorus ? 'text-secondary' : 'text-primary'
                }`}
              >
                {line.headingText}
              </h2>
            );
          }

          return (
            <div key={lineIdx} className="flex flex-wrap items-end pb-2 leading-snug">
              {(line.segments ?? []).map((segment, segIdx) => {
                const displayChord = segment.chord
                  ? transposeChord(segment.chord, transposeOffset, targetKey)
                  : undefined;

                return (
                  <span
                    key={segIdx}
                    className="inline-flex flex-col items-start align-bottom"
                  >
                    <span
                      className="mb-0.5 min-h-[1.35rem] pr-1.5 select-none"
                      aria-hidden={!displayChord}
                    >
                      {displayChord ? (
                        <span className="inline-block rounded-[6px] bg-surface-variant px-1.5 py-0.5 font-mono text-[13px] font-bold leading-none text-on-surface-variant">
                          {displayChord}
                        </span>
                      ) : (
                        '\u00A0'
                      )}
                    </span>
                    <span className="font-mono text-[14px] sm:text-[15px] leading-[22px] whitespace-pre-wrap break-words text-on-surface">
                      {segment.lyric || '\u00A0'}
                    </span>
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </article>
  );
}
