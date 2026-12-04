export const firstClick = (clicks) => clicks <= 1;
export const closesOnPress = (onBackdrop, clicks) => onBackdrop && clicks === 1;
