// contexts/BackgroundAnimationContext.jsx
import { createContext, useContext, useRef, useEffect } from "react";
import { Animated, Easing, Platform } from "react-native";

const BackgroundAnimationContext = createContext(null);

export const BackgroundAnimationProvider = ({ children }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Reset value to prevent stale state (important in web fast refresh)
    animatedValue.setValue(0);

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 5000,
          easing: Easing.linear,
          useNativeDriver: Platform.OS !== "web", // web doesn't support native driver well
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 5000,
          easing: Easing.linear,
          useNativeDriver: Platform.OS !== "web",
        }),
      ])
    );

    loop.start();

    return () => loop.stop();
  }, [animatedValue]);

  return (
    <BackgroundAnimationContext.Provider value={{ animatedValue }}>
      {children}
    </BackgroundAnimationContext.Provider>
  );
};

export const useBackgroundAnimation = () =>
  useContext(BackgroundAnimationContext);
