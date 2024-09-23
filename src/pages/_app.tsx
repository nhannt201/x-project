// src/pages/_app.tsx
import type { AppProps } from 'next/app'
import '../styles/globals.css'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

function MyApp({ Component, pageProps }: AppProps) {
    return <Component {...pageProps} />
}

export default MyApp
