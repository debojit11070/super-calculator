import Head from "next/head";
import Calculator from "../components/Calculator";

export default function Home() {
  return (
    <>
      <Head>
        <title>Super Calculator</title>
        <meta
          name="description"
          content="A beautiful full-featured scientific calculator with history and memory"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🧮</text></svg>" />
      </Head>
      <main>
        <Calculator />
      </main>
    </>
  );
}
