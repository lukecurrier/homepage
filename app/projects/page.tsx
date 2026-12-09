import WaterWheel, { type WheelItem } from '@/app/components/WaterWheel';


// Put 4:5 portrait images in /public/work/ (or use remote URLs, see note below).
const items: WheelItem[] = [
  { name: 'Project one', href: '/work/one', img: '/images/1.jpeg' },
  { name: 'Project two', href: '/work/two', img: '/images/2.jpeg' },
  { name: 'Project three', href: '/work/three', img: '/images/3.jpeg' },
  { name: 'Project four', href: '/work/four', img: '/images/4.jpeg' },
  { name: 'Project five', href: '/work/five', img: '/images/5.jpeg' },
  { name: 'Project six', href: '/work/six', img: '/images/6.jpeg' },
  { name: 'Project seven', href: '/work/seven', img: '/images/1.jpeg' },
  { name: 'Project eight', href: '/work/eight', img: '/images/2.jpeg' },
  { name: 'Project nine', href: '/work/nine', img: '/images/3.jpeg' },
  { name: 'Project ten', href: '/work/ten', img: '/images/4.jpeg' },
  { name: 'Project eleven', href: '/work/eleven', img: '/images/5.jpeg' },
  { name: 'Project twelve', href: '/work/twelve', img: '/images/6.jpeg' },
];

export default function Page() {
  return <WaterWheel items={items} upright />;
}