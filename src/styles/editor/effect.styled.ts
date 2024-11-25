// effect.styled.ts
import styled, { keyframes, css } from "styled-components";

/* -------------------- Keyframes -------------------- */

// Hiệu ứng di chuyển sang trái liên tục
export const moveLeft = keyframes`
  0% { transform: translateX(0); }
  50% { transform: translateX(-20px); }
  100% { transform: translateX(0); }
`;

// Hiệu ứng di chuyển sang phải liên tục
export const moveRight = keyframes`
  0% { transform: translateX(0); }
  50% { transform: translateX(20px); }
  100% { transform: translateX(0); }
`;

// Appear Effects
export const zoomIn = keyframes`
    from {
        transform: scale(0);
        opacity: 0;
    }
    to {
        transform: scale(1);
        opacity: 1;
    }
`;

export const zoomOut = keyframes`
    from {
        transform: scale(1);
        opacity: 1;
    }
    to {
        transform: scale(0);
        opacity: 0;
    }
`;

export const fadeIn = keyframes`
    from { opacity: 0; }
    to { opacity: 1; }
`;

export const fadeOut = keyframes`
    from { opacity: 1; }
    to { opacity: 0; }
`;

export const partialFade = keyframes`
    from { opacity: 1; }
    to { opacity: 0.5; }
`;

export const continuousRotate = keyframes`
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
`;

export const bounceUp = keyframes`
    0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
    40% { transform: translateY(-30px); }
    60% { transform: translateY(-15px); }
`;

export const bounceDown = keyframes`
    0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
    40% { transform: translateY(30px); }
    60% { transform: translateY(15px); }
`;

export const slideInLeft = keyframes`
    from {
        transform: translateX(-100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
`;

export const slideInRight = keyframes`
    from {
        transform: translateX(100%);
        opacity: 0;
    }
    to {
        transform: translateX(0);
        opacity: 1;
    }
`;

export const slideInUp = keyframes`
    from {
        transform: translateY(100%);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
`;

export const slideInDown = keyframes`
    from {
        transform: translateY(-100%);
        opacity: 0;
    }
    to {
        transform: translateY(0);
        opacity: 1;
    }
`;

export const flipX = keyframes`
    from {
        transform: rotateX(0deg);
    }
    to {
        transform: rotateX(360deg);
    }
`;

export const flipY = keyframes`
    from {
        transform: rotateY(0deg);
    }
    to {
        transform: rotateY(360deg);
    }
`;

export const shake = keyframes`
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
    20%, 40%, 60%, 80% { transform: translateX(10px); }
`;

export const blackAndWhite = keyframes`
    from {
        filter: grayscale(0%);
    }
    to {
        filter: grayscale(100%);
    }
`;

export const pulse = keyframes`
    0% {
        transform: scale(1);
        opacity: 1;
    }
    50% {
        transform: scale(1.05);
        opacity: 0.7;
    }
    100% {
        transform: scale(1);
        opacity: 1;
    }
`;

export const grow = keyframes`
    from {
        transform: scale(1);
    }
    to {
        transform: scale(1.5);
    }
`;

export const shrink = keyframes`
    from {
        transform: scale(1);
    }
    to {
        transform: scale(0.5);
    }
`;

// Hide Effects
export const slideOutLeft = keyframes`
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(-100%);
        opacity: 0;
    }
`;

export const slideOutRight = keyframes`
    from {
        transform: translateX(0);
        opacity: 1;
    }
    to {
        transform: translateX(100%);
        opacity: 0;
    }
`;

export const slideOutUp = keyframes`
    from {
        transform: translateY(0);
        opacity: 1;
    }
    to {
        transform: translateY(-100%);
        opacity: 0;
    }
`;

export const slideOutDown = keyframes`
    from {
        transform: translateY(0);
        opacity: 1;
    }
    to {
        transform: translateY(100%);
        opacity: 0;
    }
`;

// Additional Bounce Effects
export const bounceLeft = keyframes`
    0%, 20%, 50%, 80%, 100% { transform: translateX(0); }
    40% { transform: translateX(-30px); }
    60% { transform: translateX(-15px); }
`;

export const bounceRight = keyframes`
    0%, 20%, 50%, 80%, 100% { transform: translateX(0); }
    40% { transform: translateX(30px); }
    60% { transform: translateX(15px); }
`;

/* -------------------- Effect Mappings -------------------- */

const effectAnimations: { [key: string]: ReturnType<typeof keyframes> } = {
  zoomIn,
  zoomOut,
  fadeIn,
  fadeOut,
  partialFade,
  continuousRotate,
  bounceUp,
  bounceDown,
  slideInLeft,
  slideInRight,
  slideInUp,
  slideInDown,
  flipX,
  flipY,
  shake,
  blackAndWhite,
  pulse,
  grow,
  shrink,
  moveLeft,
  moveRight,
  // Hide Effects
  "hide-fadeOut": fadeOut,
  "hide-zoomOut": zoomOut,
  "hide-slideOutLeft": slideOutLeft,
  "hide-slideOutRight": slideOutRight,
  "hide-slideOutUp": slideOutUp,
  "hide-slideOutDown": slideOutDown,
  // Additional Bounce Effects
  bounceLeft,
  bounceRight,
};

/* -------------------- Styled Component -------------------- */

interface AnimatedDivProps {
  $currentEffect?: string;
  $hoverEffect?: string;
  $clickEffect?: string;
  $widthFull?: boolean;
  $heightFull?: boolean;
}

