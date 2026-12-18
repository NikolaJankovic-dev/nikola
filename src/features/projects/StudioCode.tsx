import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";

// The studio emits declarations, a function call and JSON literals.
const tokens = /"(?:\\.|[^"\\])*"|[a-zA-Z_$][\w$]*|\d+(?:\.\d+)?|\s+|./g;

function tokenClass(token: string, next: string) {
  if (token.startsWith('"')) return next === ":" ? "text-[#9cdcfe]" : "text-[#ce9178]";
  if (token === "import" || token === "from") return "text-[#c586c0]";
  if (["const", "true", "false", "null"].includes(token)) return "text-[#569cd6]";
  if (/^\d/.test(token)) return "text-[#b5cea8]";
  if (token === "calculateShadulerData") return "text-[#dcdcaa]";
  if (/^\w/.test(token)) return next === ":" ? "text-[#9cdcfe]" : "text-[#4fc1ff]";
  if ("[]{}()".includes(token)) return "text-[#ffd700]";
}

export function StudioCode({ source }: { source: string }) {
  const lines = source.split("\n");
  return (
    <ScrollArea type="auto" className="relative h-[min(26rem,56svh)] overflow-hidden">
      <ScrollAreaViewport
        aria-label="TypeScript configuration"
        tabIndex={0}
        className="size-full outline-offset-[-3px] focus-visible:outline-solar"
      >
        <ScrollAreaContent className="box-border w-max min-w-full py-4 pr-6">
          <pre className="m-0 font-mono text-[13px] leading-6 text-[#d4d4d4]">
            <code>
              {lines.map((line, index) => {
                const parts = line.match(tokens) ?? [];
                return (
                  <span
                    key={index}
                    data-line={index + 1}
                    className="before:sticky before:left-0 before:mr-4 before:inline-block before:w-9 before:bg-[#101019] before:pr-3 before:text-right before:text-white/35 before:content-[attr(data-line)] before:select-none hover:bg-white/[.035]"
                  >
                    {parts.map((part, i) => {
                      const color = tokenClass(part, parts[i + 1]);
                      return color ? (
                        <span key={i} className={color}>
                          {part}
                        </span>
                      ) : (
                        part
                      );
                    })}
                    {index < lines.length - 1 ? "\n" : null}
                  </span>
                );
              })}
            </code>
          </pre>
        </ScrollAreaContent>
      </ScrollAreaViewport>
      {(["vertical", "horizontal"] as const).map((orientation) => (
        <ScrollAreaScrollbar
          key={orientation}
          orientation={orientation}
          className="invisible box-border flex touch-none p-[3px] select-none data-visible:visible data-[orientation=vertical]:w-3 data-[orientation=vertical]:flex-col data-[orientation=horizontal]:h-3"
        >
          <ScrollAreaThumb className="relative rounded-full bg-[#77768e]/60 transition-colors hover:bg-[#aaa7c2] data-dragging:bg-solar" />
        </ScrollAreaScrollbar>
      ))}
    </ScrollArea>
  );
}
