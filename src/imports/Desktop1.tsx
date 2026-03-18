import img1TradingWhatIsIt1 from "figma:asset/db1a73ba1388344b1d2091c542d9f4ea9146257b.png";
import imgScreenshot20251022153135 from "figma:asset/ed6236488a5a612da850271c5fa9b43a7da3c0b5.png";
import imgBaseMainPic1 from "figma:asset/6a46243a8f463c2bc71f2ad2b6e2c71eb68750b5.png";
import imgScreenshot20251022153157 from "figma:asset/d79bba694b5536e94495c434e22480c4a0fe20b8.png";

export default function Desktop1() {
  return (
    <div className="bg-white relative size-full" data-name="Desktop - 1">
      <div className="absolute blur-[7px] filter h-[1086px] left-[-629px] top-[-21px] w-[1928px]" data-name="1-trading-what-is-it 1">
        <img alt="" className="absolute inset-0 max-w-none object-50%-50% object-cover pointer-events-none size-full" src={img1TradingWhatIsIt1} />
      </div>
      <div className="absolute h-[221px] left-[78px] rounded-[10px] top-[119px] w-[501px]" data-name="Screenshot 2025-10-22 153135">
        <img alt="" className="absolute inset-0 max-w-none object-50%-50% object-cover pointer-events-none rounded-[10px] size-full" src={imgScreenshot20251022153135} />
      </div>
      <div className="absolute h-[584px] left-1/2 top-1/2 translate-x-[-50%] translate-y-[-50%] w-[504px]" data-name="base-main-pic 1">
        <img alt="" className="absolute inset-0 max-w-none object-50%-50% object-cover pointer-events-none size-full" src={imgBaseMainPic1} />
      </div>
      <div className="absolute h-[208px] left-[calc(50%-0.5px)] rounded-[10px] top-[731px] translate-x-[-50%] w-[463px]" data-name="Screenshot 2025-10-22 153157">
        <img alt="" className="absolute inset-0 max-w-none object-50%-50% object-cover pointer-events-none rounded-[10px] size-full" src={imgScreenshot20251022153157} />
      </div>
    </div>
  );
}