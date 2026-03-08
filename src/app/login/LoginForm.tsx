'use client'

import { useActionState } from 'react'
import { login, signup } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function LoginForm({ errorMessage }: { errorMessage?: string }) {
    return (
        <form className="glass-panel w-full max-w-md p-8 md:p-10 rounded-3xl relative z-10 flex flex-col items-center border border-white/5">
            <div className="flex flex-col items-center justify-center text-center space-y-3 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 p-[1px] mb-2">
                    <div className="w-full h-full bg-black/50 rounded-[15px] flex items-center justify-center backdrop-blur-md">
                        <span className="font-bold text-transparent bg-clip-text bg-gradient-to-br from-white to-white/70 text-2xl">C</span>
                    </div>
                </div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Welcome back</h1>
                <p className="text-sm text-neutral-400">Enter your email to sign in to your account</p>
            </div>

            {errorMessage && (
                <div className="w-full p-3 mb-6 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm text-center">
                    {errorMessage}
                </div>
            )}

            <div className="w-full space-y-5">
                <div className="space-y-2">
                    <Label htmlFor="email" className="text-neutral-300">Email</Label>
                    <Input id="email" name="email" type="email" required className="bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-indigo-500 h-12" placeholder="you@example.com" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password" className="text-neutral-300">Password</Label>
                    <Input id="password" name="password" type="password" required className="bg-white/5 border-white/10 text-white rounded-xl focus-visible:ring-indigo-500 h-12" placeholder="••••••••" />
                </div>
            </div>

            <div className="flex w-full gap-3 pt-8 pb-2">
                <Button formAction={login} className="flex-1 rounded-xl h-12 bg-white text-black hover:bg-neutral-200 font-medium">
                    Log in
                </Button>
                <Button formAction={signup} formNoValidate className="flex-1 rounded-xl h-12 border border-white/10 bg-white/5 text-white hover:bg-white/10 font-medium transition-colors">
                    Sign up
                </Button>
            </div>
        </form>
    )
}
