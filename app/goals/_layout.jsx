// app/goals/_layout.jsx
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { Animated, StyleSheet } from "react-native";
import { useRef } from "react";
import { BlurView } from "expo-blur";

export default function GoalsLayout() {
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
        {/* Left tab: Your Goals */}
        <Tabs.Screen
          name="index"
          options={{
            title: "Your Goals",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="list" size={size} color={color} />
            ),
          }}
        />

        {/* Create Goal tab: same size as others */}
        <Tabs.Screen
          name="create"
          options={{
            title: "Create Goal",
            tabBarIcon: ({ focused, color, size }) => (
              <Animated.View
                style={{ transform: [{ scale: focused ? scaleAnim : 1 }] }}
              >
                <Ionicons
                  name={focused ? "add-circle" : "add-circle-outline"}
                  size={size}
                  color={color}
                  onPress={bounce}
                />
              </Animated.View>
            ),
          }}
        />

        {/* Hidden update route */}
        <Tabs.Screen
          name="update"
          options={{
            href: null,
          }}
        />
      </Tabs>
    </>
  );
}

const styles = StyleSheet.create({});
