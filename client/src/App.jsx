import { useMemo, useState } from "react";
import FeatureCard from "./components/FeatureCard";
import DemoFlow from "./components/DemoFlow";
import HashBlock from "./components/HashBlock";
import StatusPill from "./components/StatusPill";
import { DocumentIcon, FileIcon, HashIcon, LockIcon, ShieldIcon } from "./components/Icons";
import {
  generateAvalancheHash,
  generateDocumentHash,
  generateFileHash,
  generatePasswordHash,
  verifyLogin
} from "./lib/api";

const initialStates = {
  password: { password: "", hash: "", loading: false, error: "", note: "" },
  login: {
    storedPassword: "",
    loginPassword: "",
    storedHash: "",
    loginHash: "",
    matched: null,
    loading: false,
    error: ""
  },
  file: {
    firstFile: null,
    secondFile: null,
    firstMeta: null,
    firstHash: "",
    secondHash: "",
    result: null,
    loadingFirst: false,
    loadingSecond: false,
    error: ""
  },
  document: {
    content: "",
    verifyContent: "",
    originalHash: "",
    verifyHash: "",
    result: null,
    loadingOriginal: false,
    loadingVerify: false,
    error: ""
  },
  avalanche: {
    first: "hello",
    second: "hello1",
    firstHash: "",
    secondHash: "",
    loading: false,
    error: ""
  }
};

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return "-";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  return `${size.toFixed(size < 10 && unitIndex > 0 ? 1 : 0)} ${units[unitIndex]}`;
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-300/80">{eyebrow}</p>
      <h2 className="text-2xl font-semibold text-slate-50 md:text-3xl">{title}</h2>
      <p className="max-w-3xl text-sm leading-7 text-slate-400 md:text-base">{description}</p>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-300">{label}</span>
      <input
        {...props}
        className="w-full rounded-2xl border border-slate-700/70 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/15"
      />
    </label>
  );
}

function Textarea({ label, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-300">{label}</span>
      <textarea
        {...props}
        className="min-h-36 w-full rounded-2xl border border-slate-700/70 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/15"
      />
    </label>
  );
}

function ActionButton({ children, loading, ...props }) {
  return (
    <button
      type="button"
      {...props}
      disabled={loading || props.disabled}
      className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Processing..." : children}
    </button>
  );
}

