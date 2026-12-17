import style from "./Aside.module.css";

type Props = { page: boolean; phase: number; setPhase: (phase: number) => void };
export default function Aside({ page, phase, setPhase }: Props) {
  return (
    <div>
      <aside className={page ? style.asidePage : style.aside}>
        {[1, 2, 3, 4].map((number) => (
          <span
            key={number}
            className={phase === number ? style.spanactive : style.spanpassive}
            onClick={() => setPhase(number)}
          />
        ))}
      </aside>
    </div>
  );
}
