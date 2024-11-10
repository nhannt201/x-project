import React from "react";
import Tooltip from "@mui/material/Tooltip";

const TooltipButton = ({
  title,
  children,
  disabled,
  ...props
}: {
  title: string;
  children: React.ReactNode;
  disabled?: boolean;
  [key: string]: unknown;
}) => {
  if (disabled) {
    return (
      <Tooltip title={title} placement="left" disableInteractive>
        <span className="inline-block">
          <button disabled {...props}>
            {children}
          </button>
        </span>
      </Tooltip>
    );
  }

  return (
    <Tooltip title={title} placement="left" disableInteractive>
      <button {...props}>{children}</button>
    </Tooltip>
  );
};

export default TooltipButton;
