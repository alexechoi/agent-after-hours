import type { Metadata } from 'next';
import './globals.css';
import './tour.css';
import './mobile.css';
export const metadata:Metadata={title:'London After Hours',description:'A Christmas night out for your AI agents.',icons:{icon:'/icon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"/></head><body>{children}</body></html>;}
