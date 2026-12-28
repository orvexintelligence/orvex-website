// Defense in depth where the static host cannot yet send frame-ancestors.
if (window.top === window.self) document.documentElement.hidden = false;
