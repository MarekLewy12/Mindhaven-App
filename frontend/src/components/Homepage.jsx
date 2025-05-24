import React from "react";
import { motion } from "framer-motion";

/**
 * HomepageSkeleton.jsx
 * Pierwszy krok refaktoryzacji – responsywny HeroSection + ogólny układ strony.
 * Tailwind 3 + Framer Motion.
 * Docelowo każdy <section> zostanie zastąpiony dedykowanym komponentem.
 */

export default function Homepage() {
  return (
    <main className="min-h-screen flex flex-col bg-gradient-to-b from-indigo-200 via-purple-200 to-indigo-100">
      {/* HERO */}
      <section className="container mx-auto flex flex-col items-center justify-center gap-6 pt-24 pb-32 text-center px-4 lg:flex-row lg:text-left lg:gap-12">
        <div className="flex-1">
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight text-indigo-950 dark:text-white"
          >
            Twoja odporność <span className="text-purple-600">to przygoda</span>
          </motion.h1>
          <p className="mt-4 max-w-md mx-auto lg:mx-0 text-indigo-800 dark:text-indigo-200">
            Krótkie mikro‑wyzwania, nagrody i narracja – wszystko, by wspierać
            Twoją siłę psychiczną.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="mt-8 inline-flex items-center justify-center px-6 py-3 rounded-2xl bg-purple-600 text-white text-lg font-semibold shadow-lg shadow-purple-300/30 focus:outline-none focus:ring-2 focus:ring-purple-400"
          >
            Rozpocznij wyzwanie
          </motion.button>
        </div>

        {/* Ilustracja w hero */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="flex-1 max-w-md w-full"
        >
          <img
            src="/assets/hero_mountain.svg"
            alt="Ilustracja gór symbolizujących rozwój odporności"
            className="w-full h-auto select-none"
          />
        </motion.div>
      </section>

      {/* QUEST CARD placeholder */}
      <section className="container mx-auto px-4 pb-24">
        <div className="bg-white/60 backdrop-blur-md rounded-2xl p-6 shadow-md shadow-indigo-300/30 dark:bg-indigo-950/60 dark:shadow-indigo-900/40">
          {/* TODO: Zamienić na <QuestCard /> */}
          <p className="text-indigo-900 dark:text-indigo-200 font-medium">
            Dzisiejsze zadanie –{" "}
            <span className="font-semibold">Pierwszy krok</span>
          </p>
        </div>
      </section>

      {/* CTA bottom */}
      <section className="mt-auto bg-white/50 dark:bg-indigo-950/70 backdrop-blur-lg">
        <div className="container mx-auto flex flex-col items-center gap-6 py-12 px-4 md:flex-row md:justify-between">
          <h2 className="text-2xl font-bold text-indigo-900 dark:text-indigo-100">
            Gotowy na 7‑dniową misję?
          </h2>
          <button className="inline-flex items-center justify-center px-6 py-3 rounded-2xl bg-purple-600 text-white text-lg font-semibold shadow-lg shadow-purple-300/30 focus:outline-none focus:ring-2 focus:ring-purple-400">
            Zacznij teraz
          </button>
        </div>
      </section>
    </main>
  );
}