export default function App() {
  const [activeDemo, setActiveDemo] = useState("password");
  const [state, setState] = useState(initialStates);

  const featureCards = useMemo(
    () => [
      {
        key: "password",
        title: "User Password Security",
        description: "Show how passwords are hashed before being stored in a database.",
        icon: <LockIcon />
      },
      {
        key: "login",
        title: "Login Verification",
        description: "Demonstrate how a login password is compared against a stored hash.",
        icon: <ShieldIcon />
      },
      {
        key: "file",
        title: "File Integrity Verification",
        description: "Use SHA-256 to detect whether a file has been changed.",
        icon: <FileIcon />
      },
      {
        key: "document",
        title: "Digital Document Verification",
        description: "Verify that document text remains authentic and untampered.",
        icon: <DocumentIcon />
      }
    ],
    []
  );

  const selectedCard = featureCards.find((card) => card.key === activeDemo);

  const setNested = (section, patch) => {
    setState((current) => ({
      ...current,
      [section]: {
        ...current[section],
        ...patch
      }
    }));
  };

  const handlePasswordGenerate = async () => {
    const password = state.password.password.trim();
    if (!password) return setNested("password", { error: "Please enter a password." });

    setNested("password", { loading: true, error: "" });
    try {
      const data = await generatePasswordHash(password);
      setNested("password", {
        hash: data.hash,
        note: data.storageNote,
        loading: false
      });
    } catch (error) {
      setNested("password", { error: error.message, loading: false });
    }
  };

  const handleLoginVerify = async () => {
    const { storedPassword, loginPassword } = state.login;
    if (!storedPassword.trim() || !loginPassword.trim()) {
      return setNested("login", { error: "Enter both passwords before verifying." });
    }

    setNested("login", { loading: true, error: "" });
    try {
      const data = await verifyLogin(storedPassword, loginPassword);
      setNested("login", {
        storedHash: data.storedHash,
        loginHash: data.loginHash,
        matched: data.matched,
        loading: false
      });
    } catch (error) {
      setNested("login", { error: error.message, loading: false });
    }
  };

  const handleFileHash = async (which) => {
    const file = which === "first" ? state.file.firstFile : state.file.secondFile;
    if (!file) {
      return setNested("file", { error: "Please choose a file first." });
    }

    setNested("file", which === "first" ? { loadingFirst: true, error: "" } : { loadingSecond: true, error: "" });
    try {
      const data = await generateFileHash(file);
      if (which === "first") {
        setNested("file", {
          firstMeta: data,
          firstHash: data.hash,
          loadingFirst: false
        });
      } else {
        setNested("file", {
          secondHash: data.hash,
          result: state.file.firstHash ? data.hash === state.file.firstHash : null,
          loadingSecond: false
        });
      }
    } catch (error) {
      setNested("file", {
        error: error.message,
        loadingFirst: false,
        loadingSecond: false
      });
    }
  };

  const handleDocumentHash = async (which) => {
    const content = which === "original" ? state.document.content : state.document.verifyContent;
    if (!content.trim()) {
      return setNested("document", { error: "Please enter document text." });
    }

    setNested("document", which === "original" ? { loadingOriginal: true, error: "" } : { loadingVerify: true, error: "" });
    try {
      const data = await generateDocumentHash(content);
      if (which === "original") {
        setNested("document", {
          originalHash: data.hash,
          loadingOriginal: false
        });
      } else {
        setNested("document", {
          verifyHash: data.hash,
          result: state.document.originalHash ? data.hash === state.document.originalHash : null,
          loadingVerify: false
        });
      }
    } catch (error) {
      setNested("document", {
        error: error.message,
        loadingOriginal: false,
        loadingVerify: false
      });
    }
  };

  const handleAvalanche = async () => {
    setNested("avalanche", { loading: true, error: "" });
    try {
      const [first, second] = await Promise.all([
        generateAvalancheHash(state.avalanche.first),
        generateAvalancheHash(state.avalanche.second)
      ]);
      setNested("avalanche", {
        firstHash: first.hash,
        secondHash: second.hash,
        loading: false
      });
    } catch (error) {
      setNested("avalanche", { error: error.message, loading: false });
    }
  };

  const activeSection = {
    password: (
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-5">
          <Input
            label="Password"
            value={state.password.password}
            onChange={(event) => setNested("password", { password: event.target.value })}
            placeholder="Enter a password"
            type="text"
          />
          <div className="flex flex-wrap items-center gap-3">
            <ActionButton onClick={handlePasswordGenerate} loading={state.password.loading}>
              Generate Hash
            </ActionButton>
            {state.password.error ? <StatusPill success={false}>{state.password.error}</StatusPill> : null}
          </div>
          <p className="text-sm leading-7 text-slate-400">
            {state.password.note ||
              "In real web applications, the password itself is never stored. Only the hash value is stored in the database."}
          </p>
        </div>
        <div className="space-y-4">
          <HashBlock label="Original Password" value={state.password.password} />
          <HashBlock label="Generated Hash" value={state.password.hash} highlight />
        </div>
      </div>
    ),
    login: (
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="grid gap-4">
          <Input
            label="Original Password"
            value={state.login.storedPassword}
            onChange={(event) => setNested("login", { storedPassword: event.target.value })}
            placeholder="Stored password for the demo"
            type="text"
          />
          <Input
            label="Login Password"
            value={state.login.loginPassword}
            onChange={(event) => setNested("login", { loginPassword: event.target.value })}
            placeholder="Password entered during login"
            type="text"
          />
          <div className="flex flex-wrap items-center gap-3">
            <ActionButton onClick={handleLoginVerify} loading={state.login.loading}>
              Verify Login
            </ActionButton>
            {state.login.error ? <StatusPill success={false}>{state.login.error}</StatusPill> : null}
            {state.login.matched === true ? <StatusPill success>Password Match</StatusPill> : null}
            {state.login.matched === false ? <StatusPill success={false}>Password Does Not Match</StatusPill> : null}
          </div>
          <p className="text-sm leading-7 text-slate-400">
            During login, the entered password is hashed again and compared with the stored hash.
          </p>
        </div>
        <div className="space-y-4">
          <HashBlock label="Stored Password" value={state.login.storedPassword} />
          <HashBlock label="Stored Hash" value={state.login.storedHash} highlight />
          <HashBlock label="Login Password" value={state.login.loginPassword} />
          <HashBlock label="Login Hash" value={state.login.loginHash} highlight />
        </div>
      </div>
    ),
    file: (
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800/80 bg-slate-950/60 p-5">
            <div className="space-y-4">
              <Input
                label="Upload File"
                type="file"
                onChange={(event) => setNested("file", { firstFile: event.target.files?.[0] ?? null })}
              />
              <div className="flex flex-wrap items-center gap-3">
                <ActionButton onClick={() => handleFileHash("first")} loading={state.file.loadingFirst}>
                  Generate File Hash
                </ActionButton>
                {state.file.error ? <StatusPill success={false}>{state.file.error}</StatusPill> : null}
              </div>
            </div>
            <div className="mt-5 space-y-2 text-sm text-slate-400">
              <p>File Name: {state.file.firstMeta?.fileName || state.file.firstFile?.name || "-"}</p>
              <p>File Size: {formatBytes(state.file.firstMeta?.fileSize || state.file.firstFile?.size)}</p>
              <p>SHA-256 Hash: {state.file.firstHash || "-"}</p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800/80 bg-slate-950/60 p-5">
            <div className="space-y-4">
              <Input
                label="Upload another file"
                type="file"
                onChange={(event) => setNested("file", { secondFile: event.target.files?.[0] ?? null })}
              />
              <div className="flex flex-wrap items-center gap-3">
                <ActionButton onClick={() => handleFileHash("second")} loading={state.file.loadingSecond}>
                  Verify Integrity
                </ActionButton>
                {state.file.result === true ? <StatusPill success>File Unchanged</StatusPill> : null}
                {state.file.result === false ? <StatusPill success={false}>File Modified</StatusPill> : null}
              </div>
            </div>
            <p className="mt-5 text-sm leading-7 text-slate-400">
              If even a single byte changes in a file, the generated hash becomes completely different.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <HashBlock label="Original Hash" value={state.file.firstHash} highlight />
          <HashBlock label="New Hash" value={state.file.secondHash} highlight />
        </div>
      </div>
    ),
    document: (
      <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-800/80 bg-slate-950/60 p-5">
            <div className="space-y-4">
              <Textarea
                label="Document Content Text Area"
                value={state.document.content}
                onChange={(event) => setNested("document", { content: event.target.value })}
                placeholder="Paste or type your document content here"
              />
              <div className="flex flex-wrap items-center gap-3">
                <ActionButton onClick={() => handleDocumentHash("original")} loading={state.document.loadingOriginal}>
                  Generate Document Hash
                </ActionButton>
                {state.document.error ? <StatusPill success={false}>{state.document.error}</StatusPill> : null}
              </div>
            </div>
            <div className="mt-5 space-y-2 text-sm text-slate-400">
              <p className="whitespace-pre-wrap">Document Content: {state.document.content || "-"}</p>
              <p>Document Hash: {state.document.originalHash || "-"}</p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800/80 bg-slate-950/60 p-5">
            <div className="space-y-4">
              <Textarea
                label="Second Text Area: Paste Document Again"
                value={state.document.verifyContent}
                onChange={(event) => setNested("document", { verifyContent: event.target.value })}
                placeholder="Paste the document again for verification"
              />
              <div className="flex flex-wrap items-center gap-3">
                <ActionButton onClick={() => handleDocumentHash("verify")} loading={state.document.loadingVerify}>
                  Verify Document
                </ActionButton>
                {state.document.result === true ? <StatusPill success>Authentic Document</StatusPill> : null}
                {state.document.result === false ? <StatusPill success={false}>Document Tampered</StatusPill> : null}
              </div>
            </div>
            <p className="mt-5 text-sm leading-7 text-slate-400">
              Organizations can store document hashes and later verify that the document has not been altered.
            </p>
          </div>
        </div>
        <div className="space-y-4">
          <HashBlock label="Original Hash" value={state.document.originalHash} highlight />
          <HashBlock label="New Hash" value={state.document.verifyHash} highlight />
        </div>
      </div>
    )
  }[activeDemo];

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 grid-aurora opacity-40" />
      <div className="pointer-events-none absolute left-[-10%] top-0 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl animate-float" />
      <div className="pointer-events-none absolute right-[-8%] top-40 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl animate-pulseSoft" />

      <section className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="glass-panel relative overflow-hidden rounded-[2rem] p-6 shadow-glow md:p-8">
          <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 via-transparent to-cyan-400/10" />
          <div className="relative space-y-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-sky-300/80">
                  Information Security Dashboard
                </p>
                <h1 className="text-4xl font-semibold tracking-tight text-slate-50 md:text-6xl">
                  Hashing in Web Applications
                </h1>
                <p className="max-w-2xl text-base leading-8 text-slate-400 md:text-lg">
                  An interactive MERN demonstration that shows how hashing supports password security,
                  login verification, file integrity checks, and digital document verification.
                </p>
              </div>
              <div className="rounded-3xl border border-slate-800/80 bg-slate-950/70 p-5 md:min-w-80">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-200">
                    <HashIcon />
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Current Focus</p>
                    <p className="text-lg font-semibold text-slate-50">{selectedCard.title}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {featureCards.map((card) => (
                <FeatureCard
                  key={card.key}
                  title={card.title}
                  description={card.description}
                  active={activeDemo === card.key}
                  icon={card.icon}
                  onClick={() => setActiveDemo(card.key)}
                />
              ))}
            </div>

            <div className="rounded-[2rem] border border-slate-800/70 bg-slate-950/60 p-5 md:p-6">
              <SectionTitle
                eyebrow="Interactive Demonstration"
                title={selectedCard.title}
                description={selectedCard.description}
              />
              <div className="mt-6">{activeSection}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
        <div id="how-hashing-works" className="section-anchor glass-panel rounded-[2rem] p-6 md:p-8">
          <SectionTitle
            eyebrow="Foundations"
            title="How Hashing Works"
            description="This section explains the core ideas behind hashing and gives a small avalanche effect example."
          />

          <div className="mt-8 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {[
              {
                title: "What is Hashing?",
                body: "Hashing is a process that converts input data into a fixed-length string of characters called a hash."
              },
              {
                title: "SHA-256",
                body: "SHA-256 is a widely used cryptographic hash function that creates a 64-character hexadecimal output."
              },
              {
                title: "bcrypt",
                body: "bcrypt is designed for password storage and includes salting and computational cost to slow down attacks."
              },
              {
                title: "One-Way Functions",
                body: "A one-way function is easy to compute in one direction but extremely difficult to reverse."
              },
              {
                title: "Fixed-Length Output",
                body: "No matter how short or long the input is, the hash output length remains the same for a given algorithm."
              },
              {
                title: "Avalanche Effect",
                body: "A tiny change in the input creates a completely different hash output, helping detect alterations."
              }
            ].map((item, index) => (
              <div
                key={item.title}
                style={{ animationDelay: `${index * 120}ms` }}
                className="rounded-3xl border border-slate-800/80 bg-slate-950/60 p-5 animate-float"
              >
                <h3 className="text-lg font-semibold text-slate-50">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-[2rem] border border-slate-800/80 bg-slate-950/70 p-5 md:p-6">
            <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
              <Input
                label="Input"
                value={state.avalanche.first}
                onChange={(event) => setNested("avalanche", { first: event.target.value })}
                placeholder="hello"
                type="text"
              />
              <div className="hidden justify-center lg:flex">
                <div className="rounded-full border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-300">
                  Compare
                </div>
              </div>
              <Input
                label="Input"
                value={state.avalanche.second}
                onChange={(event) => setNested("avalanche", { second: event.target.value })}
                placeholder="hello1"
                type="text"
              />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <ActionButton onClick={handleAvalanche} loading={state.avalanche.loading}>
                Generate Hashes
              </ActionButton>
              {state.avalanche.error ? <StatusPill success={false}>{state.avalanche.error}</StatusPill> : null}
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              <HashBlock label={`Generated Hash for "${state.avalanche.first}"`} value={state.avalanche.firstHash} highlight />
              <HashBlock label={`Generated Hash for "${state.avalanche.second}"`} value={state.avalanche.secondHash} highlight />
            </div>

            <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
              <p className="text-sm leading-7 text-slate-300">
                A small input change, such as going from <span className="font-semibold text-sky-200">hello</span> to{" "}
                <span className="font-semibold text-sky-200">hello1</span>, produces a completely different output.
                That difference is the avalanche effect in action.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <div className="glass-panel rounded-[2rem] p-6 md:p-8">
          <SectionTitle
            eyebrow="Reference Flows"
            title="Visual Flow Summary"
            description="These flow blocks reinforce the teaching narrative for each hashing scenario."
          />

          <div className="mt-8 grid gap-5 xl:grid-cols-2">
            <div className="rounded-3xl border border-slate-800/80 bg-slate-950/60 p-5">
              <h3 className="text-lg font-semibold text-slate-50">Password Security</h3>
              <div className="mt-4">
                <DemoFlow steps={["Password", "Hash Function", "Hash Stored in Database"]} />
              </div>
            </div>
            <div className="rounded-3xl border border-slate-800/80 bg-slate-950/60 p-5">
              <h3 className="text-lg font-semibold text-slate-50">Login Verification</h3>
              <div className="mt-4">
                <DemoFlow steps={["User Password", "Hash Function", "Compare with Stored Hash", "Access Granted / Access Denied"]} />
              </div>
            </div>
            <div className="rounded-3xl border border-slate-800/80 bg-slate-950/60 p-5">
              <h3 className="text-lg font-semibold text-slate-50">File Integrity Verification</h3>
              <div className="mt-4">
                <DemoFlow steps={["File", "SHA-256", "Hash", "Compare Hashes", "Integrity Verified"]} />
              </div>
            </div>
            <div className="rounded-3xl border border-slate-800/80 bg-slate-950/60 p-5">
              <h3 className="text-lg font-semibold text-slate-50">Document Verification</h3>
              <div className="mt-4">
                <DemoFlow steps={["Document", "Hash Function", "Stored Hash", "Future Verification"]} />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
