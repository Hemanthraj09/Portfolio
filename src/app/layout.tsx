import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SwarmRebuild from "@/components/SwarmRebuild";
import ResumeModal from "@/components/ResumeModal";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Hemanth | Portfolio",
  description: "Aspiring Software Developer - Building scalable backend systems, mobile apps, and intelligent software",
};

const swarmPrebootScript = `(function(){try{var p=location.pathname;if(p==='/'||p==='/index.html'){if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){return;}var nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];var nt=nav?nav.type:'navigate';if(nt==='back_forward'){return;}if('scrollRestoration'in history){history.scrollRestoration='manual';}if(nt==='reload'&&location.hash){history.replaceState(null,'',location.pathname+location.search);}if(!location.hash){window.scrollTo({top:0,left:0,behavior:'instant'});}var r=document.documentElement;r.dataset.swarmBoot='home';r.classList.add('swarm-preboot');setTimeout(function(){if(!r.classList.contains('swarm-active')){r.dataset.swarmBoot='timed-out';r.classList.remove('swarm-preboot');if('scrollRestoration'in history){history.scrollRestoration='auto';}}},1800);}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: swarmPrebootScript }} />
      </head>
      <body className={`${poppins.variable} font-sans antialiased bg-background text-foreground`}>
        <Navbar />
        {children}
        <ResumeModal />
        <SwarmRebuild />
      </body>
    </html>
  );
}
