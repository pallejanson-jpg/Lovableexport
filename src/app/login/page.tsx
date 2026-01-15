'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { signInAnonymously, GithubAuthProvider, signInWithPopup } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { LogIn } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';

export default function LoginPage() {
    const auth = useAuth();
    const { user, isUserLoading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!isUserLoading && user) {
            router.push('/');
        }
    }, [user, isUserLoading, router]);

    const handleAnonymousSignIn = async () => {
        try {
            await signInAnonymously(auth);
            // onAuthStateChanged will handle the redirect
        } catch (error) {
            console.error("Anonymous Sign-In Error:", error);
            // Optionally show a toast message to the user
        }
    };
    
    const handleGitHubSignIn = async () => {
        const provider = new GithubAuthProvider();
        try {
            await signInWithPopup(auth, provider);
             // onAuthStateChanged will handle the redirect
        } catch (error) {
            console.error("GitHub Sign-In Error:", error);
        }
    };


    if (isUserLoading || (!isUserLoading && user)) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-black text-white">
                <Loader2 className="animate-spin text-blue-500" size={32} />
            </div>
        );
    }

    return (
        <div className="h-screen w-screen flex items-center justify-center bg-zinc-950 p-4 relative">
             <div 
                className="absolute inset-0 bg-cover bg-center" 
                style={{ 
                    backgroundImage: 'url(https://images.unsplash.com/photo-1554435493-93422e8220c8?q=80&w=1920&auto=format&fit=crop)',
                    filter: 'brightness(0.4)'
                }} 
            />
            <div className="relative z-10 w-full max-w-sm text-center">
                <div className="bg-black/30 backdrop-blur-md border border-white/10 rounded-2xl p-8">
                     <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-white uppercase italic">
                        My SWG
                    </h1>
                     <p className="text-zinc-300 mt-2 mb-8">
                        Logga in för att komma åt din digitala fastighetsryggrad.
                    </p>
                    <div className="space-y-3">
                        <Button
                            variant="default"
                            className="w-full bg-white hover:bg-zinc-200 text-black font-bold"
                            onClick={handleGitHubSignIn}
                            disabled={isUserLoading}
                        >
                            {isUserLoading ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <>
                                    <FaGithub className="mr-2" size={20}/>
                                    Logga in med GitHub
                                </>
                            )}
                        </Button>
                        <Button
                            variant="default"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                            onClick={handleAnonymousSignIn}
                            disabled={isUserLoading}
                        >
                            {isUserLoading ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <>
                                    <LogIn className="mr-2" size={20}/>
                                    Logga in anonymt
                                </>
                            )}
                        </Button>
                    </div>
                </div>
                 <p className="text-xs text-zinc-500 mt-6">
                    Genom att logga in godkänner du våra användarvillkor och integritetspolicy.
                </p>
            </div>
        </div>
    );
}
