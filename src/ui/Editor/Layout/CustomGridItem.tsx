import React, { forwardRef } from "react";

interface CustomGridItemProps extends React.HTMLAttributes<HTMLDivElement> {
  style?: React.CSSProperties; // Extend style to include rotate
  className?: string;
  onMouseDown?: React.MouseEventHandler<HTMLDivElement>;
  onMouseUp?: React.MouseEventHandler<HTMLDivElement>;
  onTouchEnd?: React.TouchEventHandler<HTMLDivElement>;
  children?: React.ReactNode;
}

const CustomGridItem = forwardRef<HTMLDivElement, CustomGridItemProps>(
  (
    {
      style = {},
      className,
      onMouseDown,
      onMouseUp,
      onTouchEnd,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <div
        style={style}
        className={className}
        ref={ref}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
        onTouchEnd={onTouchEnd}
        {...props}
      >
        {/* Some other content */}
        {children} {/* Make sure to include children to add resizable handle */}
      </div>
    );
  },
);

// Đặt displayName để tránh lỗi react/display-name
CustomGridItem.displayName = "CustomGridItem";

export default React.memo(CustomGridItem);
