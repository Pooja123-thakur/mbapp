import img2 from './calendar.png';
import img3 from './coconut-tree.png';
import img1 from './flight.png';
import img4 from './hot-air-ballon.png';
import img6 from './suitcase.png';
import { img5 } from './svg-915ez';
type IconAnimationProps = {
  className?: string;
  property1?: 'Explore';
};

export default function IconAnimation({
  className,
  property1 = 'Explore',
}: IconAnimationProps) {
  const isExplore = property1 === 'Explore';
  return (
    <div className={className || 'h-[373px] overflow-clip relative w-[375px]'}>
      <div
        className="absolute contents left-[calc(25%+28.25px)] top-[114px]"
        data-name="Mask group"
      >
        <div
          className={`absolute left-[calc(25%+62.02px)] mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[129px_145px] size-[62.468px] ${isExplore ? 'mask-position-[-33.766px_-131.246px] top-[245.25px]' : 'mask-position-[-33.766px_-291.246px] top-[405.25px]'}`}
          style={{ maskImage: `url("${img5}")` }}
          data-name="5"
        >
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={img6}
          />
        </div>
        <div
          className={`absolute mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[129px_145px] ${isExplore ? '-translate-x-1/2 left-[calc(50%-0.5px)] mask-position-[-22px_-149px] size-[86px] top-[263px]' : isExplore ? '-translate-x-1/2 left-[calc(50%-0.5px)] mask-position-[-22px_-5px] size-[86px] top-[119px]' : isExplore ? 'left-[calc(25%+62.02px)] mask-position-[-33.766px_7.434px] size-[62.468px] top-[106.57px]' : 'left-[calc(25%+62.02px)] mask-position-[-33.766px_-148.566px] size-[62.468px] top-[262.57px]'}`}
          style={{ maskImage: `url("${img5}")` }}
          data-name="4"
        >
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={img4}
          />
        </div>
        <div
          className={`absolute mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[129px_145px] ${isExplore ? '-translate-x-1/2 left-[calc(50%-0.5px)] mask-position-[-22px_-192px] size-[86px] top-[306px]' : isExplore ? '-translate-x-1/2 left-[calc(50%-0.5px)] mask-position-[-22px_-16px] size-[86px] top-[130px]' : isExplore ? 'left-[calc(25%+62.02px)] mask-position-[-33.766px_7.874px] size-[62.468px] top-[106.13px]' : 'left-[calc(25%+62.02px)] mask-position-[-33.766px_-196.126px] size-[62.468px] top-[310.13px]'}`}
          style={{ maskImage: `url("${img5}")` }}
          data-name="3"
        >
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={img3}
          />
        </div>
        <div
          className={`absolute mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[129px_145px] ${isExplore ? '-translate-x-1/2 left-[calc(50%-0.5px)] mask-position-[-22px_-136px] size-[86px] top-[250px]' : isExplore ? '-translate-x-1/2 left-[calc(50%-0.5px)] mask-position-[-22px_-8px] size-[86px] top-[122px]' : isExplore ? 'left-[calc(25%+62.02px)] mask-position-[-33.766px_8.314px] size-[62.468px] top-[105.69px]' : 'left-[calc(25%+62.02px)] mask-position-[-33.766px_-243.686px] size-[62.468px] top-[357.69px]'}`}
          style={{ maskImage: `url("${img5}")` }}
          data-name="2"
        >
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={img2}
          />
        </div>
        <div
          className={`absolute mask-alpha mask-intersect mask-no-clip mask-no-repeat mask-size-[129px_145px] ${isExplore ? '-translate-x-1/2 left-[calc(50%-1.5px)] mask-position-[-21px_-139px] size-[86px] top-[253px]' : isExplore ? '-translate-x-1/2 left-[calc(50%-1.5px)] mask-position-[-21px_-11px] size-[86px] top-[125px]' : isExplore ? 'left-[calc(25%+62.02px)] mask-position-[-33.766px_1.074px] size-[62.468px] top-[112.93px]' : 'left-[calc(25%+62.02px)] mask-position-[-33.766px_-142.766px] size-[62.468px] top-[256.77px]'}`}
          style={{ maskImage: `url("${img5}")` }}
          data-name="1"
        >
          <img
            alt=""
            className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
            src={img1}
          />
        </div>
      </div>
    </div>
  );
}
