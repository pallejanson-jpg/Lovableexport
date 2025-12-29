'use client';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';

export default function LoginPage() {
    const auth = useAuth();
    const { user, isUserLoading } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (!isUserLoading && user) {
            router.push('/');
        }
    }, [user, isUserLoading, router]);

    const handleGoogleSignIn = async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
            // onAuthStateChanged will handle the redirect
        } catch (error) {
            console.error("Google Sign-In Error:", error);
            // Optionally show a toast message to the user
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
        <div className="h-screen w-screen flex items-center justify-center bg-zinc-950 p-4">
            <div className="w-full max-w-sm text-center">
                <div className="bg-black/20 backdrop-blur-md border border-white/10 rounded-2xl p-8">
                     <h1 className="text-2xl md:text-3xl font-black tracking-tighter text-white uppercase italic">
                        My SWG
                    </h1>
                     <p className="text-zinc-400 mt-2 mb-8">
                        Logga in för att komma åt din digitala fastighetsryggrad.
                    </p>
                    <Button
                        variant="google"
                        className="w-full"
                        onClick={handleGoogleSignIn}
                        disabled={isUserLoading}
                    >
                        {isUserLoading ? (
                            <Loader2 className="animate-spin" />
                        ) : (
                            <>
                                <FcGoogle className="mr-2" size={20}/>
                                Logga in med Google
                            </>
                        )}
                    </Button>
                </div>
                 <p className="text-xs text-zinc-600 mt-6">
                    Genom att logga in godkänner du våra användarvillkor och integritetspolicy.
                </p>
            </div>
        </div>
    );
}
