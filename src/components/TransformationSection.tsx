import {
  GitCompareArrows,
  Layers,
  MoveVertical,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useSiteContent } from '../context/ContentContext';
import { PASTEL_MINT, hexToRgba } from '../utils/pastelColor';
import { EditableText } from './EditableText';

const ARGUMENT_ICONS = [Layers, MoveVertical, GitCompareArrows];

export function TransformationSection() {
  const { content, updateSectionDraft } = useSiteContent();
  const { transformation } = content;

  return (
    <section
      id="transformation"
      className="section-anchor border-t border-white/[0.07] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <p className="text-sm font-medium tracking-wide text-[#9ea4b0]">
              <EditableText
                value={transformation.eyebrow}
                onCommit={(val) =>
                  updateSectionDraft('transformation', (p) => ({
                    ...p,
                    eyebrow: val,
                  }))
                }
              />
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#f7f8f8] text-balance leading-[1.12]">
              <EditableText
                value={transformation.headline}
                multiline
                onCommit={(val) =>
                  updateSectionDraft('transformation', (p) => ({
                    ...p,
                    headline: val,
                  }))
                }
              />
            </h2>
          </div>
          <p className="lg:col-span-5 text-base sm:text-[17px] leading-relaxed text-[#b4bac4]">
            <EditableText
              value={transformation.description}
              multiline
              onCommit={(val) =>
                updateSectionDraft('transformation', (p) => ({
                  ...p,
                  description: val,
                }))
              }
            />
          </p>
        </motion.div>

        {/* Clean 3-column architectural thesis card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="linear-fade-window mt-10 grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08] overflow-hidden rounded-3xl"
        >
          {transformation.arguments.map((arg, idx) => {
            const ArgIcon = ARGUMENT_ICONS[idx % ARGUMENT_ICONS.length];
            const cardTint =
              idx === 0
                ? '#C4B0FC'
                : idx === 1
                  ? PASTEL_MINT
                  : '#93C0FC';
            return (
              <motion.div
                key={arg.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.5,
                  delay: 0.08 + idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="p-7 sm:p-8 flex flex-col justify-between transition-colors hover:bg-white/[0.015]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-2xl border"
                      style={{
                        borderColor: hexToRgba(cardTint, 0.32),
                        backgroundColor: hexToRgba(cardTint, 0.12),
                        color: cardTint,
                      }}
                    >
                      <ArgIcon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span
                      className="tabular-nums text-sm font-semibold"
                      style={{ color: cardTint }}
                    >
                      <EditableText
                        value={arg.number}
                        onCommit={(val) =>
                          updateSectionDraft('transformation', (p) => ({
                            ...p,
                            arguments: p.arguments.map((a, i) =>
                              i === idx ? { ...a, number: val } : a,
                            ),
                          }))
                        }
                      />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-[#f7f8f8]">
                    <EditableText
                      value={arg.title}
                      onCommit={(val) =>
                        updateSectionDraft('transformation', (p) => ({
                          ...p,
                          arguments: p.arguments.map((a, i) =>
                            i === idx ? { ...a, title: val } : a,
                          ),
                        }))
                      }
                    />
                  </h3>
                  <p className="mt-3 text-[15px] sm:text-base leading-relaxed text-[#b4bac4]">
                    <EditableText
                      value={arg.body}
                      multiline
                      onCommit={(val) =>
                        updateSectionDraft('transformation', (p) => ({
                          ...p,
                          arguments: p.arguments.map((a, i) =>
                            i === idx ? { ...a, body: val } : a,
                          ),
                        }))
                      }
                    />
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
