import { TechIcon } from "../TechIcon";

/** The tech names of a project, each with its icon. */
export function StackTags({ stack, label }: { stack: string[]; label: string }) {
  return (
    <>
      <p className="sr-only">{label}</p>
      <ul role="list" className="flex flex-wrap gap-1.5">
        {stack.map((tech) => (
          <li key={tech} className="stack-tag">
            <TechIcon name={tech} className="stack-tag-icon" />
            {tech}
          </li>
        ))}
      </ul>
    </>
  );
}
