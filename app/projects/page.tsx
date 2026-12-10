import WaterWheel, { type WheelItem } from '@/app/components/WaterWheel';


// Put 4:5 portrait images in /public/work/ (or use remote URLs, see note below).
const items: WheelItem[] = [
  { name: 'Project one', href: '/projects/images', img: '/images/1.jpeg' },
  { name: 'Project two', href: '/projects/images', img: '/images/2.jpeg' },
  { name: 'Project three', href: '/projects/images', img: '/images/3.jpeg' },
  { name: 'Project four', href: '/projects/images', img: '/images/4.jpeg' },
  { name: 'Project five', href: '/projects/images', img: '/images/5.jpeg' },
  { name: 'Project six', href: '/projects/images', img: '/images/6.jpeg' },
  { name: 'Project seven', href: '/projects/images', img: '/images/7.jpeg' },
  { name: 'Project eight', href: '/projects/images', img: '/images/8.jpeg' },
  { name: 'Project nine', href: '/projects/images', img: '/images/9.jpeg' },
  { name: 'Project ten', href: '/projects/images', img: '/images/10.jpeg' },
  { name: 'Project eleven', href: '/projects/images', img: '/images/11.jpeg' },
  { name: 'Project twelve', href: '/projects/images', img: '/images/12.jpeg' },
];

export default function Page() {
  return <WaterWheel items={items} upright />;
}