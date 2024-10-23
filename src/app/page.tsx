import React from 'react';
import { Metadata } from 'next';
import LandingPageUI from '@/ui/LandingPage/LandingUI';


export const metadata: Metadata = {
    title: "UYU | Nền tảng thiết kế website",
    description: "UYU Design Website",
};


export default function LandingPage() {
    return <LandingPageUI />
}