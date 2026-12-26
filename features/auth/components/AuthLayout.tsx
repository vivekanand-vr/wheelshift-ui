"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import CarImage from "@/assets/images/LOGIN_SCREEN.jpg";
import { Brand } from "@/components/layout/Brand";

/** The pages without a session: a picture with the form beside it */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-card flex min-h-dvh">
      <div className="relative hidden flex-1 overflow-hidden lg:block">
        <Image src={CarImage} alt="" fill className="object-cover" priority />
        {/* Keeps the text readable, whatever is in the picture */}
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-black/30" />
        <div className="relative flex h-full flex-col justify-between p-10 text-white xl:p-14">
          <Brand />
          <motion.div
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="max-w-xl"
          >
            <p className="text-4xl leading-tight font-semibold tracking-tight xl:text-5xl">
              Where luxury meets performance.
            </p>
            <p className="mt-4 text-lg text-white/85">
              Manage inventory, sales and appointments of your dealership in one
              place.
            </p>
          </motion.div>
        </div>
      </div>

      <main className="flex w-full items-center justify-center px-6 py-10 sm:px-10 lg:w-[30rem] xl:w-[36rem]">
        <div className="w-full max-w-sm">
          <Brand className="mb-10 lg:hidden" />
          {children}
        </div>
      </main>
    </div>
  );
}
