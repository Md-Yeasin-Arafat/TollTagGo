
'use client';

import { useAuth } from '@/hooks/useAuth';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import Link from 'next/link';
import { Button } from './ui/button';
import { LogIn, LogOut, User } from 'lucide-react';

export function AuthButton() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Button variant="outline" size="sm" disabled>Loading...</Button>;
  }

  if (user) {
    return (
      <div className="flex items-center gap-4">
        <span className="text-sm text-foreground/80 flex items-center gap-2">
            <User size={16} />
            {user.email}
        </span>
        <Button variant="outline" size="sm" onClick={() => signOut(auth)}>
          <LogOut className="mr-2" />
          Logout
        </Button>
      </div>
    );
  }

  return (
    <Button asChild variant="outline" size="sm">
      <Link href="/login">
        <LogIn className="mr-2" />
        Login
      </Link>
    </Button>
  );
}
