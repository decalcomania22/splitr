import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Image } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return <div className="flex flex-col pt-16">
    <section className="mt-20 pb-12 space-y-10 md:space-y-20 px-5">
      <div className="container mx-auto px-4 md:px-6 text-center space-y-6">
        <Badge variant="outline" className="bg-purple-100 text-black-700">Split your expenses efficiently</Badge>


        <h1 className=" gradient-title mx-auto max-w-4xl text-4xl font-bold md:text-7xl">
          The smartest way to split expenses with friends
        </h1>
        <p className="mx-auto max-w-[700px] text-gray-500 md:text-xl/relaxed">
          Track shared expenses, split bills, and settle up quickly!
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
          asChild
          variant="outline"
          size={"lg"}
          className="bg-purple-700 hover:bg-purple-700 text-white">
            <Link href="/dashboard">
            Get Started
            <ArrowRight className="ml-2 h-4 w-4"/>
            </Link>
          </Button>

          <Button
          asChild
          variant="outline"
          size={"lg"}
          className="border-purple-700 hover:bg-purple-700 hover:bg-purple-50">
            <Link href="/see-how-it-works">
            See How it Works 
            <ArrowRight className="ml-2 h-4 w-4"/>
            </Link>
          </Button>
        </div>
      </div>

      <div className="container mx-auto max-w-5xl overflow-hidden rounded-xl shadow-xl">
        <div className="gradient p-1 aspect-[16/9]">
          <Image
          src="/hero.png"
          width={1280}
          height={720}
          alt="Banner"
          className="rounded-lg mx-auto"
          priority
          />
        </div>
      </div>
    </section>
  </div>
}
