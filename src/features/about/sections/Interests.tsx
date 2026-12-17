import { SectionHeading } from "./SectionHeading";
const interests = [
  {
    image: "https://i.imgur.com/zcamAaD.png",
    title: "DESIGN",
    text: 'I think design is like a "magic wand". If a service or product is magic to solve a problem, it is the role of design to act as an intermediary for the user to master it. I strive every day to create a "magic wand" that matches the user.',
  },
  {
    image: "https://i.imgur.com/0TakKSj.png",
    title: "TECHNOLOGY",
    text: 'Technology has the power to change the lives of the world and individuals. Thor once said: "Your ancestors called it magic but you call it science. I come from a land where they are one and the same". I want to be a person who can always catch up with the latest technology and respond to changes. I think the mission of designers and engineers is to promote innovation.',
  },
  {
    image: "https://i.imgur.com/Tlm1ii8.png",
    title: "STORY",
    text: "I assume that by now you figured out that I am a big science fiction fan. I like to see good visual effects, but for me, the story is the most important factor. Stories can get people's attention and make things easier to understand and remember.",
  },
];
export default function Interests() {
  return (
    <section className="mt-5 compact:mt-0">
      <SectionHeading number="2" title="PASSION" />
      <div className="m-auto mt-36 w-full max-w-[1200px] compact:mt-0 compact:w-[90%]">
        <ul className="flex list-none flex-wrap justify-between font-about compact:flex-col">
          {interests.map(({ image, title, text }) => (
            <li key={title} className="w-[29.75%] leading-[1.5] compact:w-full">
              <div className="mx-auto mb-6 w-1/2">
                <img src={image} alt="" className="w-full" />
              </div>
              <h3 className="mx-auto mt-0 mb-6 text-center text-[20px] font-bold">
                {title}
              </h3>
              <p className="leading-[2] text-muted wrap-break-word">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
