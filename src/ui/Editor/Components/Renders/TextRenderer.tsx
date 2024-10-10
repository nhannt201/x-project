// src/components/renderers/TextRenderer.tsx

import React from 'react';
import { ComponentType } from "@/types/layout";

type TextRendererProps = {
    component: ComponentType;
};

const TextRenderer: React.FC<TextRendererProps> = ({ component }) => {
    const { content, textType, textColor, backgroundColor, textStyles, fontSize, headingLevel } = component;

    // Kiểu chữ dùng chung cho cả Heading và Paragraph
    const style: React.CSSProperties = {
        color: textColor || '#000000',
        backgroundColor: backgroundColor || 'transparent',
        fontWeight: textStyles?.includes('bold') ? 'bold' : 'normal',
        fontStyle: textStyles?.includes('italic') ? 'italic' : 'normal',
        textDecorationLine: [
            textStyles?.includes('underline') ? 'underline' : '',
            textStyles?.includes('line-through') ? 'line-through' : '',
        ]
            .filter(Boolean)
            .join(' ') || 'none',
    };

    if (textType === 'heading') {
        // Áp dụng headingClasses nếu cần
        const headingClasses: { [key: string]: string } = {
            h1: 'text-4xl font-bold',
            h2: 'text-3xl font-bold',
            h3: 'text-2xl font-bold',
            h4: 'text-xl font-semibold',
            h5: 'text-lg font-semibold',
            h6: 'text-base font-medium',
        };

        const HeadingTag = (headingLevel || 'h1') as keyof JSX.IntrinsicElements;

        // Lấy className từ headingClasses
        let className = headingClasses[headingLevel || 'h1'] || '';

        // Điều chỉnh độ đậm nếu cần
        if (textStyles && !textStyles.includes('bold')) {
            style.fontWeight = 'normal';
            className = className.replace(/\bfont-bold\b/g, '').replace(/\bfont-semibold\b/g, '').replace(/\bfont-medium\b/g, '');
        }

        // Thêm các lớp khác
        if (textStyles?.includes('italic')) className += ' italic';
        if (textStyles?.includes('underline')) className += ' underline';
        if (textStyles?.includes('line-through')) className += ' line-through';

        // Làm sạch className
        className = className.trim().replace(/\s+/g, ' ');

        return (
            <HeadingTag style={style} className={className}>
                {content}
            </HeadingTag>
        );
    } else {
        // Nếu là Paragraph
        if (fontSize) {
            style.fontSize = `${fontSize}px`;
        }

        return (
            <p style={style}>
                {content}
            </p>
        );
    }
};

export default TextRenderer;
