import { PersonaRings } from '@/components/persona-rings';
import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/_public/')({
    component: LandingPage,
})

function LandingPage() {
    return (
        <div className="min-h-screen w-full bg-[#FAFAFA] font-[Inter,ui-sans-serif,system-ui]">
            <header className="flex items-center justify-between px-6 py-5 sm:px-10">
                <span className="font-mono text-[13px] tracking-[0.22em] text-[#6E5BFF]">
                    PERSONA&nbsp;AI
                </span>
                <div className="flex items-center gap-3">
                    <Link
                        to="/login"
                        className="text-[13.5px] font-medium text-[#3A3745] hover:text-[#6E5BFF]"
                    >
                        Log in
                    </Link>
                    <Link
                        to="/signup"
                        className="rounded-md bg-[#6E5BFF] px-3.5 py-1.5 text-[13.5px] font-medium text-white hover:bg-[#5D4CE0]"
                    >
                        Sign up
                    </Link>
                </div>
            </header>

            <main className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-24 pt-10 text-center sm:pt-16">
                <PersonaRings />

                <h1
                    className="mt-6 max-w-2xl text-[32px] leading-[1.2] text-[#14101F] sm:text-[42px]"
                    style={{ fontFamily: 'Fraunces, ui-serif, Georgia, serif' }}
                >
                    One account, every persona you run.
                </h1>

                <p className="mt-4 max-w-lg text-[15.5px] leading-relaxed text-[#6B6875]">
                    Create custom AI personas with their own personality and system
                    prompt, chat with them across as many threads as you like, and
                    switch between them whenever you want.
                </p>

                <div className="mt-8 flex items-center gap-3">
                    <Link
                        to="/signup"
                        className="rounded-md bg-[#6E5BFF] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#5D4CE0]"
                    >
                        Get started
                    </Link>
                    <Link
                        to="/login"
                        className="rounded-md border border-[#E7E6EA] bg-white px-5 py-2.5 text-[14px] font-medium text-[#3A3745] hover:border-[#6E5BFF]"
                    >
                        Log in
                    </Link>
                </div>

                <div className="mt-16 grid w-full max-w-3xl grid-cols-1 gap-4 text-left sm:grid-cols-3">
                    <FeatureCard
                        title="Custom personas"
                        description="Give each persona a name and a system prompt that defines how it behaves."
                    />
                    <FeatureCard
                        title="Multiple threads"
                        description="Start as many separate conversations as you want with any persona."
                    />
                    <FeatureCard
                        title="Switch anytime"
                        description="Jump between personas and threads without losing context."
                    />
                </div>
            </main>
        </div>
    )
}

function FeatureCard({ title, description }: { title: string; description: string }) {
    return (
        <div className="rounded-lg border border-[#E7E6EA] bg-white p-4">
            <p className="text-[13.5px] font-medium text-[#3A3745]">{title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#9C99A8]">{description}</p>
        </div>
    )
}