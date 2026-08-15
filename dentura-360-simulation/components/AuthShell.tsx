import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";
import { ArrowLeft } from "lucide-react";

type Props = {
  title: string;            // e.g., "Log In" or "Create Account"
  children?: React.ReactNode; // form will go here later
};

export default function AuthShell({ title, children }: Props) {
  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      {/* Background image */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/dentura_hero.png"          // put your blurred lab image here
          alt=""
          fill
          priority
          className="object-cover"
        />
        <div className="absolute blur-lg inset-0 bg-gradient-to-b from-sky-200/40 via-sky-200/20 to-white" />
      </div>
      <Card className="w-[400px] shadow-lg">
        <CardHeader className="text-center">
          <div className="mb-5 flex items-center justify-center gap-2 bg-white">
            <Image src="/dentura-logo-with-name.png" alt="logo" width={140} height={140} />
          </div>
        <Separator/>
          <CardTitle>
            <h1 className="mb-2 text-xl font-semibold">{title}</h1>
          </CardTitle>
        </CardHeader>
        <CardContent className="bg-white">
          <div className="mt-4">
            {children ?? (
              <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                Form content will be inserted here.
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter>
        <div className="mt-4 text-center">
            <Link href="/" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back to home
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
