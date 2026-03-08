import { LoginForm } from './LoginForm'

export default async function LoginPage(props: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const searchParams = await props.searchParams;
    const errorMessage = searchParams?.error as string | undefined;

    return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4 relative overflow-hidden">
            <div className="absolute top-[20%] left-[-10%] w-[50%] h-[50%] bg-indigo-900/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-900/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none" />
            <div className="absolute inset-0 bg-dot-pattern opacity-10 pointer-events-none" />

            <LoginForm errorMessage={errorMessage} />
        </div>
    )
}