export const AnimatedDiv = styled.div<AnimatedDivProps>`
  /* Apply currentEffect */
  ${(props) =>
    props.$currentEffect &&
    effectAnimations[props.$currentEffect] &&
    css`
      animation: ${effectAnimations[props.$currentEffect]} 1s ease forwards;
    `}

  /* Size Props */
    ${(props) =>
    props.$widthFull &&
    css`
      width: 100%;
    `}

    ${(props) =>
    props.$heightFull &&
    css`
      height: 100%;
    `}

    /* Base Transition */
    transition: transform 0.3s ease, opacity 0.3s ease;

  /* Hover Effect */
  ${(props) =>
    props.$hoverEffect &&
    css`
      &:hover {
        ${props.$hoverEffect === "zoomIn" &&
        css`
          transform: scale(1.1);
        `}
        ${props.$hoverEffect === "zoomOut" &&
        css`
          transform: scale(0.9);
        `}
                    ${props.$hoverEffect === "fadeIn" &&
        css`
          opacity: 1;
        `}
                    ${props.$hoverEffect === "fadeOut" &&
        css`
          opacity: 0.5;
        `}
                    ${props.$hoverEffect === "partialFade" &&
        css`
          opacity: 0.5;
        `}
                    ${props.$hoverEffect === "continuousRotate" &&
        css`
          animation: ${continuousRotate} 3s linear infinite;
        `}
                    ${props.$hoverEffect === "bounceUp" &&
        css`
          transform: translateY(-10px);
        `}
                    ${props.$hoverEffect === "bounceDown" &&
        css`
          transform: translateY(10px);
        `}
                    ${props.$hoverEffect === "slideInLeft" &&
        css`
          transform: translateX(10px);
        `}
                    ${props.$hoverEffect === "slideInRight" &&
        css`
          transform: translateX(-10px);
        `}
                    ${props.$hoverEffect === "slideInUp" &&
        css`
          transform: translateY(-10px);
        `}
                    ${props.$hoverEffect === "slideInDown" &&
        css`
          transform: translateY(10px);
        `}
                    ${props.$hoverEffect === "flipX" &&
        css`
          transform: rotateX(180deg);
        `}
                    ${props.$hoverEffect === "flipY" &&
        css`
          transform: rotateY(180deg);
        `}
                    ${props.$hoverEffect === "shake" &&
        css`
          animation: ${shake} 0.5s;
        `}
                    ${props.$hoverEffect === "blackAndWhite" &&
        css`
          filter: grayscale(100%);
        `}
                    ${props.$hoverEffect === "pulse" &&
        css`
          animation: ${pulse} 1s infinite;
        `}
                    ${props.$hoverEffect === "grow" &&
        css`
          transform: scale(1.2);
        `}
                    ${props.$hoverEffect === "shrink" &&
        css`
          transform: scale(0.8);
        `}
                    ${props.$hoverEffect === "bounceLeft" &&
        css`
          transform: translateX(-10px);
        `}
                    ${props.$hoverEffect === "bounceRight" &&
        css`
          transform: translateX(10px);
        `}
        ${props.$hoverEffect === "moveLeft" &&
        css`
          animation: ${moveLeft} 2s linear infinite;
        `}
        ${props.$hoverEffect === "moveRight" &&
        css`
          animation: ${moveRight} 2s linear infinite;
        `}
      }
    `}

  /* Click Effect */
    ${(props) =>
    props.$clickEffect &&
    css`
      &:active {
        ${props.$clickEffect === "zoomIn" &&
        css`
          transform: scale(1.2);
        `}
        ${props.$clickEffect === "zoomOut" &&
        css`
          transform: scale(0.8);
        `}
                    ${props.$clickEffect === "fadeIn" &&
        css`
          opacity: 1;
        `}
                    ${props.$clickEffect === "fadeOut" &&
        css`
          opacity: 0;
        `}
                    ${props.$clickEffect === "partialFade" &&
        css`
          opacity: 0.5;
        `}
                    ${props.$clickEffect === "continuousRotate" &&
        css`
          animation: ${continuousRotate} 3s linear infinite;
        `}
                    ${props.$clickEffect === "bounceUp" &&
        css`
          transform: translateY(-20px);
        `}
                    ${props.$clickEffect === "bounceDown" &&
        css`
          transform: translateY(20px);
        `}
                    ${props.$clickEffect === "slideInLeft" &&
        css`
          transform: translateX(-20px);
        `}
                    ${props.$clickEffect === "slideInRight" &&
        css`
          transform: translateX(20px);
        `}
                    ${props.$clickEffect === "flipX" &&
        css`
          transform: rotateX(360deg);
        `}
                    ${props.$clickEffect === "flipY" &&
        css`
          transform: rotateY(360deg);
        `}
                    ${props.$clickEffect === "shake" &&
        css`
          animation: ${shake} 0.5s;
        `}
                    ${props.$clickEffect === "blackAndWhite" &&
        css`
          filter: grayscale(100%);
        `}
                    ${props.$clickEffect === "pulse" &&
        css`
          animation: ${pulse} 0.5s;
        `}
                    ${props.$clickEffect === "grow" &&
        css`
          transform: scale(2);
        `}
                    ${props.$clickEffect === "shrink" &&
        css`
          transform: scale(0.4);
        `}
                    ${props.$clickEffect === "bounceLeft" &&
        css`
          transform: translateX(-20px);
        `}
                    ${props.$clickEffect === "bounceRight" &&
        css`
          transform: translateX(20px);
        `}
        ${props.$clickEffect === "moveLeft" &&
        css`
          animation: ${moveLeft} 2s linear infinite;
        `}
        ${props.$clickEffect === "moveRight" &&
        css`
          animation: ${moveRight} 2s linear infinite;
        `}
      }
    `}
`;
