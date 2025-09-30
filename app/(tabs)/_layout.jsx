// app/(tabs)/_layout.jsx
import { Tabs } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import {
  View,
  Animated,
  StyleSheet,
  Dimensions,
} from "react-native";
import { useRef } from "react";
import { BlurView } from "expo-blur";

const { width } = Dimensions.get("window");

export default function TabsLayout() {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const bounce = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, { toValue: 1.2, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
    ]).start();
  };

  return (
    <>
      <StatusBar style="light" translucent backgroundColor="transparent" />

      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,
          tabBarActiveTintColor: "#5a85e2ff",
          tabBarInactiveTintColor: "rgba(255,255,255,0.6)",
          tabBarStyle: {
            position: "absolute",
            bottom: 25,
            left: 20,
            right: 20,
            height: 80,
            borderRadius: 25,
            borderTopWidth: 0,
            backgroundColor: "transparent",
            elevation: 10,
          },
          tabBarBackground: () => (
            <BlurView tint="dark" intensity={70} style={StyleSheet.absoluteFill} />
          ),
        }}
      >
        {/* Left side tab 1 */}
        <Tabs.Screen
          name="index"
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
          }}
        />

        {/* Left side tab 2 */}
        <Tabs.Screen
          name="wallet"
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="wallet" size={size} color={color} />
            ),
          }}
        />

        {/* Center big glowing button */}
        <Tabs.Screen
          name="record"
          options={{
            tabBarIcon: ({ focused }) => (
              <Animated.View
                style={[
                  styles.centerButton,
                  { transform: [{ scale: focused ? scaleAnim : 1 }] },
                ]}
              >
                <Ionicons
                  name="mic"
                  size={28}
                  color="#fff"
                  onPress={bounce}
                />
              </Animated.View>
            ),
          }}
        />

        {/* Right side tab 1 */}
        <Tabs.Screen
          name="bag"
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="bag" size={size} color={color} />
            ),
          }}
        />

        {/* Right side tab 2 */}
        <Tabs.Screen
          name="profile"
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person" size={size} color={color} />
            ),
          }}
        />

        {/* ✅ About tab */}
        <Tabs.Screen
          name="about"
          options={{
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="information-circle" size={size} color={color} />
            ),
          }}
        />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({
  centerButton: {
    width: 65,
    height: 65,
    borderRadius: 35,
    backgroundColor: "#3b82f6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30, // lifts it above bar
    shadowColor: "#3b82f6",
    shadowOpacity: 0.6,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },
});
