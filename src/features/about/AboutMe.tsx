import Biography from "./sections/Biography";
import Interests from "./sections/Interests";
import Skills from "./sections/Skills";
export default function AboutMe() {
  return (
    <main>
      <Biography />
      <Interests />
      <Skills />
      <footer className="mt-36 flex h-[300px] items-center justify-center bg-[linear-gradient(to_right,#072142,#8c2b7a_72%,#ff4d5a)]">
        <a
          className="font-about text-[26px] text-white no-underline"
          href="mailto:dzoni6usb@gmail.com"
        >
          dzoni6usb@gmail.com
        </a>
      </footer>
    </main>
  );
}
