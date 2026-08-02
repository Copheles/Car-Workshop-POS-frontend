import React from "react";

const Logo: React.FC<React.ImgHTMLAttributes<HTMLImageElement>> = (props) => (
  <img
    src="/favourite-myanmar-logo.png"
    alt="Car Workshop POS Logo"
    {...props}
  />
);

export default Logo;
