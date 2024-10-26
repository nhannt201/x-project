import { useState, useEffect, useCallback } from 'react';

interface WindowSize {
    width: number | undefined;
    height: number | undefined;
}

const useWindowSize = (): WindowSize => {
    const isClient = typeof window === 'object';

    const getSize = useCallback(() => ({
        width: isClient ? window.innerWidth : undefined,
        height: isClient ? window.innerHeight : undefined,
    }), [isClient]);

    const [windowSize, setWindowSize] = useState<WindowSize>(getSize);

    useEffect(() => {
        if (!isClient) return;

        const handleResize = () => {
            setWindowSize(getSize());
        };

        window.addEventListener('resize', handleResize);

        // Gọi ngay lần đầu để cập nhật kích thước ban đầu
        handleResize();

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [isClient, getSize]);

    return windowSize;
};

export default useWindowSize;
