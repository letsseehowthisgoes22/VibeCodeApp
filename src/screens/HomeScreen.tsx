import React from "react";
import { View, Text, Pressable } from "react-native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from "react-native-reanimated";
import type { RootStackParamList } from "../navigation/RootNavigator";

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, "Home">;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const handlePress = () => {
    scale.value = withSequence(
      withSpring(0.95, { damping: 15 }),
      withSpring(1, { damping: 15 })
    );
    navigation.navigate("Camera");
  };

  return (
    <View className="flex-1 bg-white">
      <LinearGradient
        colors={["#1e40af", "#3b82f6", "#8b5cf6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        {/* Settings Button */}
        <View
          className="absolute top-0 right-0 z-10 px-6"
          style={{ paddingTop: insets.top + 12 }}
        >
          <Pressable
            onPress={() => navigation.navigate("Settings")}
            className="bg-white/20 rounded-full p-3 active:opacity-70"
          >
            <Ionicons name="settings-outline" size={24} color="white" />
          </Pressable>
        </View>

        <View className="flex-1 px-6 justify-center items-center">
          {/* App Title */}
          <View className="items-center mb-12">
            <View className="bg-white/20 rounded-full p-6 mb-6">
              <Ionicons name="scan-outline" size={64} color="white" />
            </View>
            <Text className="text-white text-4xl font-bold mb-3">
              BizScan Pro
            </Text>
            <Text className="text-white/80 text-lg text-center leading-6">
              Scan, organize, and connect with{"\n"}business cards instantly
            </Text>
          </View>

          {/* Main Scan Button */}
          <AnimatedPressable
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={animatedStyle}
            className="w-full"
          >
            <View className="bg-white rounded-3xl shadow-2xl overflow-hidden">
              <View className="px-8 py-6 items-center">
                <View className="flex-row items-center justify-center mb-2">
                  <Ionicons
                    name="camera"
                    size={32}
                    color="#1e40af"
                    style={{ marginRight: 12 }}
                  />
                  <Text className="text-2xl font-bold text-blue-900">
                    Scan Business Card
                  </Text>
                </View>
                <Text className="text-gray-600 text-center text-sm">
                  Tap to open camera and capture
                </Text>
              </View>
            </View>
          </AnimatedPressable>

          {/* Features List */}
          <View className="mt-16 w-full">
            <FeatureItem
              icon="checkmark-circle"
              text="Instant text recognition"
            />
            <FeatureItem
              icon="pencil"
              text="Edit and verify details"
            />
            <FeatureItem
              icon="mail"
              text="Smart email automation"
            />
            <FeatureItem
              icon="cloud-upload"
              text="Auto-save to your CRM"
            />
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

function FeatureItem({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View className="flex-row items-center mb-4">
      <View className="bg-white/20 rounded-full p-2 mr-3">
        <Ionicons name={icon} size={20} color="white" />
      </View>
      <Text className="text-white/90 text-base">{text}</Text>
    </View>
  );
}
