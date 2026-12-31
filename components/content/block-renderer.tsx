import type { ContentBlock } from "@/lib/content/types";
import { Callout } from "./callout";
import { CodeBlock } from "./code-block";
import { Exercise } from "./exercise";
import { Quiz } from "./quiz";
import { StepTrace } from "./step-trace";

export function BlockRenderer({
  blocks,
  quizKeyPrefix,
}: {
  blocks: ContentBlock[];
  quizKeyPrefix?: string;
}) {
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "paragraph":
            return <p key={index} dir="auto">{block.text}</p>;
          case "heading":
            return block.level === 2 ? (
              <h2 key={index} className="mt-8 break-words text-xl font-bold">
                {block.text}
              </h2>
            ) : (
              <h3 key={index} className="mt-6 break-words text-lg font-semibold">
                {block.text}
              </h3>
            );
          case "list": {
            const ListTag = block.ordered ? "ol" : "ul";
            return (
              <ListTag
                key={index}
                className={`space-y-1.5 pl-6 ${block.ordered ? "list-decimal" : "list-disc"}`}
              >
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} dir="auto">
                    {item}
                  </li>
                ))}
              </ListTag>
            );
          }
          case "callout":
            return (
              <Callout
                key={index}
                variant={block.variant}
                title={block.title}
                text={block.text}
              />
            );
          case "code":
            return (
              <CodeBlock
                key={index}
                code={block.code}
                language={block.language}
                filename={block.filename}
                expectedOutput={block.expectedOutput}
                editable={block.editable}
                runnable={block.runnable}
                snippetId={quizKeyPrefix ? `${quizKeyPrefix}::code::${index}` : undefined}
                lessonId={quizKeyPrefix ? quizKeyPrefix.split("::")[0] : undefined}
                blockKey={quizKeyPrefix ? `${quizKeyPrefix}::code::${index}` : undefined}
              />
            );
          case "exercise":
            return (
              <Exercise
                key={index}
                title={block.title}
                description={block.description}
                difficulty={block.difficulty}
                starterCode={block.starterCode}
                hints={block.hints}
                checklist={block.checklist}
                expectedOutput={block.expectedOutput}
                expectedInputs={block.expectedInputs}
                testCases={block.testCases}
              />
            );
          case "quiz":
            return (
              <Quiz
                key={index}
                question={block.question}
                options={block.options}
                correctIndex={block.correctIndex}
                explanation={block.explanation}
                quizKey={quizKeyPrefix ? `${quizKeyPrefix}::b${index}` : undefined}
              />
            );
          case "trace":
            return (
              <StepTrace
                key={index}
                title={block.title}
                columns={block.columns}
                rows={block.rows}
              />
            );
          case "diagram":
            return (
              <figure
                key={index}
                className="my-5 overflow-x-auto rounded-xl border border-border bg-surface p-4"
              >
                <pre dir="ltr" className="font-mono text-sm">
                  {block.content}
                </pre>
                {block.caption && (
                  <figcaption className="mt-2 text-center text-xs text-muted-foreground">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );
        }
      })}
    </div>
  );
}
