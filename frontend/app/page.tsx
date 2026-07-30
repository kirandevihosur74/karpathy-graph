"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Box, Flex, Grid, Text, HStack, VStack } from "@chakra-ui/react";
import { Constellation } from "@/components/Constellation";

// Dala motion grammar: fade-and-slide, staggered on load, revealed on scroll.
const rise = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.12 },
  }),
};

const reveal = {
  variants: rise,
  initial: "hidden" as const,
  whileInView: "show" as const,
  viewport: { once: true, margin: "-80px" },
};

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <Text
      fontSize="13px"
      fontWeight="600"
      color="#ffb829"
      textTransform="uppercase"
      letterSpacing="0.14em"
      mb="18px"
    >
      {children}
    </Text>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <Text
      as="h2"
      fontSize={{ base: "36px", md: "48px" }}
      fontWeight="400"
      lineHeight="1.1"
      letterSpacing="-0.035em"
      color="#ffffff"
    >
      {children}
    </Text>
  );
}

function LaunchButton({ label = "Launch App" }: { label?: string }) {
  return (
    <Link href="/app">
      <Box
        as="span"
        display="inline-block"
        bg="#8052ff"
        color="#ffffff"
        fontSize="14px"
        fontWeight="600"
        textTransform="uppercase"
        letterSpacing="0.025em"
        px="28px"
        py="15px"
        borderRadius="24px"
        transition="background 0.15s ease-out, transform 0.15s ease-out"
        _hover={{ bg: "#8f66ff", transform: "translateY(-1px)" }}
      >
        {label}
      </Box>
    </Link>
  );
}

function Wrap({ children, ...rest }: React.ComponentProps<typeof Box>) {
  return (
    <Box maxW="1280px" mx="auto" px={{ base: "24px", md: "60px" }} {...rest}>
      {children}
    </Box>
  );
}

const BEFORE = [
  "Hours of footage nobody has time to watch",
  "Answers scattered across years of separate talks",
  "Search finds keywords, never a change of mind",
  "Quotes travel without their context or their date",
];

const AFTER = [
  "Every claim extracted, dated, and linked to its exact clip",
  "One question reaches every talk at once",
  "Contradictions surface themselves as graph edges",
  "Every answer plays the receipt",
];

const ARCHITECTURE = [
  {
    stage: "Video Ingestion",
    tool: "TwelveLabs",
    color: "#0ea5e9",
    body: "Marengo indexes every clip for multimodal search while Pegasus reads it like a viewer: what is shown, what is said, and what is written on screen, all time-coded.",
  },
  {
    stage: "AI Extraction",
    tool: "OpenAI",
    color: "#ffb829",
    body: "Structured outputs turn each segment into typed data: claims with stance and date, concepts, analogies, and the evolution links between ideas. A judge model then compares positions across talks.",
  },
  {
    stage: "Knowledge Graph",
    tool: "Neo4j + Strands",
    color: "#8052ff",
    body: "Neo4j merges the same idea across videos into one node and stores CONTRADICTS edges where his stance drifted. A Strands agent sits on top, turning questions into Cypher and answers into clips.",
  },
];

const PIPELINE_STEPS = [
  { n: "01", title: "Ingest", body: "Each talk is uploaded and indexed; audio, visuals, and on-screen text become machine-readable." },
  { n: "02", title: "Segment", body: "The video is cut into time-coded moments, each with a summary, transcript, and embedding." },
  { n: "03", title: "Extract", body: "Every opinion and prediction becomes a dated Claim node, alongside concepts and analogies." },
  { n: "04", title: "Merge", body: "The same idea in two talks collapses into one node, so the graph grows richer, not more duplicated." },
  { n: "05", title: "Judge", body: "The system compares what he said about each concept over the years and writes CONTRADICTS edges where the stance shifted. Nothing is hand-picked." },
  { n: "06", title: "Answer", body: "Ask anything. The agent queries the graph and replies with the claim, the date, and the exact clip." },
];

const USE_CASES = [
  {
    title: "Research archives",
    body: "Every talk a lab or a field has ever published becomes one queryable brain instead of a playlist.",
  },
  {
    title: "Journalism",
    body: "Track how a public figure's positions drifted over the years, with the footage to prove it.",
  },
  {
    title: "Compliance and media monitoring",
    body: "Know exactly what was said, when, and where it conflicts with what was said before.",
  },
  {
    title: "Lectures and training",
    body: "Course archives that answer questions with the exact minute of the exact lecture.",
  },
];

