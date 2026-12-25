import { Journey } from "@/components/Journey";
import { cover, display } from "./fonts";

export default function Home() {
  return <Journey fonts={{ display: display.style.fontFamily, cover: cover.style.fontFamily }} />;
}
