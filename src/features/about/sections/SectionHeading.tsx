export function SectionNumber({ number }: { number: string }) {
  return (
    <p className="absolute left-0 m-0 pr-8 pl-[62px] font-about text-[40px] text-accent before:absolute before:inset-y-0 before:left-0 before:my-auto before:h-0.5 before:w-12 before:bg-[#020b16] before:content-[''] compact:pl-8 compact:text-[26px] compact:before:w-6">
      {number}
    </p>
  );
}
export function SectionHeading({ number, title }: { number: string; title: string }) {
  return (
    <div className="relative mt-36 flex items-center pl-[138px] compact:pl-0">
      <SectionNumber number={number} />
      <div className="m-auto flex w-full max-w-[1200px] items-center justify-between pr-[10%]">
        <h2 className="mr-8 pt-3 font-about text-[40px] tracking-[2px] text-[#1f2630] compact:pt-0 compact:pl-[78px] compact:text-[26px]">
          {title}
        </h2>
      </div>
    </div>
  );
}