export default function Landing() {
  return (
    <Box bg="#000000" minH="100vh" color="#ffffff">
      {/* Nav */}
      <Wrap py="24px">
        <Flex justify="space-between" align="center">
          <HStack gap="8px">
            <Text color="#8052ff" fontSize="14px">▲</Text>
            <Text fontSize="15px" fontWeight="600" letterSpacing="-0.01em">
              Karpathy Context Graph
            </Text>
          </HStack>
        </Flex>
      </Wrap>

      {/* 1. Hero: title, tagline, launch button */}
      <Wrap pt={{ base: "36px", md: "60px" }} pb={{ base: "60px", md: "96px" }}>
        <Flex gap="36px" direction={{ base: "column", md: "row" }} align="center">
          <Box flex="1 1 55%">
            <motion.div variants={rise} initial="hidden" animate="show">
              <Eyebrow>100 hours of Andrej Karpathy talks</Eyebrow>
            </motion.div>
            <motion.h1
              variants={rise}
              custom={1}
              initial="hidden"
              animate="show"
              style={{
                fontSize: "clamp(44px, 7vw, 88px)",
                fontWeight: 400,
                lineHeight: 1.05,
                letterSpacing: "-0.04em",
                margin: 0,
              }}
            >
              He disagrees with himself.
              <br />
              The graph has receipts.
            </motion.h1>
            <motion.div variants={rise} custom={2} initial="hidden" animate="show">
              <Text
                fontSize="18px"
                fontWeight="300"
                color="#bdbdbd"
                maxW="480px"
                mt="24px"
                lineHeight="1.5"
              >
                Years of Andrej Karpathy&apos;s talks, read frame by frame and connected
                into one knowledge graph. Every claim is dated, and every answer is
                backed by the exact clip where he said it.
              </Text>
            </motion.div>
            <motion.div variants={rise} custom={3} initial="hidden" animate="show">
              <Box mt="36px">
                <LaunchButton label="Launch App" />
              </Box>
            </motion.div>
          </Box>
          <Box flex="1 1 45%" h={{ base: "280px", md: "460px" }} w="100%">
            <Constellation />
          </Box>
        </Flex>
      </Wrap>

      {/* 2. The problem, with before / after */}
      <Wrap py={{ base: "60px", md: "96px" }}>
        <Flex gap={{ base: "36px", md: "96px" }} direction={{ base: "column", md: "row" }} align="flex-start">
          <motion.div {...reveal} style={{ flex: "1 1 42%" }}>
            <Eyebrow>The Problem</Eyebrow>
            <SectionTitle>Video is where ideas go to hide.</SectionTitle>
            <Text fontSize="18px" fontWeight="300" color="#bdbdbd" lineHeight="1.6" mt="24px" maxW="440px">
              Karpathy has given a hundred hours of talks. Nobody has watched them
              all, and the interesting questions never live in one video. How did
              his thinking on agents change? Where does 2025-him push back on 2023-him?
            </Text>
          </motion.div>
          <motion.div {...reveal} custom={1} style={{ flex: "1 1 58%" }}>
            <Grid templateColumns={{ base: "1fr", sm: "1fr 1fr" }} gap="36px">
              <Box>
                <Text fontSize="13px" fontWeight="600" color="#9a9a9a" textTransform="uppercase" letterSpacing="0.14em" mb="18px">
                  Before
                </Text>
                <VStack align="stretch" gap="14px">
                  {BEFORE.map((item) => (
                    <HStack key={item} align="flex-start" gap="10px">
                      <Text color="#9a9a9a" fontSize="12px" mt="4px">▽</Text>
                      <Text fontSize="15px" fontWeight="300" color="#9a9a9a" lineHeight="1.5">{item}</Text>
                    </HStack>
                  ))}
                </VStack>
              </Box>
              <Box>
                <Text fontSize="13px" fontWeight="600" color="#ffb829" textTransform="uppercase" letterSpacing="0.14em" mb="18px">
                  After
                </Text>
                <VStack align="stretch" gap="14px">
                  {AFTER.map((item) => (
                    <HStack key={item} align="flex-start" gap="10px">
                      <Text color="#8052ff" fontSize="12px" mt="4px">▲</Text>
                      <Text fontSize="15px" fontWeight="300" color="#ffffff" lineHeight="1.5">{item}</Text>
                    </HStack>
                  ))}
                </VStack>
              </Box>
            </Grid>
          </motion.div>
        </Flex>
      </Wrap>

      {/* 3. System architecture + sponsors */}
      <Wrap py={{ base: "60px", md: "96px" }}>
        <motion.div {...reveal}>
          <Eyebrow>System Architecture</Eyebrow>
          <SectionTitle>Three systems, one memory.</SectionTitle>
        </motion.div>
        <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap={{ base: "36px", md: "60px" }} mt="60px">
          {ARCHITECTURE.map((a, i) => (
            <motion.div key={a.stage} {...reveal} custom={i}>
              <HStack gap="10px" mb="12px">
                <Box w="10px" h="10px" borderRadius="full" bg={a.color} />
                <Text fontSize="13px" fontWeight="600" color="#9a9a9a" textTransform="uppercase" letterSpacing="0.14em">
                  {a.stage}
                </Text>
              </HStack>
              <Text fontSize="24px" fontWeight="400" letterSpacing="-0.02em" mb="12px">
                {a.tool}
              </Text>
              <Text fontSize="15px" fontWeight="300" color="#9a9a9a" lineHeight="1.6">
                {a.body}
              </Text>
            </motion.div>
          ))}
        </Grid>
        <motion.div {...reveal} custom={3}>
          <Text mt="60px" fontSize="13px" color="#9a9a9a" textTransform="uppercase" letterSpacing="0.14em">
            Built with sponsor tools · TwelveLabs · OpenAI · Neo4j · Strands Agents
          </Text>
        </motion.div>
      </Wrap>

      {/* 4. How it works: the analysis pipeline */}
      <Wrap py={{ base: "60px", md: "96px" }}>
        <Flex gap={{ base: "36px", md: "96px" }} direction={{ base: "column", md: "row" }} align="flex-start">
          <motion.div {...reveal} style={{ flex: "1 1 40%" }}>
            <Eyebrow>How It Works</Eyebrow>
            <SectionTitle>From raw footage to receipts.</SectionTitle>
          </motion.div>
          <Box flex="1 1 60%">
            <VStack align="stretch" gap="30px">
              {PIPELINE_STEPS.map((s, i) => (
                <motion.div key={s.n} {...reveal} custom={i * 0.5}>
                  <HStack align="flex-start" gap="18px">
                    <Text fontSize="14px" fontWeight="600" color="#ffb829" mt="4px" flexShrink={0}>
                      {s.n}
                    </Text>
                    <Box>
                      <Text fontSize="20px" fontWeight="400" letterSpacing="-0.01em">{s.title}</Text>
                      <Text fontSize="15px" fontWeight="300" color="#9a9a9a" lineHeight="1.6">{s.body}</Text>
                    </Box>
                  </HStack>
                </motion.div>
              ))}
            </VStack>
          </Box>
        </Flex>
      </Wrap>

      {/* 5. Real-world use cases */}
      <Wrap py={{ base: "60px", md: "96px" }}>
        <motion.div {...reveal}>
          <Eyebrow>Beyond Karpathy</Eyebrow>
          <SectionTitle>Any video library could work this way.</SectionTitle>
        </motion.div>
        <Grid templateColumns={{ base: "1fr", sm: "1fr 1fr" }} gap={{ base: "36px", md: "60px" }} mt="60px">
          {USE_CASES.map((u, i) => (
            <motion.div key={u.title} {...reveal} custom={i}>
              <Text fontSize="24px" fontWeight="400" letterSpacing="-0.02em" mb="10px">
                {u.title}
              </Text>
              <Text fontSize="15px" fontWeight="300" color="#9a9a9a" lineHeight="1.6" maxW="440px">
                {u.body}
              </Text>
            </motion.div>
          ))}
        </Grid>
      </Wrap>

      {/* 6. Closing CTA (unchanged) */}
      <Flex
        as="section"
        direction="column"
        align="center"
        textAlign="center"
        maxW="1280px"
        mx="auto"
        px="24px"
        py={{ base: "96px", md: "120px" }}
        gap="36px"
      >
        <motion.div variants={rise} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <Text
            as="h2"
            fontSize={{ base: "42px", md: "78px" }}
            fontWeight="400"
            lineHeight="1.1"
            letterSpacing="-0.04em"
          >
            Ask him anything.
            <br />
            <Box as="span" color="#9a9a9a">Across time.</Box>
          </Text>
        </motion.div>
        <motion.div variants={rise} custom={1} initial="hidden" whileInView="show" viewport={{ once: true }}>
          <LaunchButton label="Launch App" />
        </motion.div>
        <Text fontSize="13px" color="#9a9a9a" mt="24px">
          TwelveLabs · OpenAI · Neo4j · Strands
        </Text>
      </Flex>
    </Box>
  );
}
