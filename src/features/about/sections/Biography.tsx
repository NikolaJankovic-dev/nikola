import { SectionNumber } from "./SectionHeading";
const Biography = () => {
  return (
    <div>
      <div className="relative mt-36 overflow-hidden pl-[138px] compact:pl-0">
        <SectionNumber number="01" />
        <div className="m-auto flex w-full max-w-[1200px] items-start justify-between pr-[10%] compact:flex-col compact:pr-0">
          <h2 className="m-0 font-about text-[40px] text-ink compact:pl-[78px] compact:text-[26px]">
            WHO I AM
          </h2>
          <div className="w-[48.333%] compact:mx-auto compact:w-[90%]">
            <div className="mb-6 font-about text-ink">
              <h3 className="m-0 text-[24px] tracking-[2px] compact:text-[20px]">
                NIKOLA
              </h3>
              <p className="m-0 text-[18px] font-medium compact:text-[16px]">JANKOVIC</p>
            </div>
            <div className="mb-16 font-about leading-[2] text-muted wrap-break-word">
              Born in Belgrade in 1993. My career started in 2013. when I got a job as a
              salesman in the largest IT company in Serbia. During the pandemic, I started
              learning about programming and soon fell in love with it. I wanted to learn
              more, so I decided to take a part in a coding bootcamp course. I finished it
              with an advanced diploma.
            </div>
            <div className="w-full">
              <img
                src="https://i.imgur.com/GT1rUg9.jpg"
                className="relative inline-block w-full"
                alt="Nikola Jankovic"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Biography;
